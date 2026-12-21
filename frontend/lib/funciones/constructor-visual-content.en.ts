import { type FuncionesSlug } from '../funciones-nav';

export const CONSTRUCTOR_VISUAL_PATH = '/en/features/visual-builder' as const;

/**
 * Media: null = placeholder until screenshots and video are ready.
 * Replace with assets under /funciones/constructor-visual/ when available.
 */
export const CONSTRUCTOR_VISUAL_MEDIA = {
  /** Hero YouTube: https://youtu.be/G82AEK4TLOg */
  heroYoutubeId: 'G82AEK4TLOg' as string | null,
  heroPoster: 'https://i.ytimg.com/vi/G82AEK4TLOg/hqdefault.jpg' as string | null,
  heroVisual: null as string | null,
  /** Business style YouTube: https://youtu.be/yGtzrkROmZ4 */
  designYoutubeId: 'yGtzrkROmZ4' as string | null,
  designPoster: 'https://i.ytimg.com/vi/yGtzrkROmZ4/hqdefault.jpg' as string | null,
  designVisual: null as string | null,
  /** Menu preview YouTube: https://youtu.be/wETvfvMngQI */
  previewYoutubeId: 'wETvfvMngQI' as string | null,
  previewPoster: 'https://i.ytimg.com/vi/wETvfvMngQI/hqdefault.jpg' as string | null,
  previewVisual: null as string | null,
  /** Draft menu YouTube: https://youtu.be/n7O59AiYmLg */
  contentYoutubeId: 'n7O59AiYmLg' as string | null,
  contentPoster: 'https://i.ytimg.com/vi/n7O59AiYmLg/hqdefault.jpg' as string | null,
  contentVisual: null as string | null,
  /** Builder panel beside the 3 steps */
  stepsVisual: '/funciones/constructor-visual/constructor-visual-admin.avif' as string | null,
  /** Laptop + phone mockup in benefits */
  benefitsVisual: '/funciones/constructor-visual/constructor-visual.avif' as string | null,
  ctaFinal: null as string | null,
} as const;

export const CONSTRUCTOR_VISUAL_SEO = {
  title: 'Digital Menu Visual Builder | Edit, Then Publish',
  description:
    'Edit the business style and the menu on a real preview. Guests do not see the changes until you save and publish, and the QR code stays the same.',
} as const;

export const CONSTRUCTOR_VISUAL_COPY = {
  breadcrumbCurrent: 'Visual builder',
  ctaPrimary: 'Build my menu',
  ctaSteps: 'Open the visual builder',
  seeHow: 'See how it works',
  heroNote: 'The published menu does not change until you save and publish.',
  h1: 'Edit the style and content of the menu on the view the guest will see on their device',
  lead: 'The visual builder opens the business’s real template. From there you change the design and, on the menu you pick, the products, prices, colors, and photos. Each adjustment shows up in that view while you work.',
  leadSecondary:
    'That view is a draft. Anyone who scans the QR code still sees the published menu until you click Save and publish. If the trial does not work, Reset returns to that version.',
  h2Design: 'The style belongs to the business, not to a single dish',
  designP1:
    'In Design mode you pick the template and adjust what defines the venue: colors, typeface, text sizes, logo, name, description, and cover.',
  designP2:
    'When you publish, that design applies to every menu of the business. Lunch and dinner then look like the same restaurant. Some templates add a background or a day-and-night switch.',
  h2Preview: 'You work on the menu, not on a separate form',
  previewP1:
    'The preview uses the active template. You can view it at phone or tablet size and tap an element to open its setting.',
  previewP2:
    'While changes are unpublished, the table menu stays put. Save and publish is the step that updates it, with the same QR code.',
  h2Content: 'Edit your menu as a draft and publish it when it is ready',
  contentIntro:
    'In Content mode you pick a menu, including one that is still a draft, and work on it in the same view:',
  contentOutro:
    'To create or delete a whole menu, use the Menus panel. Here you rename the one that already exists and arrange its categories and products.',
  h2Steps: 'From a trial to the published menu',
  h2Examples: 'What a venue uses it for',
  h2Benefits: 'What you gain by editing this way',
  h2Related: 'Combine the visual builder with other features',
  faqTitle: 'Frequently asked questions about the visual builder',
  relatedTitle: 'You may also like',
  relatedAria: 'Related links',
  h2CtaFinal: 'Try the menu before you show it',
  ctaFinalP1: 'Adjust the business style and the menu’s dishes in the same view.',
  ctaFinalP2: 'Publish when it already looks right. The table QR code does not change.',
  ctaFinalNote: 'In Design, open Visual editor for the business.',
  home: 'Home',
  features: 'Features',
  heroMediaLabel: 'Visual builder preview',
  heroMediaAlt: 'Visual builder with the business menu in preview',
  designMediaLabel: 'Business style',
  designMediaAlt: 'Template, colors, and type in Design mode',
  previewMediaLabel: 'Menu preview',
  previewMediaAlt: 'Menu preview at phone size',
  contentMediaLabel: 'Editing a product',
  contentMediaAlt: 'Product with price, photo, and allergens next to the preview',
  stepsMediaLabel: 'Visual builder in the panel',
  stepsMediaAlt:
    'Business visual editor with menu preview, unpublished changes, and Save and publish',
  benefitsMediaLabel: 'Visual builder and menu on the device',
  benefitsMediaAlt:
    'Mockup of the visual builder on a laptop next to the digital menu on a phone',
  ctaMediaLabel: 'Publish the digital menu',
  ctaMediaAlt: 'Menu ready to publish with the same QR code',
  youtubeTitle: 'Demo: digital menu visual builder',
} as const;

export type ConstructorVisualFaqItem = { question: string; answer: string };

export const CONSTRUCTOR_VISUAL_FAQ: ConstructorVisualFaqItem[] = [
  {
    question: 'Do guests see what I am trying?',
    answer:
      'No. The preview is a draft. The QR menu stays as it is until you click Save and publish.',
  },
  {
    question: 'Can I discard a trial?',
    answer:
      'Yes. Reset returns to the last published design and content. The menu guests already see is left untouched.',
  },
  {
    question: 'Does the design change on every menu?',
    answer:
      'Yes. Colors, type, template, and header belong to the business. When you publish, they apply to all of its menus. Dishes belong only to the menu you were editing.',
  },
  {
    question: 'Can I create a new menu from the builder?',
    answer:
      'No. There you pick an existing menu, rename it, and edit its categories and products. Creating or deleting a whole menu is done in the Menus panel.',
  },
  {
    question: 'What can I change on a product?',
    answer:
      'Name, description, photo, one or more prices, allergens, whether it is featured, and whether it is shown. You can also reorder dishes by dragging them, and hide or delete a category.',
  },
  {
    question: 'Do I have to change the QR code?',
    answer:
      'No. Publishing keeps the same URL. It only changes if, when renaming the business, you choose to generate a new URL.',
  },
  {
    question: 'Where do I open it?',
    answer:
      'In the panel, go to Design and open Visual editor. You need at least one business created.',
  },
];

export const CONSTRUCTOR_VISUAL_DESIGN_POINTS = [
  'Business template.',
  'Template colors, including primary and secondary.',
  'Typeface and text sizes.',
  'Logo, name, description, and cover.',
  'Background, and on some templates a day-and-night switch.',
] as const;

export const CONSTRUCTOR_VISUAL_PREVIEW_CHIPS = [
  'Phone or tablet size.',
  'Unpublished changes.',
  'Reset to the published version.',
  'Same QR code.',
] as const;

export const CONSTRUCTOR_VISUAL_CONTENT_POINTS = [
  'Rename the selected menu.',
  'Add, hide, or delete categories.',
  'Edit a dish’s name, prices, photo, and allergens.',
  'Feature or disable a product.',
  'Reorder dishes by dragging them, including across categories.',
] as const;

export const CONSTRUCTOR_VISUAL_STEPS = [
  {
    title: 'Open the editor for the business',
    body: 'In Design, open the visual editor. The preview loads that business’s template and menu.',
  },
  {
    title: 'Adjust style and menu',
    body: 'In Design you change the venue’s look. In Content you pick the menu and edit categories and products. The preview updates with each change.',
  },
  {
    title: 'Publish when it already looks right',
    body: 'Save and publish sends that version to the QR menu. Until then, Reset discards the trial.',
  },
] as const;

export const CONSTRUCTOR_VISUAL_EXAMPLES = [
  {
    title: 'You build your first menu',
    body: 'Putting it together is much easier: you see each change of style, dish, price, or photo live as you build it.',
  },
  {
    title: 'You change a price before service',
    body: 'You see it on the menu, with the photo and the category, and publish only when the number is right.',
  },
  {
    title: 'A dish sells out',
    body: 'You disable it in the preview. Once published it disappears, without deleting the name, the price, or the photo.',
  },
  {
    title: 'You try another look for the venue',
    body: 'You switch the template or the colors and compare the result. The table menu stays as it is until you publish.',
  },
] as const;

export const CONSTRUCTOR_VISUAL_BENEFITS = [
  {
    title: 'You decide while looking at the real menu',
    body: 'A color or a price is judged on the template, not in a detached form.',
  },
  {
    title: 'Guests do not see the trial',
    body: 'You can experiment. The published menu waits for Save and publish.',
  },
  {
    title: 'One style for the whole business',
    body: 'Lunch, dinner, and the drinks list share the same look when you publish the design.',
  },
  {
    title: 'The day’s work, in one place',
    body: 'Price, photo, allergen, featured dish, or a sold-out item is handled on the preview.',
  },
  {
    title: 'You can go back',
    body: 'Reset restores the last published version if the trial does not work.',
  },
] as const;

export type RelatedConstructorVisualCard = {
  slug: FuncionesSlug;
  title: string;
  body: string;
  linkLabel: string;
};

export const CONSTRUCTOR_VISUAL_RELATED: RelatedConstructorVisualCard[] = [
  {
    slug: 'menu-qr-dinamico',
    title: 'Dynamic QR menu',
    body: 'The published menu updates without reprinting the code.',
    linkLabel: 'Create a dynamic QR menu',
  },
  {
    slug: 'gestionar-productos-menu',
    title: 'Manage products',
    body: 'Enable, disable, and feature dishes from the panel as well.',
    linkLabel: 'Manage menu products',
  },
  {
    slug: 'menu-multidioma',
    title: 'Multilingual menu',
    body: 'The same menu can be read in several languages.',
    linkLabel: 'Create a multilingual menu',
  },
  {
    slug: 'menu-con-alergenos',
    title: 'Menu with allergens',
    body: 'The icons you set on a product show on the menu.',
    linkLabel: 'Declare allergens on the menu',
  },
  {
    slug: 'programar-menus',
    title: 'Schedule menus',
    body: 'Choose which menu appears by day and time.',
    linkLabel: 'Schedule menus by time',
  },
];
