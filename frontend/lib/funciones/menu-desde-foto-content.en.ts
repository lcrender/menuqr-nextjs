import { type FuncionesSlug } from '../funciones-nav';

export const MENU_FOTO_IA_PATH = '/en/features/create-menu-from-photo-ai' as const;

/**
 * Production media in /funciones/crear-menu-desde-foto-ia/ (Smart Food template).
 */
export const MENU_FOTO_IA_MEDIA = {
  heroVideoWebm: '/funciones/crear-menu-desde-foto-ia/hero-menu-foto-ia.webm',
  heroVideoMp4: '/funciones/crear-menu-desde-foto-ia/hero-menu-foto-ia.mp4',
  heroPoster: '/funciones/crear-menu-desde-foto-ia/hero-menu-foto-ia-poster.avif',
  block1Visual: '/funciones/crear-menu-desde-foto-ia/bloque-1-foto-a-menu-gourmet.avif',
  block2Visual: '/funciones/crear-menu-desde-foto-ia/bloque-2-borrador-editable.avif',
  stepsVisual: '/funciones/crear-menu-desde-foto-ia/como-funciona-tres-pasos.avif',
  benefitsVisual: '/funciones/crear-menu-desde-foto-ia/que-ganas-menu-foto-ia.avif',
  ctaFinal: '/funciones/crear-menu-desde-foto-ia/cta-final-gourmet-qr.avif',
} as const;

export const MENU_FOTO_IA_SEO = {
  title: 'Create a Menu from a Photo with AI | Digital QR Menu',
  description:
    'Upload photos of your menu and AI builds categories, dishes, and prices. 1 free use on Free, 5/month on Starter, 15/month on Pro. Review the draft before importing.',
} as const;

export const MENU_FOTO_IA_COPY = {
  breadcrumbCurrent: 'Menu from photo with AI',
  ctaPrimary: 'Create a menu from a photo',
  ctaSteps: 'Try it with a photo of my menu',
  seeHow: 'See how it works',
  heroNote: '1 free use on the Free plan. Nothing is published until you review the draft and click Import menu.',
  h1: 'Create your menu from a photo with AI and review it before importing',
  lead: 'Upload photos of your printed menu, chalkboard, or the menu you already have. AI reads the images and prepares the categories, dishes, descriptions, and prices in seconds.',
  leadSecondary:
    'The result first appears as a draft in a preview. You review and fix it and, when you click Import menu, a new menu is created and published automatically.',
  h2Block1: 'From a photo of your menu to an organized digital menu',
  block1P1:
    'Take a photo of your printed menu, the daily chalkboard, or a screenshot of your current menu. You can upload up to 8 photos in one go, up to 3 MB each (JPG, PNG, WebP, and other image formats), to cover a menu of several pages. If your menu is a PDF, take a screenshot or export it as an image before uploading.',
  block1P2:
    'AI identifies the sections, dish names, descriptions, and prices, including dishes with several prices and labels (for example Small / Large or Glass / Bottle, up to 5 per product), and arranges them as they appear on your menu. You skip typing every product by hand.',
  h2Block2: 'You review and edit the draft before importing',
  block2P1:
    "When the analysis finishes, you see a preview with everything AI found. That's your draft: there you can fix a name, complete a description, adjust a price, move a dish to another section, or remove anything that doesn't belong.",
  block2P2:
    "When you're happy with the draft, click Import menu: a new menu is created in your venue and published automatically on your menu. That's why it's worth reviewing the preview carefully before importing. Afterwards you can keep editing the menu from the panel.",
  h2Plans: 'Uses included in each plan',
  plansP1:
    "Each preview generated without errors counts as one use; if the analysis fails, nothing is deducted. The Free plan includes 1 free use in total, which doesn't renew. Starter includes 5 uses per month and Pro, 15 uses per month; on both, the allowance renews on the 1st of each month (UTC calendar month).",
  plansP2:
    'If your menu is already in a spreadsheet, you can also import it with CSV, available on every plan. And if you\'d rather not handle it, "We do it for you" loads your menu for you.',
  h2Steps: 'From photo to menu in three steps',
  h2Examples: 'What a venue uses it for',
  h2Benefits: 'What you gain by creating your menu from a photo',
  h2Related: 'Combine menu from photo with other features',
  faqTitle: 'Frequently asked questions about creating a menu from a photo with AI',
  h2CtaFinal: 'Turn your paper menu into a QR menu with a photo',
  ctaFinalP1:
    'Upload the photos, review the draft, and import it. The new menu is published automatically and the QR code on your tables stays the same.',
  ctaFinalNote: 'Start free: the Free plan includes 1 use.',
  ctaFinalGuide: 'Step-by-step guide',
  home: 'Home',
  features: 'Features',
  heroMediaLabel: 'Menu photo and digital menu created with AI',
  heroMediaAlt: 'Photo of a printed menu next to the digital menu with categories, dishes, and prices detected by AI',
  block1MediaLabel: 'From a menu photo to an organized menu',
  block1MediaAlt: 'Photo of a printed menu next to the digital menu draft with categories, dishes, and prices detected by AI',
  block2MediaLabel: 'Draft preview',
  block2MediaAlt: 'Editable preview of the draft created from photos in the AppMenuQR panel',
  stepsMediaLabel: 'Create menu with photo (AI) in the panel',
  stepsMediaAlt: 'Create menu with photo (AI) screen in the AppMenuQR panel with uploaded photos and the draft preview',
  benefitsMediaLabel: 'Digital menu on a device',
  benefitsMediaAlt: 'Editable draft created from a photo with AI in the AppMenuQR panel next to the Smart Food QR menu on a phone',
  ctaMediaLabel: 'QR menu created from a photo',
  ctaMediaAlt: 'Digital menu created from a photo with the same QR code',
} as const;

export const MENU_FOTO_IA_BLOCK1_POINTS = [
  'Up to 8 photos per upload, up to 3 MB each.',
  'JPG, PNG, WebP, and other image formats (not PDF).',
  'Detects sections, dishes, descriptions, and prices.',
  'Recognizes up to 5 prices per product with their label.',
] as const;

export const MENU_FOTO_IA_BLOCK2_POINTS = [
  'Fix names, descriptions, and prices.',
  "Move a dish to another section or remove anything that doesn't belong.",
  'Import menu creates a new menu and publishes it automatically.',
  'Afterwards you can keep editing it from the panel.',
] as const;

export const MENU_FOTO_IA_PLANS_TABLE = {
  headers: ['Plan', '"Create menu from photo with AI" uses', 'Renewal'],
  rows: [
    ['Free', '1 free use (total)', 'Does not renew'],
    ['Starter', '5 uses per month', '1st of each month (UTC calendar month)'],
    ['Pro', '15 uses per month', '1st of each month (UTC calendar month)'],
  ],
} as const;

export const MENU_FOTO_IA_STEPS = [
  {
    title: 'Upload photos of your menu',
    body: 'In the panel, open Create menu with photo (AI) from the sidebar or from the menu creation wizard. Choose an existing venue or create a new one, and upload up to 8 readable photos of your menu, chalkboard, or current menu.',
  },
  {
    title: 'AI analyzes and builds the draft',
    body: 'Click Analyze photos with AI. In seconds it suggests sections, products, descriptions, and prices, arranged as in your photos.',
  },
  {
    title: 'Review, edit, and import',
    body: 'Fix whatever you need in the draft preview and click Import menu. A new menu is created and published automatically.',
  },
] as const;

export const MENU_FOTO_IA_EXAMPLES = [
  {
    title: 'You open your digital menu for the first time',
    body: "Your menu is on paper or in a PDF and you don't want to enter it dish by dish. Take photos (or screenshots of the PDF) and, after reviewing the draft, you have a new published menu.",
  },
  {
    title: 'You add a seasonal menu',
    body: 'Upload photos of the new menu, review the draft, and import: it is created as a new menu, separate from the ones you already have.',
  },
  {
    title: 'You have a chalkboard that changes often',
    body: "Photograph the board and build a menu with the day's specials and prices without retyping them.",
  },
  {
    title: 'You receive a menu as a photo',
    body: 'Even if it arrives on WhatsApp as an image, you can use it as a starting point.',
  },
] as const;

export const MENU_FOTO_IA_BENEFITS = [
  {
    title: 'Save hours of manual entry',
    body: 'AI writes categories, dishes, descriptions, and prices for you.',
  },
  {
    title: 'Keeps prices with variants',
    body: 'It detects several prices per dish with their label, such as Small / Large.',
  },
  {
    title: 'Fewer typing mistakes',
    body: 'You start from what your menu already says.',
  },
  {
    title: 'You stay in control',
    body: 'Nothing is published until you review the draft and click Import menu.',
  },
  {
    title: 'Same QR code',
    body: 'The new menu joins your digital menu, on the same QR as always.',
  },
  {
    title: 'Try it for free',
    body: 'The Free plan includes 1 use.',
  },
] as const;

export type MenuFotoIaFaqItem = { question: string; answer: string };

export const MENU_FOTO_IA_FAQ: MenuFotoIaFaqItem[] = [
  {
    question: 'What kind of files can I upload?',
    answer:
      "Images (JPG, PNG, WebP, and other image formats) of your printed menu, a chalkboard, or screenshots of your current menu. You can upload up to 8 photos per upload, 3 MB max each. PDF files can't be uploaded directly: if your menu is a PDF, take a screenshot or export it as an image before uploading. The sharper and straighter the photos, the better the result.",
  },
  {
    question: 'Is the menu published automatically?',
    answer:
      'Only after your review. AI shows a draft in a preview where you can edit sections, products, descriptions, and prices. When you click Import menu, a new menu is created and published automatically, so review the draft carefully before importing.',
  },
  {
    question: 'How many uses do I get on my plan?',
    answer:
      "The Free plan includes 1 free use in total, which doesn't renew. Starter includes 5 uses per month and Pro, 15 uses per month; on these two plans the allowance renews on the 1st of each month (UTC calendar month). A failed analysis doesn't use up any credit.",
  },
  {
    question: 'What happens if I run out of uses?',
    answer:
      'You can keep adding your menu by hand or import it with CSV. If you are on Free, you can upgrade to Starter or Pro; if you are on Starter, to Pro. On Starter and Pro the allowance is available again on the 1st of the following month.',
  },
  {
    question: 'Does it detect multiple prices or allergens?',
    answer:
      "It detects several prices per dish with their label (up to 5 per product, for example Small / Large or Glass / Bottle). Allergens are not detected automatically: you add them later by editing each product. You can also fix names, descriptions, prices, and sections in the draft, and delete anything you don't want to include.",
  },
  {
    question: "What if I'd rather have someone load my menu?",
    answer:
      'You can use "We do it for you": send us your current menu (PDF, photo, or Word) and within 48 hours we send it back loaded, designed, and with the QR ready.',
  },
];

export type RelatedMenuFotoIaCard = {
  slug: FuncionesSlug;
  title: string;
  body: string;
  linkLabel: string;
};

export const MENU_FOTO_IA_RELATED: RelatedMenuFotoIaCard[] = [
  {
    slug: 'importar-menu-csv',
    title: 'Import menu with CSV',
    body: 'If your menu is already in a spreadsheet, import it all at once with the CSV template.',
    linkLabel: 'Import a menu with CSV',
  },
  {
    slug: 'constructor-visual',
    title: 'Visual builder',
    body: 'Adjust the design and the products on the view guests will see.',
    linkLabel: 'Discover the visual builder',
  },
  {
    slug: 'menu-qr-dinamico',
    title: 'Dynamic QR menu',
    body: 'Update prices and dishes whenever you want, without changing the QR code.',
    linkLabel: 'Create a dynamic QR menu',
  },
  {
    slug: 'gestionar-productos-menu',
    title: 'Manage products',
    body: 'Disable sold-out items and highlight dishes after loading.',
    linkLabel: 'Manage menu products',
  },
  {
    slug: 'menu-con-alergenos',
    title: 'Allergen menu',
    body: "AI doesn't detect allergens: add them later to each product.",
    linkLabel: 'Show allergens on the menu',
  },
  {
    slug: 'menu-multidioma',
    title: 'Multilingual menu',
    body: 'Translate the menu once it is imported.',
    linkLabel: 'Create a multilingual menu',
  },
];

/** La documentación pública solo existe en español. */
export const MENU_FOTO_IA_GUIDE_HREF = '/documentacion/importar-menu-foto-ia' as const;
