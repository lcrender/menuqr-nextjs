import { Injectable, UnauthorizedException, BadRequestException, Logger, NotFoundException, InternalServerErrorException, HttpException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

// DTOs
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { CancelAccountDto } from './dto/cancel-account.dto';

// Servicios
import { UsersService } from '../users/users.service';
import { TenantsService } from '../tenants/tenants.service';
import { EmailService } from '../common/email/email.service';
import { SubscriptionService } from '../subscription/subscription.service';
import { AdminMessagesService } from '../admin-messages/admin-messages.service';
import { RecaptchaService } from '../common/recaptcha/recaptcha.service';
import { GuestDraftsService, GuestDraftAdoptResult } from '../guest-drafts/guest-drafts.service';
import { parseAcceptLanguage, parseUserAgent } from '../common/client-info/parse-user-agent';

// Entidades
import { User, UserRole } from '@prisma/client';

// Tipo extendido para incluir campos de verificación de email
type UserWithVerification = User & {
  emailVerified: boolean;
  emailVerificationToken: string | null;
  emailVerifiedAt: Date | null;
  preferredLanguage?: string | null;
  accountCancelledAt?: Date | null;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly tenantsService: TenantsService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
    private readonly subscriptionService: SubscriptionService,
    private readonly adminMessages: AdminMessagesService,
    private readonly recaptchaService: RecaptchaService,
    private readonly guestDraftsService: GuestDraftsService,
  ) {}

  // ========================================
  // AUTENTICACIÓN
  // ========================================

  /**
   * Valida las credenciales del usuario
   */
  async validateUser(email: string, password: string): Promise<UserWithVerification> {
    const isDev = this.configService.get('NODE_ENV') === 'development';
    try {
      const user = await this.usersService.findByEmail(email);

      if (!user || !user.isActive) {
        if (isDev) this.logger.warn(`[dev] Login fallido: usuario no encontrado o inactivo (${email})`);
        throw new UnauthorizedException('Credenciales inválidas');
      }

      // En producción exige email verificado; en desarrollo permitir sin verificar (sin envío de emails)
      if (!isDev && !user.emailVerified) {
        throw new UnauthorizedException('Por favor, verifica tu email antes de iniciar sesión. Revisa tu bandeja de entrada.');
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

      if (!isPasswordValid) {
        if (isDev) this.logger.warn(`[dev] Login fallido: contraseña incorrecta (${email})`);
        throw new UnauthorizedException('Credenciales inválidas');
      }

      // Actualizar último login
      await this.usersService.updateLastLogin(user.id);

      return user;
    } catch (error) {
      this.logger.error(`Error validando usuario ${email}:`, error);
      throw error;
    }
  }

  /**
   * Login del usuario
   */
  async login(loginDto: LoginDto) {
    try {
      const { email, password } = loginDto;
      const isDev = this.configService.get('NODE_ENV') === 'development';
      const user = await this.usersService.findByEmail(email);

      if (!user) {
        if (isDev) this.logger.warn(`[dev] Login fallido: usuario no encontrado (${email})`);
        throw new UnauthorizedException('Credenciales inválidas');
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        if (isDev) this.logger.warn(`[dev] Login fallido: contraseña incorrecta (${email})`);
        throw new UnauthorizedException('Credenciales inválidas');
      }

      if (!user.isActive) {
        if (user.accountCancelledAt) {
          await this.issueAccountReactivation(user);
          const en = user.preferredLanguage === 'en';
          return {
            reactivationRequired: true,
            message: en
              ? 'This account is deactivated. We sent you an email to confirm reactivation.'
              : 'Tu cuenta está desactivada. Te enviamos un email para confirmar la reactivación.',
          };
        }
        if (isDev) this.logger.warn(`[dev] Login fallido: usuario inactivo (${email})`);
        throw new UnauthorizedException('Credenciales inválidas');
      }

      if (!isDev && !user.emailVerified) {
        throw new UnauthorizedException('Por favor, verifica tu email antes de iniciar sesión. Revisa tu bandeja de entrada.');
      }

      await this.usersService.updateLastLogin(user.id);

      // Generar tokens
      const tokens = await this.generateTokens(user);

      // Obtener información del tenant si aplica (datos huérfanos no deben impedir el login)
      let tenant = null;
      if (user.tenantId) {
        try {
          tenant = await this.tenantsService.findById(user.tenantId);
        } catch (e) {
          if (e instanceof NotFoundException) {
            this.logger.warn(
              `Login: tenant ${user.tenantId} no encontrado para ${email}; se devuelve sesión sin objeto tenant`,
            );
          } else {
            throw e;
          }
        }
      }

      this.logger.log(`Usuario ${email} autenticado exitosamente`);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          tenantId: user.tenantId,
          registrationCountry: user.registrationCountry ?? null,
          declaredCountry: user.declaredCountry ?? null,
          preferredLanguage: (user as any).preferredLanguage === 'en' ? 'en' : 'es',
          tenant: tenant ? {
            id: tenant.id,
            name: tenant.name,
            plan: tenant.plan,
          } : null,
        },
        ...tokens,
      };
    } catch (error) {
      this.logger.error(`Error en login para ${loginDto.email}:`, error);
      throw error;
    }
  }

  /**
   * Registro de nuevo usuario.
   * registrationCountry: detectado por IP al registrarse (opcional).
   */
  async register(
    registerDto: RegisterDto,
    registrationCountry?: string,
    clientIp?: string,
    clientHeaders?: { userAgent?: string; acceptLanguage?: string },
  ) {
    try {
      const {
        email,
        password,
        firstName,
        lastName,
        tenantName,
        pendingPlan,
        pendingBillingCycle,
        recaptchaToken,
        acceptTerms,
        marketingOptIn,
        timezone,
        preferredLanguage,
        guestDraftId,
        guestDraftToken,
      } = registerDto;
      const preferredLang = preferredLanguage === 'en' ? 'en' : 'es';
      const normalizedEmail = (email || '').trim().toLowerCase();

      if (acceptTerms !== true) {
        throw new BadRequestException('Debés aceptar los Términos y Condiciones y la Política de Privacidad.');
      }

      await this.recaptchaService.verifyOptionalForRegister(recaptchaToken, clientIp, {
        expectedAction: 'register_submit',
      });

      // Verificar si el email ya existe
      const existingUser = await this.usersService.findByEmail(normalizedEmail);
      if (existingUser) {
        throw new BadRequestException('Ya hay una cuenta con ese email');
      }

      // Validar contraseña
      this.validatePassword(password);

      // Borrador de invitado (opcional): si no es válido se ignora para no bloquear el alta de la cuenta.
      let validGuestDraft: { id: string; tokenHash: string } | null = null;
      let guestDraftIgnored = false;
      if (guestDraftId || guestDraftToken) {
        if (guestDraftId && guestDraftToken) {
          try {
            await this.guestDraftsService.assertValidDraft(guestDraftId, guestDraftToken);
            validGuestDraft = { id: guestDraftId, tokenHash: GuestDraftsService.hashToken(guestDraftToken) };
          } catch (e: any) {
            guestDraftIgnored = true;
            this.logger.warn(`Registro ${normalizedEmail}: borrador de invitado ignorado (${e?.message ?? e})`);
          }
        } else {
          guestDraftIgnored = true;
        }
      }

      // Hash de la contraseña
      const passwordHash = await bcrypt.hash(
        password,
        parseInt(this.configService.get('BCRYPT_ROUNDS', '12'))
      );

      // Crear tenant automáticamente para cada nuevo usuario con plan "free"
      // Si se especifica un nombre, usarlo; si no, usar el email como nombre
      const tenantNameToUse = tenantName || `${firstName} ${lastName}`.trim() || normalizedEmail.split('@')[0];
      
      const tenant = await this.tenantsService.create({
        name: tenantNameToUse,
        plan: 'free',
        settings: {
          timezone: 'UTC',
          currency: 'USD',
          language: 'es-ES',
        },
      });

      const isDev = this.configService.get('NODE_ENV') === 'development';
      const emailVerificationToken = isDev ? null : crypto.randomBytes(32).toString('hex');

      const wantsMarketing = marketingOptIn === true;
      const now = new Date();

      // En desarrollo crear usuario ya verificado y devolver tokens; en producción exige verificación por email
      const user = await this.usersService.create({
        email: normalizedEmail,
        passwordHash,
        firstName,
        lastName,
        role: UserRole.ADMIN,
        tenantId: tenant.id,
        isActive: true,
        emailVerified: isDev,
        emailVerificationToken,
        pendingPlan: pendingPlan ?? null,
        pendingBillingCycle: pendingBillingCycle ?? null,
        registrationCountry: registrationCountry ?? null,
        acceptedTermsAt: now,
        marketingOptIn: wantsMarketing,
        marketingOptInAt: wantsMarketing ? now : null,
        preferredLanguage: preferredLang,
      });

      if (validGuestDraft) {
        await this.usersService.setPendingGuestDraft(user.id, validGuestDraft.id, validGuestDraft.tokenHash);
      }

      // Crear suscripción free por defecto (plan interno, sin proveedor de pago)
      await this.subscriptionService.create({
        userId: user.id,
        paymentProvider: 'internal',
        externalSubscriptionId: `free-${user.id}`,
        billingCountry: registrationCountry ?? null,
        currency: 'USD',
        status: 'active',
        planType: 'monthly',
        subscriptionPlan: 'free',
        cancelAtPeriodEnd: false,
      });

      // Notificar a SUPER_ADMIN (best-effort) si está habilitado.
      try {
        const device = parseUserAgent(clientHeaders?.userAgent);
        const language = parseAcceptLanguage(clientHeaders?.acceptLanguage);
        const clientTimezone =
          typeof timezone === 'string' && timezone.trim() ? timezone.trim().slice(0, 64) : null;

        await this.adminMessages.notifyIfEnabled(
          'user_created',
          {
            id: user.id,
            email: user.email,
            firstName: user.firstName ?? null,
            lastName: user.lastName ?? null,
            role: user.role,
            tenantId: user.tenantId ?? null,
          },
          {
            pendingPlan: pendingPlan ?? null,
            pendingBillingCycle: pendingBillingCycle ?? null,
            registrationCountry: registrationCountry ?? user.registrationCountry ?? null,
            declaredCountry: user.declaredCountry ?? null,
            marketingOptIn: wantsMarketing,
            deviceType: device.deviceType,
            browser: device.browser,
            os: device.os,
            language: language,
            timezone: clientTimezone,
          },
        );
      } catch (e) {
        this.logger.warn(`No se pudo enviar notificación user_created para ${normalizedEmail}: ${e}`);
      }

      if (!isDev) {
        try {
          await this.emailService.sendEmailVerification(
            normalizedEmail,
            firstName || '',
            emailVerificationToken!,
            preferredLang,
          );
        } catch (emailError) {
          this.logger.error(`Error enviando email de verificación a ${normalizedEmail}:`, emailError);
        }
        this.logger.log(`Usuario ${normalizedEmail} registrado. Email de verificación enviado.`);
        return {
          message: 'Usuario registrado exitosamente. Por favor, verifica tu email para activar tu cuenta.',
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
            tenantId: user.tenantId,
            emailVerified: false,
            registrationCountry: user.registrationCountry ?? null,
            declaredCountry: user.declaredCountry ?? null,
            pendingPlan: pendingPlan ?? null,
            pendingBillingCycle: pendingBillingCycle ?? null,
          },
          requiresEmailVerification: true,
          ...(validGuestDraft ? { guestDraftPending: true } : {}),
          ...(guestDraftIgnored ? { guestDraftIgnored: true } : {}),
        };
      }

      this.logger.log(`Usuario ${normalizedEmail} registrado en desarrollo (sin verificación de email).`);
      // En dev el email ya está verificado: adoptar el borrador de inmediato.
      const guestDraftAdopted = validGuestDraft ? await this.adoptPendingGuestDraftForUser(user) : null;
      await this.usersService.updateLastLogin(user.id);
      const tokens = await this.generateTokens(user);
      let tenantInfo = null;
      if (user.tenantId) {
        try {
          tenantInfo = await this.tenantsService.findById(user.tenantId);
        } catch (e) {
          if (e instanceof NotFoundException) {
            this.logger.warn(
              `Registro dev: tenant ${user.tenantId} no encontrado para ${normalizedEmail}; respuesta sin tenant`,
            );
          } else {
            throw e;
          }
        }
      }
      return {
        message: 'Registro exitoso.',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          tenantId: user.tenantId,
          registrationCountry: user.registrationCountry ?? null,
          declaredCountry: user.declaredCountry ?? null,
          tenant: tenantInfo ? { id: tenantInfo.id, name: tenantInfo.name, plan: tenantInfo.plan } : null,
          pendingPlan: pendingPlan ?? null,
          pendingBillingCycle: pendingBillingCycle ?? null,
        },
        ...tokens,
        ...(guestDraftAdopted ? { guestDraftAdopted } : {}),
        ...(guestDraftIgnored ? { guestDraftIgnored: true } : {}),
      };
    } catch (error: any) {
      this.logger.error('Error en registro:', error?.message ?? error);
      if (error?.stack) this.logger.debug(error.stack);
      if (error?.code) this.logger.error(`Código error (DB/otro): ${error.code}`);
      if (error?.detail) this.logger.error(`Detalle: ${error.detail}`);
      // Condición de carrera: índice único en email/tenant puede disparar aquí.
      if (error?.code === '23505') {
        throw new BadRequestException('Ya hay una cuenta con ese email');
      }
      // Reenviar excepciones HTTP (4xx) tal cual
      if (error instanceof HttpException) throw error;
      if (error?.statusCode && error?.statusCode >= 400 && error?.statusCode < 500) throw error;
      if (error?.status && error?.status >= 400 && error?.status < 500) throw error;
      throw new InternalServerErrorException(
        'No se pudo completar el registro. Revisá los logs del backend para más detalle.',
      );
    }
  }

  /**
   * Verificar email con token
   */
  async verifyEmail(token: string) {
    try {
      const user = await this.usersService.verifyEmail(token);
      const pending = await this.usersService.getPendingPlan(user.id);

      await this.usersService.updateLastLogin(user.id);

      // Adoptar borrador de invitado pendiente (si lo hay) ahora que el email está verificado.
      const guestDraftAdopted = await this.adoptPendingGuestDraftForUser(user);

      // Generar tokens después de verificar el email
      const tokens = await this.generateTokens(user);

      this.logger.log(`Email verificado exitosamente para ${user.email}`);

      // Notificar a SUPER_ADMIN (best-effort) si está habilitado.
      try {
        await this.adminMessages.notifyIfEnabled(
          'user_email_verified',
          {
            id: user.id,
            email: user.email,
            firstName: user.firstName ?? null,
            lastName: user.lastName ?? null,
            role: user.role,
            tenantId: user.tenantId ?? null,
          },
          {
            pendingPlan: pending?.plan ?? null,
            pendingBillingCycle: pending?.billingCycle ?? null,
            registrationCountry: user.registrationCountry ?? null,
            declaredCountry: user.declaredCountry ?? null,
          },
        );
      } catch (e) {
        this.logger.warn(`No se pudo enviar notificación user_email_verified para ${user.email}: ${e}`);
      }

      return {
        message: 'Email verificado exitosamente. Tu cuenta ha sido activada.',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          tenantId: user.tenantId,
          emailVerified: true,
        },
        pendingPlan: pending?.plan ?? null,
        pendingBillingCycle: pending?.billingCycle ?? null,
        ...tokens,
        ...(guestDraftAdopted ? { guestDraftAdopted } : {}),
      };
    } catch (error) {
      this.logger.error('Error verificando email:', error);
      throw error;
    }
  }

  /**
   * Adopta el borrador de invitado pendiente del usuario (si existe) y limpia los campos pendientes.
   * Best-effort: un fallo aquí nunca debe romper el registro ni la verificación de email.
   */
  private async adoptPendingGuestDraftForUser(user: {
    id: string;
    tenantId: string | null;
  }): Promise<GuestDraftAdoptResult | null> {
    try {
      const pending = await this.usersService.getPendingGuestDraft(user.id);
      if (!pending) return null;
      try {
        if (!user.tenantId) {
          this.logger.warn(`Usuario ${user.id} sin tenant: no se puede adoptar el borrador ${pending.draftId}`);
          return null;
        }
        return await this.guestDraftsService.adoptPendingForUser(
          user.id,
          user.tenantId,
          pending.draftId,
          pending.tokenHash,
        );
      } finally {
        await this.usersService.clearPendingGuestDraft(user.id);
      }
    } catch (e: any) {
      this.logger.warn(`No se pudo adoptar el borrador de invitado para ${user.id}: ${e?.message ?? e}`);
      return null;
    }
  }

  /**
   * Refresh del token
   */
  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const { refreshToken } = refreshTokenDto;

      // Verificar refresh token
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      // Obtener usuario
      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Usuario no válido');
      }

      // Si se revocaron todas las sesiones, rechazar tokens emitidos antes de esa fecha
      const revokedBefore = (user as any).revokedSessionsBefore as Date | undefined;
      if (revokedBefore && payload.iat != null) {
        const iatSec = typeof payload.iat === 'number' ? payload.iat : (payload.iat as Date).getTime() / 1000;
        if (iatSec < revokedBefore.getTime() / 1000) {
          throw new UnauthorizedException('Esta sesión fue cerrada. Inicia sesión de nuevo.');
        }
      }

      // Generar nuevos tokens
      await this.usersService.updateLastLogin(user.id);
      const tokens = await this.generateTokens(user);

      this.logger.log(`Token refrescado para usuario ${user.email}`);

      return tokens;
    } catch (error) {
      this.logger.error('Error refrescando token:', error);
      throw new UnauthorizedException('Token de refresh inválido');
    }
  }

  /**
   * Solicitar recuperación de contraseña
   */
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    try {
      const { email } = forgotPasswordDto;

      const user = await this.usersService.findByEmail(email);
      if (!user || !user.isActive) {
        // Por seguridad, no revelar si el email existe o no
        this.logger.log(`Solicitud de recuperación de contraseña para ${email} (usuario no encontrado)`);
        return { message: 'Si el email está registrado, recibirás un enlace de recuperación' };
      }

      // Generar token de reset
      const resetToken = await this.generateResetToken(user.id);

      // Enviar email
      await this.emailService.sendPasswordResetEmail(
        user.email,
        user.firstName || '',
        resetToken,
        (user as any).preferredLanguage,
      );

      this.logger.log(`Email de recuperación enviado a ${email}`);

      return { message: 'Si el email está registrado, recibirás un enlace de recuperación' };
    } catch (error) {
      this.logger.error(`Error en forgot password para ${forgotPasswordDto.email}:`, error);
      // Por seguridad, siempre retornar el mismo mensaje
      return { message: 'Si el email está registrado, recibirás un enlace de recuperación' };
    }
  }

  /**
   * Reset de contraseña
   */
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    try {
      const { token, newPassword } = resetPasswordDto;

      // Verificar token
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get('JWT_SECRET'),
      });

      // Validar nueva contraseña
      this.validatePassword(newPassword);

      // Hash de la nueva contraseña
      const passwordHash = await bcrypt.hash(
        newPassword,
        parseInt(this.configService.get('BCRYPT_ROUNDS', '12'))
      );

      // Actualizar contraseña
      await this.usersService.updatePassword(payload.sub, passwordHash);

      this.logger.log(`Contraseña actualizada para usuario ${payload.sub}`);

      return { message: 'Contraseña actualizada exitosamente' };
    } catch (error) {
      this.logger.error('Error en reset password:', error);
      throw new BadRequestException('Token inválido o expirado');
    }
  }

  /**
   * Cambio de contraseña para usuario autenticado (requiere contraseña actual).
   * Opcionalmente invalida el resto de sesiones.
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    options?: { revokeOtherSessions?: boolean },
  ) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Usuario no válido');
    }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new BadRequestException('La contraseña actual no es correcta');
    }
    this.validatePassword(newPassword);
    const passwordHash = await bcrypt.hash(
      newPassword,
      parseInt(this.configService.get('BCRYPT_ROUNDS', '12')),
    );
    await this.usersService.updatePassword(userId, passwordHash);
    if (options?.revokeOtherSessions) {
      await this.usersService.setRevokedSessionsBefore(userId);
    }
    this.logger.log(`Contraseña cambiada para usuario ${user.email}`);
    return { message: 'Contraseña actualizada correctamente' };
  }

  /**
   * Cierra todas las sesiones del usuario (invalida todos los refresh tokens).
   */
  async revokeAllSessions(userId: string) {
    await this.usersService.setRevokedSessionsBefore(userId);
    this.logger.log(`Sesiones revocadas para usuario ${userId}`);
    return { message: 'Todas las sesiones han sido cerradas. Deberás iniciar sesión de nuevo en otros dispositivos.' };
  }

  /**
   * Solicitud de cambio de email. Valida contraseña actual, delega en UserService y envía email al nuevo correo.
   */
  async changeEmailRequest(userId: string, newEmail: string, currentPassword: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Usuario no válido');
    }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new BadRequestException('La contraseña actual no es correcta');
    }
    const { token, pendingEmail } = await this.usersService.requestEmailChange(userId, newEmail);
    await this.emailService.sendEmailChangeVerification(
      pendingEmail,
      user.firstName || '',
      token,
      (user as any).preferredLanguage,
    );
    return { message: 'Se envió un email de confirmación al nuevo correo. Revisa tu bandeja de entrada.' };
  }

  /**
   * Confirma el cambio de email con el token del link. Delega en UserService y notifica al email anterior.
   */
  async confirmEmailChange(token: string) {
    const { oldEmail, preferredLanguage } =
      await this.usersService.confirmEmailChange(token);
    await this.emailService.sendEmailChangeNotification(oldEmail, preferredLanguage);
    return { message: 'Email actualizado correctamente. Ya puedes iniciar sesión con tu nuevo correo.' };
  }

  /**
   * Lista sesiones activas (stub: actualmente solo podemos representar la sesión actual).
   * Escalable: en el futuro se puede almacenar cada refresh token con device/lastActive.
   */
  async getActiveSessions(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.isActive) {
      return [];
    }
    return [
      {
        id: 'current',
        device: 'Este dispositivo',
        lastActive: new Date().toISOString(),
        current: true,
      },
    ];
  }

  /**
   * El titular desactiva su cuenta. No borra datos. Una suscripción paga vigente bloquea el cierre.
   */
  async cancelMyAccount(userId: string, dto: CancelAccountDto) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    if (user.role === 'SUPER_ADMIN') {
      throw new ForbiddenException('La cuenta de super admin no se puede cancelar desde el perfil');
    }
    if (!user.isActive && user.accountCancelledAt) {
      throw new BadRequestException('Esta cuenta ya está desactivada');
    }

    const blockingPlan = await this.usersService.findPaidPlanBlockingAccountCancel(userId);
    if (blockingPlan) {
      const labels: Record<string, string> = {
        starter: 'Starter',
        pro: 'Pro',
        premium: 'Premium',
      };
      const label = labels[blockingPlan];
      const en = user.preferredLanguage === 'en';
      throw new BadRequestException(
        en
          ? label
            ? `You have an active ${label} subscription. Cancel it first from Subscription. Then you can deactivate the account.`
            : 'You have an active subscription. Cancel it first from Subscription. Then you can deactivate the account.'
          : label
            ? `Tenés una suscripción ${label} activa. Cancelala primero desde Suscripción. Después vas a poder desactivar la cuenta.`
            : 'Tenés una suscripción activa. Cancelala primero desde Suscripción. Después vas a poder desactivar la cuenta.',
      );
    }

    const detail = (dto.detail || '').trim();
    if (dto.reason === 'other' && detail.length < 3) {
      throw new BadRequestException(
        user.preferredLanguage === 'en'
          ? 'Tell us a bit more about why you are cancelling.'
          : 'Contanos un poco más por qué cancelás la cuenta.',
      );
    }

    await this.usersService.cancelOwnAccount(userId, dto.reason, detail || null);
    this.logger.log(`Cuenta cancelada por el usuario ${user.email} (${dto.reason})`);
    return {
      message:
        user.preferredLanguage === 'en'
          ? 'Your account was deactivated.'
          : 'Tu cuenta fue desactivada.',
    };
  }

  async reactivateAccount(token: string) {
    const clean = (token || '').trim();
    const user = await this.usersService.findByReactivationToken(clean);
    if (!user) {
      throw new BadRequestException('El enlace no es válido o expiró. Iniciá sesión de nuevo para recibir otro.');
    }
    await this.usersService.reactivateCancelledAccount(user.id);
    this.logger.log(`Cuenta reactivada para ${user.email}`);
    const en = user.preferredLanguage === 'en';
    return {
      message: en
        ? 'Your account is active again. You can sign in now.'
        : 'Tu cuenta volvió a estar activa. Ya podés iniciar sesión.',
    };
  }

  private async issueAccountReactivation(user: {
    id: string;
    email: string;
    firstName?: string | null;
    preferredLanguage?: string | null;
  }) {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    await this.usersService.saveAccountReactivationToken(user.id, token, expiresAt);
    await this.emailService.sendAccountReactivationEmail(
      user.email,
      user.firstName || '',
      token,
      user.preferredLanguage,
    );
  }

  /**
   * Logout del usuario
   */
  async logout(userId: string) {
    try {
      // En una implementación real, aquí podrías invalidar el refresh token
      // Por ahora, solo logueamos la acción
      this.logger.log(`Usuario ${userId} ha cerrado sesión`);
      
      return { message: 'Sesión cerrada exitosamente' };
    } catch (error) {
      this.logger.error(`Error en logout para usuario ${userId}:`, error);
      throw error;
    }
  }

  // ========================================
  // MÉTODOS PRIVADOS
  // ========================================

  /**
   * Genera tokens JWT
   */
  private async generateTokens(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: this.configService.get('JWT_EXPIRES_IN', '15m'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get('JWT_EXPIRES_IN', '15m'),
    };
  }

  /**
   * Genera token de reset de contraseña
   */
  private async generateResetToken(userId: string) {
    const payload = {
      sub: userId,
      type: 'password_reset',
    };

    return this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: '1h', // Token de reset expira en 1 hora
    });
  }

  /**
   * Valida la contraseña según las políticas
   */
  private validatePassword(password: string) {
    const minLength = parseInt(this.configService.get('PASSWORD_MIN_LENGTH', '8'));
    const requireUppercase = this.configService.get('PASSWORD_REQUIRE_UPPERCASE', 'true') === 'true';
    const requireLowercase = this.configService.get('PASSWORD_REQUIRE_LOWERCASE', 'true') === 'true';
    const requireNumbers = this.configService.get('PASSWORD_REQUIRE_NUMBERS', 'true') === 'true';
    const requireSpecialChars = this.configService.get('PASSWORD_REQUIRE_SPECIAL_CHARS', 'true') === 'true';

    if (password.length < minLength) {
      throw new BadRequestException(`La contraseña debe tener al menos ${minLength} caracteres`);
    }

    if (requireUppercase && !/[A-Z]/.test(password)) {
      throw new BadRequestException('La contraseña debe contener al menos una mayúscula');
    }

    if (requireLowercase && !/[a-z]/.test(password)) {
      throw new BadRequestException('La contraseña debe contener al menos una minúscula');
    }

    if (requireNumbers && !/\d/.test(password)) {
      throw new BadRequestException('La contraseña debe contener al menos un número');
    }

    if (requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      throw new BadRequestException('La contraseña debe contener al menos un carácter especial');
    }
  }
}

