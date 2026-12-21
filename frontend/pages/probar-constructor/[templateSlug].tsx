import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import VisualDesignEditor, {
  type GuestEditorBootstrap,
} from '../../components/visual-editor/VisualDesignEditor';
import {
  buildGuestPreviewPath,
  buildGuestSeedPayload,
  buildRegisterHrefForGuestDraft,
  createGuestDraft,
  fetchGuestDraft,
  patchGuestDraft,
  readGuestDraftSession,
  saveGuestDraftSession,
  uploadGuestDraftMedia,
  type GuestDraftPayload,
  type GuestDraftSession,
} from '../../lib/guest-draft';
import { normalizePreviewTemplateSlug } from '../../lib/menu-template-preview-route';
import { plantillasCatalogTrialPath } from '../../lib/plantillas-catalog-url';
import { getApiErrorMessage } from '../../lib/api-error-message';

type BootState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      session: GuestDraftSession;
      bootstrap: GuestEditorBootstrap;
      expiresAt: string;
    };

function toBootstrap(payload: GuestDraftPayload): GuestEditorBootstrap {
  const restaurant = (payload.restaurant || {}) as Record<string, any>;
  const menus = Array.isArray(payload.menus) ? payload.menus : [];
  return {
    restaurant,
    menus: menus.map((menu: any) => ({
      id: String(menu.id),
      name: String(menu.name || 'Carta'),
      slug: typeof menu.slug === 'string' ? menu.slug : undefined,
      status: typeof menu.status === 'string' ? menu.status : 'DRAFT',
      sections: Array.isArray(menu.sections) ? menu.sections : [],
    })),
  };
}

async function maybeRecaptchaToken(): Promise<string | undefined> {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!siteKey || typeof window === 'undefined' || !window.grecaptcha) return undefined;
  try {
    return await window.grecaptcha.execute(siteKey, { action: 'guest_draft_create' });
  } catch {
    return undefined;
  }
}

declare global {
  interface Window {
    grecaptcha?: {
      execute: (key: string, opts: { action: string }) => Promise<string>;
    };
  }
}

export default function ProbarConstructorPage() {
  const router = useRouter();
  const templateSlugRaw =
    typeof router.query.templateSlug === 'string' ? router.query.templateSlug : '';
  const templateSlug = normalizePreviewTemplateSlug(templateSlugRaw) || templateSlugRaw;
  const [boot, setBoot] = useState<BootState>({ status: 'loading' });

  useEffect(() => {
    if (!router.isReady || !templateSlug) return;
    let cancelled = false;

    (async () => {
      setBoot({ status: 'loading' });
      try {
        const seed = buildGuestSeedPayload(templateSlug);
        if (!seed) {
          throw new Error('Plantilla no disponible para prueba.');
        }

        const existing = readGuestDraftSession();
        if (existing?.templateId === seed.templateId) {
          try {
            const draft = await fetchGuestDraft(existing.id, existing.token);
            if (!cancelled) {
              setBoot({
                status: 'ready',
                session: existing,
                bootstrap: toBootstrap(draft.payload),
                expiresAt: draft.expiresAt || existing.expiresAt,
              });
            }
            return;
          } catch {
            /* crear uno nuevo */
          }
        }

        const recaptchaToken = await maybeRecaptchaToken();
        const created = await createGuestDraft({
          templateId: seed.templateId,
          payload: seed.payload,
          ...(recaptchaToken ? { recaptchaToken } : {}),
        });
        if (cancelled) return;
        setBoot({
          status: 'ready',
          session: {
            id: created.id,
            token: created.token,
            templateId: created.templateId,
            expiresAt: created.expiresAt,
          },
          bootstrap: toBootstrap(created.payload || seed.payload),
          expiresAt: created.expiresAt,
        });
      } catch (error: any) {
        if (!cancelled) {
          setBoot({
            status: 'error',
            message: getApiErrorMessage(error, 'No se pudo iniciar la prueba del constructor.'),
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router.isReady, templateSlug]);

  const retentionNotice = useMemo(() => {
    if (boot.status !== 'ready') return '';
    const expires = boot.expiresAt ? new Date(boot.expiresAt) : null;
    const when =
      expires && !Number.isNaN(expires.getTime())
        ? expires.toLocaleString()
        : 'en 2 días';
    return `Estás en una prueba sin cuenta. El borrador se elimina automáticamente el ${when} si no te registrás y verificás tu email.`;
  }, [boot]);

  const guestPreviewUrl = useMemo(() => {
    if (boot.status !== 'ready') return '';
    return buildGuestPreviewPath(boot.session);
  }, [boot]);

  const persistGuestPayload = useCallback(
    async (rawPayload: Record<string, unknown>) => {
      if (boot.status !== 'ready') return;
      const { session } = boot;
      const restaurant = { ...(rawPayload.restaurant as Record<string, any>) };
      const logoFile = restaurant._guestLogoFile as File | undefined;
      const coverFile = restaurant._guestCoverFile as File | undefined;
      const productFiles = (restaurant._guestProductFiles || {}) as Record<string, File>;
      delete restaurant._guestLogoFile;
      delete restaurant._guestCoverFile;
      delete restaurant._guestProductFiles;

      if (logoFile) {
        restaurant.logoUrl = await uploadGuestDraftMedia(session.id, session.token, logoFile);
      }
      if (coverFile) {
        restaurant.coverUrl = await uploadGuestDraftMedia(session.id, session.token, coverFile);
      }

      const menus = Array.isArray(rawPayload.menus) ? [...(rawPayload.menus as any[])] : [];
      for (const menu of menus) {
        for (const section of menu.sections || []) {
          for (const item of section.items || []) {
            const file = productFiles[item.id];
            if (file) {
              const url = await uploadGuestDraftMedia(session.id, session.token, file);
              item.photos = [url];
            }
          }
        }
      }

      const nextTemplateId = String(restaurant.template || session.templateId);
      const payload: GuestDraftPayload = { restaurant, menus };
      await patchGuestDraft(session.id, session.token, payload, {
        replace: true,
        templateId: nextTemplateId,
      });
      const nextSession = { ...session, templateId: nextTemplateId };
      saveGuestDraftSession(nextSession);
      setBoot((prev) =>
        prev.status === 'ready'
          ? { ...prev, session: nextSession, bootstrap: toBootstrap(payload) }
          : prev,
      );
    },
    [boot],
  );

  const handleGuestPublish = useCallback(() => {
    if (boot.status !== 'ready') return;
    void router.push(buildRegisterHrefForGuestDraft(boot.session));
  }, [boot, router]);

  const catalogHref = plantillasCatalogTrialPath('es');

  return (
    <>
      <Head>
        <title>Probar constructor visual | AppMenuQR</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="admin-shell" style={{ minHeight: '100vh', padding: '1rem' }}>
        {boot.status === 'loading' ? (
          <p>Preparando el constructor de prueba…</p>
        ) : null}
        {boot.status === 'error' ? (
          <div role="alert">
            <p>{boot.message}</p>
            <Link href={catalogHref}>Volver al catálogo</Link>
          </div>
        ) : null}
        {boot.status === 'ready' ? (
          <VisualDesignEditor
            key={boot.session.id}
            restaurantId={boot.session.id}
            mode="guest"
            guestBootstrap={boot.bootstrap}
            guestRetentionNotice={retentionNotice}
            guestPreviewUrl={guestPreviewUrl}
            onGuestSave={persistGuestPayload}
            onGuestPublish={handleGuestPublish}
          />
        ) : null}
      </div>
    </>
  );
}
