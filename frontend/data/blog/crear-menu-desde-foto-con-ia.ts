/**
 * Contenido ES/EN: novedad "Crear menú desde foto con IA".
 */

import type { BlogUiLocale } from '../../lib/blog-nav';

export const BLOG_ARTICLE_MENU_FOTO_IA_SLUG = 'crear-menu-desde-foto-con-ia' as const;

type ArticleImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

type RichParagraph = {
  /** Texto previo en negrita (p. ej. "Antes:"). */
  strong?: string;
  text: string;
};

type ArticleCopy = {
  leadStrong: string;
  leadBefore: string;
  leadAfter: string;
  introBefore: string;
  introStrong: string;
  introMiddle: string;
  introButton: string;
  introAfter: string;
  sections: Array<{
    heading: string;
    paragraphs: RichParagraph[];
    image?: ArticleImage;
    bullets?: string[];
    afterBullets?: string;
    table?: { headers: string[]; rows: string[][] };
    afterTable?: string;
    subheading?: string;
    subParagraph?: string;
  }>;
  featureLinkBefore: string;
  featureLinkLabel: string;
  featureLinkHref: string;
  ctaLabel: string;
  ctaHref: string;
};

const ES: ArticleCopy = {
  leadBefore: 'Pasar la carta del papel al menú QR ya no significa escribir plato por plato. Con ',
  leadStrong: 'Crear menú con foto (IA)',
  leadAfter:
    ', subís fotos de tu carta impresa, del pizarrón o de tu menú actual, y la IA arma las categorías, los platos, las descripciones y los precios en segundos.',
  introBefore: 'Vos seguís teniendo el control: el resultado aparece primero como un ',
  introStrong: 'borrador editable',
  introMiddle: ' en una vista previa. Lo revisás, corregís lo que haga falta y, cuando tocás ',
  introButton: 'Importar menú',
  introAfter: ', se crea un menú nuevo que se publica automáticamente.',
  sections: [
    {
      heading: 'De la foto de la carta al menú QR, en minutos',
      paragraphs: [
        {
          strong: 'Antes:',
          text: ' una carta impresa de tres páginas, un PDF viejo o una foto en el celular. Para tenerla en digital había que tipear cada sección, cada plato y cada precio, y después revisar que no se colara ningún error.',
        },
        {
          strong: 'Ahora:',
          text: ' entrás a Crear menú con foto (IA) desde la barra lateral del panel, sacás hasta 8 fotos de tu carta (de hasta 3 MB cada una) y tocás Analizar fotos con IA. La IA propone el menú ordenado: secciones, productos, descripciones y precios, incluso cuando un plato tiene varios precios como Chico / Grande o Copa / Botella. Lo que antes llevaba una tarde de carga, ahora arranca con un borrador casi completo.',
        },
        {
          text: 'Si tu carta está en PDF, no hace falta volver a tipearla: sacale capturas o exportá las páginas como imagen y subilas.',
        },
      ],
      image: {
        src: '/blog/blog-articulo-foto-ia.jpg',
        width: 1024,
        height: 656,
        alt: 'Encargado sacando foto con el celular a una carta impresa sobre una mesa de madera.',
        caption: 'De la carta impresa al menú QR con unas pocas fotos.',
      },
    },
    {
      heading: 'La IA propone, vos aprobás',
      paragraphs: [
        {
          text: 'Ninguna carga automática reemplaza el ojo de quien conoce la carta. Por eso, antes de importar, ves una vista previa del borrador donde podés:',
        },
      ],
      bullets: [
        'Corregir nombres de secciones y platos.',
        'Completar o ajustar descripciones.',
        'Revisar precios, incluidos los que tienen varias opciones.',
        'Mover o eliminar lo que no corresponda.',
      ],
      afterBullets:
        'Revisá con atención, porque al tocar Importar menú el menú nuevo se publica automáticamente en tu carta. Después podés seguir editándolo cuando quieras, por ejemplo para sumar alérgenos, que la IA no detecta sola. Y el código QR de las mesas sigue siendo el mismo.',
    },
    {
      heading: 'Cuántos usos tenés según tu plan',
      paragraphs: [],
      table: {
        headers: ['Plan', 'Usos de "Crear menú desde foto con IA"', 'Renovación'],
        rows: [
          ['Free', '1 uso gratis (en total)', 'No se renueva'],
          ['Starter', '5 usos por mes', 'El día 1 de cada mes'],
          ['Pro', '15 usos por mes', 'El día 1 de cada mes'],
        ],
      },
      afterTable:
        'Con el plan Free podés probarlo sin pagar. Si cambiás la carta seguido, Starter y Pro te dan usos todos los meses, que se renuevan el día 1. Y si un análisis falla, no se te descuenta ningún uso.',
      subheading: '¿Preferís no ocuparte de la carga?',
      subParagraph:
        'Si no tenés tiempo ni para sacar las fotos, está Te la armamos nosotros: nos mandás tu menú actual (PDF, foto o Word) y en 48 hs te lo devolvemos cargado, diseñado con la estética de tu local y con el QR listo para imprimir.',
    },
    {
      heading: 'Dejá atrás el PDF y la carga manual',
      paragraphs: [
        {
          text: 'Un PDF se ve chico en el celular y hay que reemplazarlo cada vez que cambia un precio. Con tu menú QR, creado desde una foto y revisado por vos, tus clientes ven la carta siempre actualizada y vos la editás cuando quieras.',
        },
      ],
    },
  ],
  featureLinkBefore: 'Conocé todos los detalles en ',
  featureLinkLabel: 'Crear menú desde foto con IA',
  featureLinkHref: '/funciones/crear-menu-desde-foto-ia',
  ctaLabel: 'Probar menú desde foto',
  ctaHref: '/login?action=register',
};

const EN: ArticleCopy = {
  leadBefore: 'Moving your menu from paper to a QR menu no longer means typing dish by dish. With ',
  leadStrong: 'Create menu with photo (AI)',
  leadAfter:
    ', you upload photos of your printed menu, chalkboard, or current menu, and AI builds the categories, dishes, descriptions, and prices in seconds.',
  introBefore: 'You stay in control: the result first appears as an ',
  introStrong: 'editable draft',
  introMiddle: ' in a preview. You review it, fix whatever you need, and when you click ',
  introButton: 'Import menu',
  introAfter: ', a new menu is created and published automatically.',
  sections: [
    {
      heading: 'From a photo of your menu to a QR menu, in minutes',
      paragraphs: [
        {
          strong: 'Before:',
          text: ' a three-page printed menu, an old PDF, or a photo on your phone. To make it digital, you had to type every section, every dish, and every price, then double-check for mistakes.',
        },
        {
          strong: 'Now:',
          text: ' you open Create menu with photo (AI) from the panel sidebar, take up to 8 photos of your menu (up to 3 MB each), and click Analyze photos with AI. AI proposes the organized menu: sections, products, descriptions, and prices, even when a dish has several prices such as Small / Large or Glass / Bottle. What used to take an afternoon of data entry now starts from an almost complete draft.',
        },
        {
          text: "If your menu is a PDF, you don't need to retype it: take screenshots or export the pages as images and upload them.",
        },
      ],
      image: {
        src: '/blog/blog-articulo-foto-ia.jpg',
        width: 1024,
        height: 656,
        alt: 'Restaurant manager taking a phone photo of a printed menu on a wooden table.',
        caption: 'From the printed menu to the QR menu with just a few photos.',
      },
    },
    {
      heading: 'AI suggests, you approve',
      paragraphs: [
        {
          text: "No automatic import replaces the eye of someone who knows the menu. That's why, before importing, you see a draft preview where you can:",
        },
      ],
      bullets: [
        'Fix section and dish names.',
        'Complete or adjust descriptions.',
        'Check prices, including those with several options.',
        "Move or delete anything that doesn't belong.",
      ],
      afterBullets:
        "Review carefully, because when you click Import menu the new menu is published automatically on your menu. Afterwards you can keep editing it whenever you want, for example to add allergens, which AI doesn't detect on its own. And the QR code on your tables stays the same.",
    },
    {
      heading: 'How many uses you get on each plan',
      paragraphs: [],
      table: {
        headers: ['Plan', '"Create a menu from a photo with AI" uses', 'Renewal'],
        rows: [
          ['Free', '1 free use (total)', 'Does not renew'],
          ['Starter', '5 uses per month', '1st of each month'],
          ['Pro', '15 uses per month', '1st of each month'],
        ],
      },
      afterTable:
        'On the Free plan you can try it without paying. If you change your menu often, Starter and Pro give you uses every month, renewed on the 1st. And if an analysis fails, no use is deducted.',
      subheading: 'Would you rather not handle the setup?',
      subParagraph:
        "If you don't even have time to take the photos, there's We do it for you: send us your current menu (PDF, photo, or Word) and within 48 hours we send it back loaded, designed to match your venue, and with the QR ready to print.",
    },
    {
      heading: 'Leave PDFs and manual entry behind',
      paragraphs: [
        {
          text: 'A PDF looks tiny on a phone and has to be replaced every time a price changes. With your QR menu, created from a photo and reviewed by you, guests always see the latest menu and you can edit it whenever you want.',
        },
      ],
    },
  ],
  featureLinkBefore: 'See all the details in ',
  featureLinkLabel: 'Create a menu from a photo with AI',
  featureLinkHref: '/en/features/create-menu-from-photo-ai',
  ctaLabel: 'Try menu from photo',
  ctaHref: '/login?action=register',
};

export function getBlogArticleMenuFotoIa(locale: BlogUiLocale) {
  return {
    slug: BLOG_ARTICLE_MENU_FOTO_IA_SLUG,
    ...(locale === 'en' ? EN : ES),
  };
}
