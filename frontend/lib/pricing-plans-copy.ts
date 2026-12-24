export type PricingUiLocale = 'es' | 'en';

export type PricingPlansUiCopy = {
  billingLabel: string;
  billingAria: string;
  monthly: string;
  yearly: string;
  perMonth: string;
  perYear: string;
  discount: string;
  trialNote: (days: number) => string;
  freeLead: string;
  freeNoteTagline: string;
  freeNoteShort: string;
  paidSubheading: string;
  starterTagline: string;
  proTagline: string;
  noProductPhotos: string;
  allergens: string;
  disableProducts: string;
  reorderProducts: string;
  highlightProducts: string;
  basicTemplates: string;
  webTypography: string;
  printMenu: string;
  importMenuCsv: string;
  menuPhotoImportFree: (limit: number) => string;
  menuPhotoImportMonthly: (limit: number) => string;
  menuPhotoImportUnavailable: string;
  scheduleMenu: string;
  oneLanguage: string;
  threeLanguages: string;
  automaticTranslation: string;
  support: string;
  emailSupport: string;
  prioritySupport: string;
  downloadableQr: string;
  freeBrandingFooter: string;
  noAppMenuQrBranding: string;
  productPhotos: string;
  proTemplates: string;
  startFree: string;
  chooseStarter: string;
  chooseStarterYearly: string;
  choosePro: string;
  chooseProYearly: string;
  mostPopular: string;
  customBadge: string;
  premiumName: string;
  premiumLead: string;
  premiumCallout: string;
  premiumDesign: string;
  premiumTypography: string;
  premiumInitialSetup: string;
  premiumFullLoad: string;
  premiumAdaptations: string;
  premiumLaunchHelp: string;
  premiumCustomSupport: string;
  premiumCustomProposal: string;
  premiumFooter: string;
  consultPlan: string;
  securePaymentsMp: string;
  securePaymentsPaypal: string;
  customTitle: string;
  customBody: string;
  customCta: string;
  affiliateTitle: string;
  affiliateLead: string;
  affiliateBullets: string[];
  affiliateCta: string;
  partnerTitle: string;
  partnerSubtitle: string;
  partnerBody: string;
  partnerBullets: string[];
  partnerCta: string;
  restaurants: (n: number) => string;
  menus: (n: number) => string;
  setupWhatsappPrice: string;
  /** Nota / condiciones del bloque "Te la armamos nosotros" (texto chico). */
  setupNote: string;
  setupWhatsappCta: string;
  products: (n: number) => string;
};

const ES: PricingPlansUiCopy = {
  billingLabel: 'Facturación:',
  billingAria: 'Ciclo de facturación',
  monthly: 'Mensual',
  yearly: 'Anual',
  perMonth: '/mes',
  perYear: '/año',
  discount: 'descuento',
  trialNote: (days) => `${days} días gratis, después se cobra el plan`,
  freeLead: 'Ideal para empezar a usar tu carta hoy.',
  freeNoteTagline: 'Ideal para configurar tu menú digital y código QR sin compromiso inicial.',
  freeNoteShort: 'Empeza gratis,\nmejora cuando quieras.',
  paidSubheading: 'Más capacidad para tu carta digital',
  starterTagline: 'Para bares y restaurantes con carta completa.',
  proTagline: 'Para locales con varias cartas, horarios o turistas.',
  noProductPhotos: 'Sin fotos de productos',
  allergens: 'Alérgenos',
  disableProducts: 'Desactivar productos',
  reorderProducts: 'Reordenar productos',
  highlightProducts: 'Destacar productos',
  basicTemplates: 'Plantillas básicas',
  webTypography: 'Selección de tipografía web',
  printMenu: 'Imprimir carta en papel',
  importMenuCsv: 'Importar menú con CSV',
  menuPhotoImportFree: (limit) =>
    limit === -1
      ? 'Crear menú desde foto con IA (ilimitado)'
      : `Crear menú desde foto con IA (${limit} gratis)`,
  menuPhotoImportMonthly: (limit) =>
    limit === -1
      ? 'Crear menú desde foto con IA (ilimitado)'
      : `Crear menú desde foto con IA (${limit}/mes)`,
  menuPhotoImportUnavailable: 'Crear menú desde foto con IA',
  scheduleMenu: 'Programar menú',
  oneLanguage: '1 idioma',
  threeLanguages: '3 idiomas',
  automaticTranslation: 'Traducción automática',
  support: 'Soporte',
  emailSupport: 'Soporte email',
  prioritySupport: 'Soporte prioritario por WhatsApp',
  downloadableQr: 'QR descargable',
  freeBrandingFooter: 'Incluye pie «Menú creado con appmenuqr.com»',
  noAppMenuQrBranding: 'Sin marca de AppMenuQR',
  productPhotos: 'Fotos de productos',
  proTemplates: 'Plantillas Pro',
  startFree: 'Empezar gratis',
  chooseStarter: 'Elegir Starter',
  chooseStarterYearly: 'Elegir Starter (anual)',
  choosePro: 'Elegir Pro',
  chooseProYearly: 'Elegir Pro (anual)',
  mostPopular: 'Más Popular',
  customBadge: 'A Medida',
  premiumName: 'Plan Premium',
  premiumLead:
    'Diseño y configuración personalizada para adaptar tu carta digital a las necesidades de tu negocio.',
  premiumCallout: 'Contanos qué necesitás',
  premiumDesign: 'Diseño personalizado de la carta digital',
  premiumTypography: 'Selección de tipografía web',
  premiumInitialSetup: 'Configuración inicial del menú',
  premiumFullLoad: 'Carga completa de productos de la carta',
  premiumAdaptations: 'Adaptaciones según necesidad',
  premiumLaunchHelp: 'Asistencia en la puesta en marcha',
  premiumCustomSupport: 'Soporte personalizado',
  premiumCustomProposal: 'Propuesta a medida',
  premiumFooter: 'Ideal para proyectos que necesitan una carta digital más personalizada.',
  consultPlan: 'Consultar plan',
  securePaymentsMp: 'Pagos seguros con',
  securePaymentsPaypal: 'Pagos seguros con',
  customTitle: '¿No tienes tiempo para cargar tu carta? Te la armamos nosotros.',
  customBody:
    'Nos envías tu menú actual (PDF, foto, Word o hoja de cálculo) y en 48 h te lo devolvemos cargado, diseñado con la estética de tu local y con el QR listo para imprimir.',
  customCta: 'Pedir mi carta por WhatsApp',
  setupWhatsappPrice:
    'Gratis en Starter (hasta 160 productos) y Pro (hasta 460) · USD 15 pago único en Free (hasta 60 productos, sin fotos).',
  setupNote:
    'Incluye únicamente la carga inicial (no incluye actualizaciones posteriores). Tú nos envías todo el material y las fotos si tu plan incluye fotos.',
  setupWhatsappCta: 'Pedir mi carta por WhatsApp',
  affiliateTitle: 'Afiliados',
  affiliateLead:
    'Recomendá AppMenuQR y recibí una comisión recurrente del 25% por las suscripciones de los clientes que refieras.',
  affiliateBullets: [
    '25% de comisión recurrente.',
    'Seguimiento de tus referidos.',
    'Comisiones sobre pagos efectivamente cobrados.',
    'Panel para consultar tus resultados.',
  ],
  affiliateCta: 'Quiero ser afiliado',
  partnerTitle: 'Partners',
  partnerSubtitle: 'Ofrecé AppMenuQR a tus propios clientes',
  partnerBody:
    'Si sos agencia, diseñador, community manager, fotógrafo, desarrollador o trabajás con comercios gastronómicos, podés utilizar AppMenuQR para ofrecer tu propio servicio de menú digital.',
  partnerBullets: [
    'Administrá varios comercios.',
    'Creá menús, productos y diseños.',
    'Invitá usuarios a cada comercio.',
    'Precio especial por comercio.',
    'Cuantos más clientes tengas, menor será tu precio.',
    'Vos decidís cuánto cobrarle a tus clientes.',
  ],
  partnerCta: 'Quiero ser Partner',
  restaurants: (n) => (n === 1 ? '1 comercio' : `${n} comercios`),
  menus: (n) => (n === -1 ? 'Menús ilimitados' : n === 1 ? '1 menú' : `Hasta ${n} menús`),
  products: (n) => (n === -1 ? 'Productos ilimitados' : n === 1 ? '1 producto' : `Hasta ${n} productos`),
};

const EN: PricingPlansUiCopy = {
  billingLabel: 'Billing:',
  billingAria: 'Billing cycle',
  monthly: 'Monthly',
  yearly: 'Yearly',
  perMonth: '/mo',
  perYear: '/yr',
  discount: 'off',
  trialNote: (days) => `${days}-day free trial, then the plan is charged`,
  freeLead: 'Ideal to start using your menu today.',
  freeNoteTagline: 'Ideal to set up your digital menu and QR code with no upfront commitment.',
  freeNoteShort: 'Start free,\nupgrade anytime.',
  paidSubheading: 'More capacity for your digital menu',
  starterTagline: 'For bars and restaurants with a full menu.',
  proTagline: 'For venues with several menus, schedules, or tourists.',
  noProductPhotos: 'No product photos',
  allergens: 'Allergens',
  disableProducts: 'Disable products',
  reorderProducts: 'Reorder products',
  highlightProducts: 'Highlight products',
  basicTemplates: 'Basic templates',
  webTypography: 'Web typography selection',
  printMenu: 'Print paper menu',
  importMenuCsv: 'Import menu with CSV',
  menuPhotoImportFree: (limit) =>
    limit === -1
      ? 'Create menu from photo with AI (unlimited)'
      : `Create menu from photo with AI (${limit} free)`,
  menuPhotoImportMonthly: (limit) =>
    limit === -1
      ? 'Create menu from photo with AI (unlimited)'
      : `Create menu from photo with AI (${limit}/mo)`,
  menuPhotoImportUnavailable: 'Create menu from photo with AI',
  scheduleMenu: 'Schedule menus',
  oneLanguage: '1 language',
  threeLanguages: '3 languages',
  automaticTranslation: 'Automatic translation',
  support: 'Support',
  emailSupport: 'Email support',
  prioritySupport: 'Priority WhatsApp support',
  downloadableQr: 'Downloadable QR',
  freeBrandingFooter: 'Includes «Menu created with appmenuqr.com» footer',
  noAppMenuQrBranding: 'No AppMenuQR branding',
  productPhotos: 'Product photos',
  proTemplates: 'Pro templates',
  startFree: 'Start free',
  chooseStarter: 'Choose Starter',
  chooseStarterYearly: 'Choose Starter (yearly)',
  choosePro: 'Choose Pro',
  chooseProYearly: 'Choose Pro (yearly)',
  mostPopular: 'Most Popular',
  customBadge: 'Custom',
  premiumName: 'Premium Plan',
  premiumLead:
    'Custom design and setup to adapt your digital menu to your business needs.',
  premiumCallout: 'Tell us what you need',
  premiumDesign: 'Custom digital menu design',
  premiumTypography: 'Web typography selection',
  premiumInitialSetup: 'Initial menu setup',
  premiumFullLoad: 'Full product catalog loading',
  premiumAdaptations: 'Custom adaptations as needed',
  premiumLaunchHelp: 'Launch assistance',
  premiumCustomSupport: 'Personalized support',
  premiumCustomProposal: 'Tailored proposal',
  premiumFooter: 'Ideal for projects that need a more personalized digital menu.',
  consultPlan: 'Request a quote',
  securePaymentsMp: 'Secure payments with',
  securePaymentsPaypal: 'Secure payments with',
  customTitle: "Don't have time to upload your menu? We do it for you.",
  customBody:
    "Send us your current menu (PDF, photo, Word, or spreadsheet) and within 48 hours we'll send it back loaded, styled to match your venue, with your QR code ready to print.",
  customCta: 'Get my menu via WhatsApp',
  setupWhatsappPrice:
    'Free on Starter (up to 160 products) & Pro (up to 460) · USD 15 one-time on Free (up to 60 products, no photos).',
  setupNote:
    'Covers initial menu setup only (future updates not included). You provide all menu content, plus product photos on plans that include photos.',
  setupWhatsappCta: 'Get my menu via WhatsApp',
  affiliateTitle: 'Affiliates',
  affiliateLead:
    'Recommend AppMenuQR and earn a recurring 25% commission on subscriptions from the customers you refer.',
  affiliateBullets: [
    '25% recurring commission.',
    'Referral tracking.',
    'Commissions on payments actually collected.',
    'A dashboard to review your results.',
  ],
  affiliateCta: 'I want to be an affiliate',
  partnerTitle: 'Partners',
  partnerSubtitle: 'Offer AppMenuQR to your own clients',
  partnerBody:
    'If you are an agency, designer, community manager, photographer, developer, or you work with food businesses, you can use AppMenuQR to offer your own digital menu service.',
  partnerBullets: [
    'Manage several venues.',
    'Create menus, products, and designs.',
    'Invite users to each venue.',
    'Special price per venue.',
    'The more clients you have, the lower your price.',
    'You decide what to charge your clients.',
  ],
  partnerCta: 'I want to be a Partner',
  restaurants: (n) => (n === 1 ? '1 venue' : `${n} venues`),
  menus: (n) => (n === -1 ? 'Unlimited menus' : n === 1 ? '1 menu' : `Up to ${n} menus`),
  products: (n) => (n === -1 ? 'Unlimited products' : n === 1 ? '1 product' : `Up to ${n} products`),
};

export function getPricingPlansUiCopy(locale: PricingUiLocale = 'es'): PricingPlansUiCopy {
  return locale === 'en' ? EN : ES;
}

/**
 * Copy del bloque "Te la armamos nosotros" por región de la home.
 * /ar: voseo y precios en ARS · /es: tuteo y precios en USD · /en: inglés y precios en USD.
 */
export type SetupBlockRegion = 'AR' | 'ES' | 'EN';

export type SetupBlockCopy = {
  customTitle: string;
  customBody: string;
  setupPlanDetail: string;
  setupNote: string;
  setupWhatsappCta: string;
};

const SETUP_BLOCK_AR: SetupBlockCopy = {
  customTitle: '¿No tenés tiempo para cargar tu carta? Te la armamos nosotros.',
  customBody:
    'Nos mandás tu menú actual (PDF, foto, Word o planilla) y en 48 hs te lo devolvemos cargado, diseñado con la estética de tu local y con el QR listo para imprimir.',
  setupPlanDetail:
    'Gratis en Starter (hasta 160 productos) y Pro (hasta 460) · $20.000 ARS pago único en Free (hasta 60 productos, sin fotos).',
  setupNote:
    'Incluye únicamente la carga inicial (no incluye actualizaciones posteriores). Vos nos enviás todo el material y las fotos si tu plan incluye fotos.',
  setupWhatsappCta: ES.setupWhatsappCta,
};

function setupBlockFromUi(ui: PricingPlansUiCopy): SetupBlockCopy {
  return {
    customTitle: ui.customTitle,
    customBody: ui.customBody,
    setupPlanDetail: ui.setupWhatsappPrice,
    setupNote: ui.setupNote,
    setupWhatsappCta: ui.setupWhatsappCta,
  };
}

export function getSetupBlockCopy(region: SetupBlockRegion): SetupBlockCopy {
  if (region === 'AR') return SETUP_BLOCK_AR;
  if (region === 'EN') return setupBlockFromUi(EN);
  return setupBlockFromUi(ES);
}
