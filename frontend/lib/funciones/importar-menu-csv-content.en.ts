import { type FuncionesSlug } from '../funciones-nav';

export const IMPORTAR_CSV_PATH = '/en/features/import-menu-csv' as const;

/**
 * Media: null = placeholder until custom screenshots are ready.
 * Replace with assets in /funciones/importar-menu-csv/ when available.
 */
export const IMPORTAR_CSV_MEDIA = {
  heroVisual: null as string | null,
  block1Visual: null as string | null,
  block2Visual: null as string | null,
  stepsVisual: null as string | null,
  benefitsVisual: '/funciones/constructor-visual/constructor-visual.avif' as string | null,
  ctaFinal: null as string | null,
} as const;

export const IMPORTAR_CSV_SEO = {
  title: 'Import a Menu with CSV from Excel or Google Sheets | App Menu QR',
  description:
    'Import your menu from Excel, Google Sheets, or CSV and create your QR menu in minutes. Load sections, dishes, descriptions, and prices at once. Included from the Free plan.',
} as const;

export const IMPORTAR_CSV_COPY = {
  breadcrumbCurrent: 'Import menu with CSV',
  ctaPrimary: 'Import my menu',
  ctaSteps: 'Import my menu from CSV',
  seeHow: 'See how it works',
  heroNote: 'Included on every plan: Free, Starter, and Pro.',
  h1: 'Import your menu from Excel, Google Sheets, or CSV and create your QR menu in minutes',
  lead: "If you already have your dishes and prices in a spreadsheet, there's no need to type them again. Download the sample template, fill in your rows, save the file as CSV, and upload it.",
  leadSecondary:
    'AppMenuQR creates a new menu with its sections, products, descriptions, and prices. It stays as a draft so you can review it and publish it whenever you want.',
  h2Block1: 'From Excel, Google Sheets, or your POS to a QR menu in minutes',
  block1P1:
    'Download the sample CSV template and open it in Excel, Google Sheets, or the spreadsheet app you use. Copy your sections, dishes, and prices into it, then save or export the file as CSV before uploading.',
  block1P2:
    "It's ideal if you already keep your menu in a spreadsheet or want to move the product list from another system to your QR menu. Instead of adding each product by hand, you upload the whole menu at once.",
  templateLink: 'Download the sample template (CSV)',
  h2Block2: 'A bulk upload that keeps your menu organized',
  block2P1:
    'Each CSV row is a product: the section it belongs to (section_name), its name (product_name), and, if you want, its description (product_description). Sections are ordered by the order in which they first appear in the file.',
  block2P2:
    'You can also load up to five prices per product, each with its currency and an optional label: for example Small / Large, the sauces of a pasta (Bolognese / Tomato / Four cheese), Glass / Bottle for wines, or different coffee or pizza sizes. If you need to, mark featured products and add allergens and icons such as vegan, vegetarian, gluten-free, or lactose-free.',
  h2Plans: 'Included from the Free plan, and easy to combine with other ways to load your menu',
  plansP1:
    "Import menu with CSV is included on Free, Starter, and Pro. The import respects your plan's menu and product limits; if you go over them, you'll see a message explaining it.",
  plansP2:
    'If your menu isn\'t in a spreadsheet but is on paper, try Create a menu from a photo with AI. And if you\'d rather not handle the setup, with "We do it for you" you send us your current menu (PDF, photo, or Word) and within 48 hours we send it back loaded, designed, and with the QR ready.',
  plansP2Parts: {
    before: 'If your menu isn\'t in a spreadsheet but is on paper, try ',
    fotoLink: 'Create a menu from a photo with AI',
    middle: '. And if you\'d rather not handle the setup, with "',
    serviceLink: 'We do it for you',
    after: '" you send us your current menu (PDF, photo, or Word) and within 48 hours we send it back loaded, designed, and with the QR ready.',
  },
  h2Steps: 'Import your menu in three steps',
  h2Examples: 'What a venue uses it for',
  h2Benefits: 'What you gain by importing your menu with CSV',
  h2Related: 'Combine CSV import with other features',
  faqTitle: 'Frequently asked questions about importing a menu with CSV',
  h2CtaFinal: 'Move your menu from the spreadsheet to the QR menu',
  ctaFinalP1:
    "Download the template, fill in your products, and upload the CSV. Review the menu and publish it when you're happy with it, on the same QR code as always.",
  ctaFinalNote: 'Included from the Free plan.',
  ctaFinalGuide: 'Step-by-step guide',
  home: 'Home',
  features: 'Features',
  heroMediaLabel: 'Spreadsheet and QR menu created with CSV import',
  heroMediaAlt: 'Spreadsheet with sections, products, and prices next to the QR menu created with CSV import',
  block1MediaLabel: 'From the spreadsheet to the QR menu',
  block1MediaAlt: 'Spreadsheet with sections, products, and prices next to the QR menu created with CSV import',
  block2MediaLabel: 'CSV rows organized into sections',
  block2MediaAlt: 'CSV file with one row per product and the digital menu organized by section',
  stepsMediaLabel: 'Import menu with CSV in the panel',
  stepsMediaAlt: 'Import menu with CSV screen in the AppMenuQR panel with the sample template',
  benefitsMediaLabel: 'Digital menu on a device',
  benefitsMediaAlt: 'Mockup of the AppMenuQR panel on a laptop next to the digital menu on a phone',
  ctaMediaLabel: 'QR menu created from a CSV',
  ctaMediaAlt: 'Digital menu created from a CSV file on the same QR code',
} as const;

export const IMPORTAR_CSV_BLOCK1_POINTS = [
  'Downloadable sample CSV template.',
  'One row per product.',
  'Works with CSV files exported from Excel (separated by comma , or semicolon ;) and Google Sheets, up to 3 MB per file.',
] as const;

export const IMPORTAR_CSV_BLOCK2_POINTS = [
  'Sections, names, and descriptions.',
  'Up to 5 prices per product, with currency and label.',
  'Featured products (depending on your plan).',
  'Allergens and icons: spicy, vegan, vegetarian, gluten-free, and lactose-free.',
  'Product photos are not included in the CSV: if your plan includes them, add them later from the panel.',
] as const;

export const IMPORTAR_CSV_PLANS_TABLE = {
  headers: ['Plan', 'Import menu with CSV'],
  rows: [
    ['Free', 'Included'],
    ['Starter', 'Included'],
    ['Pro', 'Included'],
  ],
} as const;

export const IMPORTAR_CSV_STEPS = [
  {
    title: 'Download the template and fill in your menu',
    body: 'In the panel, go to Menus, choose New menu, then Import menu with CSV. Download the sample template and fill in one row per product with its section, name, description, and prices.',
  },
  {
    title: 'Upload the CSV file',
    body: 'Choose the venue the menu belongs to, give it a name and, if you want, a description. Then upload the CSV file (up to 3 MB).',
  },
  {
    title: 'Review and publish',
    body: 'The menu is created as a draft. Review and edit it with the visual editor: adjust sections, products, and prices, add photos if your plan includes them, and click Publish in Menus.',
  },
] as const;

export const IMPORTAR_CSV_EXAMPLES = [
  {
    title: 'You have your menu in Excel or Google Sheets',
    body: 'You already have names, descriptions, and prices organized in a spreadsheet. Adapt it to the template and upload it as CSV.',
  },
  {
    title: 'Your menu is long',
    body: 'With lots of dishes and drinks, importing everything at once saves hours of manual entry.',
  },
  {
    title: 'You want to move products from another system',
    body: 'If your product list is in another system, move it into the CSV template and create the menu without starting from scratch.',
  },
  {
    title: 'You change the seasonal menu',
    body: 'Prepare the new menu in the spreadsheet and import it as a new menu.',
  },
] as const;

export const IMPORTAR_CSV_BENEFITS = [
  {
    title: 'Save time',
    body: 'Load sections, products, and prices all at once.',
  },
  {
    title: 'Fewer typing mistakes',
    body: 'You start from the spreadsheet where your prices already are.',
  },
  {
    title: 'Prices with variants',
    body: 'Up to 5 prices per product, with their label.',
  },
  {
    title: 'Review before showing it',
    body: 'The menu stays as a draft until you publish it. After importing, you can edit it with the visual editor.',
  },
  {
    title: 'Included on every plan',
    body: 'Free, Starter, and Pro.',
  },
  {
    title: 'Same QR code',
    body: 'The menu joins your digital menu, on the same QR as always.',
  },
] as const;

export type ImportarCsvFaqItem = { question: string; answer: string };

export const IMPORTAR_CSV_FAQ: ImportarCsvFaqItem[] = [
  {
    question: 'Can I import my menu from Excel or Google Sheets?',
    answer:
      'Yes. Download the sample template, open it in Excel or Google Sheets, fill in your rows, and save or export the file as CSV (supports both comma , and semicolon ; separators, up to 3 MB) before uploading.',
  },
  {
    question: 'What data can I load with the CSV?',
    answer:
      'Sections, product names, descriptions, up to five prices per product with currency and label, featured products (depending on your plan), and allergens and icons. Product photos are not loaded with the CSV: they are added later from the panel.',
  },
  {
    question: 'Which plans include it?',
    answer:
      "All of them: Free, Starter, and Pro. The import respects your plan's menu and product limits.",
  },
  {
    question: 'Is the menu published automatically?',
    answer:
      "No. The imported menu stays as a draft. You review it and, when it's ready, publish it with the Publish button in Menus. After importing, you can edit the menu with the visual editor.",
  },
  {
    question: "What happens if there's an error in the file?",
    answer:
      "If you go over your plan's menu or product limits, you'll see an error explaining it. If an allergen code doesn't exist, it is ignored and a warning may appear for that row. After importing, you can fix any detail from the panel.",
  },
  {
    question: "What if my menu isn't in a spreadsheet?",
    answer:
      'If it\'s on paper or in a photo, you can use Create a menu from a photo with AI. If you\'d rather delegate it, with "We do it for you" you send us your current menu and within 48 hours we send it back loaded and with the QR ready.',
  },
];

export const IMPORTAR_CSV_FOTO_HREF = '/en/features/create-menu-from-photo-ai' as const;

/** Public CSV importer (no account) that opens the trial builder. */
export const IMPORTAR_CSV_PUBLIC_IMPORTER_PATH = '/en/try-import-csv' as const;

export type RelatedImportarCsvCard = {
  slug: FuncionesSlug;
  title: string;
  body: string;
  linkLabel: string;
};

export const IMPORTAR_CSV_RELATED: RelatedImportarCsvCard[] = [
  {
    slug: 'crear-menu-desde-foto-ia',
    title: 'Create a menu from a photo with AI',
    body: 'Upload photos of your printed menu and review the draft AI builds.',
    linkLabel: 'Create a menu from a photo',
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
];

/** Public documentation only exists in Spanish. */
export const IMPORTAR_CSV_GUIDE_HREF = '/documentacion/importar-menu-csv' as const;

export const IMPORTAR_CSV_TEMPLATE_HREF = '/templates/menu-import-sample.csv' as const;
