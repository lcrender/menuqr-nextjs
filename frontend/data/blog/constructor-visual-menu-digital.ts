/**
 * Contenido ES/EN: novedad del constructor visual.
 */

import type { BlogUiLocale } from '../../lib/blog-nav';

export const BLOG_ARTICLE_VISUAL_BUILDER_SLUG = 'constructor-visual-menu-digital' as const;

/** Tutorial YouTube del constructor / editor visual. */
export const VISUAL_BUILDER_YOUTUBE_VIDEO_ID = 'K-1-9eHz7js' as const;

type ArticleImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

type ArticleCopy = {
  lead: string;
  intro: string[];
  videoHeading: string;
  videoCaption: string;
  videoIframeTitle: string;
  openYoutube: string;
  sections: Array<{ heading: string; paragraphs: string[]; image?: ArticleImage }>;
  ctaLabel: string;
  ctaHref: string;
};

const ES: ArticleCopy = {
  lead:
    'Presentamos el nuevo Constructor Visual de AppMenuQR, una forma más fácil e intuitiva de diseñar tu carta digital con el estilo de tu negocio. Personalizá colores, tipografías y elementos visuales, agregá o editá productos y observá todos los cambios en tiempo real, directamente desde la vista previa.',
  intro: [
    'La carta deja de armarse en pantallas separadas. Elegís el comercio, ves cómo va a quedar en el teléfono y tocás lo que querés cambiar.',
    'Tus clientes siguen viendo la versión publicada. Probás colores, fotos y precios con tranquilidad, y recién cuando te convence la compartís.',
  ],
  videoHeading: 'Video tutorial: constructor visual',
  videoCaption:
    'Mirá cómo diseñar y editar tu carta digital con el constructor visual de App Menu QR.',
  videoIframeTitle: 'Tutorial del constructor visual de App Menu QR',
  openYoutube: 'Abrir en YouTube',
  sections: [
    {
      image: {
        src: '/blog/constructor-visual-cambiar-portada.jpg',
        width: 1024,
        height: 743,
        alt: 'Cambio de la foto de portada de la carta, con el logo y el nombre del local en la vista previa.',
        caption: 'La portada se cambia viendo cómo queda en la carta.',
      },
      heading: 'Una carta con la personalidad de tu local',
      paragraphs: [
        'Elegí la plantilla que mejor representa tu restaurante, bar o cafetería y ajustá los colores, la fuente y el tamaño de los textos. El nombre del comercio, las categorías, los platos y los precios pueden tener cada uno su lugar.',
        'El logo, la portada, el fondo y los datos de contacto también forman parte de esa imagen. En algunas plantillas podés pasar de un look de día a uno de noche, para que la carta acompañe el momento del servicio.',
      ],
    },
    {
      image: {
        src: '/blog/constructor-visual-editar-producto.jpg',
        width: 1024,
        height: 745,
        alt: 'Edición de un plato con nombre, precio, foto y alérgenos, al lado de la carta.',
        caption: 'El plato se edita sin salir de la vista previa.',
      },
      heading: 'Actualizá platos sin salir de la vista previa',
      paragraphs: [
        'Agregá categorías, cambiá un nombre, un precio o una foto, destacá un plato y reordená la carta arrastrando los productos. Si algo no está disponible, lo ocultás sin perderlo.',
        'También podés marcar alérgenos y ofrecer más de un precio en el mismo producto, por ejemplo una copa y una botella. El diseño queda para todo el comercio; los platos, en el menú que estés editando.',
      ],
    },
    {
      heading: 'Publicá cuando ya te guste cómo se ve',
      paragraphs: [
        'Revisá la carta en el celular antes de imprimir el QR. Cuando esté lista, un solo paso la publica y tus clientes la ven al instante, con el mismo código de las mesas.',
        'Si preferís volver atrás, recuperás la última versión publicada. Nada cambia en la carta pública mientras estás probando.',
      ],
    },
  ],
  ctaLabel: 'Probar el constructor visual',
  ctaHref: '/login?action=register',
};

const EN: ArticleCopy = {
  lead:
    'Meet the new AppMenuQR Visual Builder, an easier, more intuitive way to design a digital menu that looks like your business. Customize colors, typefaces, and visual details, add or edit products, and watch every change in real time, right in the preview.',
  intro: [
    'The menu is no longer assembled across separate screens. Pick the venue, see how it will look on a phone, and tap what you want to change.',
    'Guests keep seeing the published version. You can try colors, photos, and prices freely, and share the menu only when you are happy with it.',
  ],
  videoHeading: 'Video tutorial: visual builder',
  videoCaption:
    'See how to design and edit your digital menu with the App Menu QR visual builder.',
  videoIframeTitle: 'App Menu QR visual builder tutorial',
  openYoutube: 'Watch on YouTube',
  sections: [
    {
      image: {
        src: '/blog/constructor-visual-cambiar-portada.jpg',
        width: 1024,
        height: 743,
        alt: 'Changing the menu cover photo, with the venue logo and name in the preview.',
        caption: 'The cover changes while you see how the menu looks.',
      },
      heading: 'A menu with your venue’s personality',
      paragraphs: [
        'Choose the template that best fits your restaurant, bar, or cafe, then adjust the colors, the font, and the text sizes. The venue name, the categories, the dishes, and the prices can each have their own presence.',
        'The logo, cover, background, and contact details are part of that image too. On some templates you can shift from a daytime look to a nighttime one, so the menu matches the service.',
      ],
    },
    {
      image: {
        src: '/blog/constructor-visual-editar-producto.jpg',
        width: 1024,
        height: 745,
        alt: 'Editing a dish with its name, price, photo, and allergens, next to the menu.',
        caption: 'The dish is edited without leaving the preview.',
      },
      heading: 'Update dishes without leaving the preview',
      paragraphs: [
        'Add categories, change a name, a price, or a photo, highlight a dish, and reorder the menu by dragging products. If something is unavailable, hide it without losing it.',
        'You can also mark allergens and offer more than one price on the same product, such as a glass and a bottle. The design applies to the whole venue; the dishes belong to the menu you are editing.',
      ],
    },
    {
      heading: 'Publish when you like how it looks',
      paragraphs: [
        'Check the menu on a phone before you print the QR code. When it is ready, one step publishes it and guests see it right away, on the same table code.',
        'If you want to go back, you can restore the last published version. Nothing changes on the public menu while you are trying things out.',
      ],
    },
  ],
  ctaLabel: 'Try the visual builder',
  ctaHref: '/login?action=register',
};

export function getBlogArticleVisualBuilder(locale: BlogUiLocale) {
  return {
    slug: BLOG_ARTICLE_VISUAL_BUILDER_SLUG,
    youtubeVideoId: VISUAL_BUILDER_YOUTUBE_VIDEO_ID,
    ...(locale === 'en' ? EN : ES),
  };
}
