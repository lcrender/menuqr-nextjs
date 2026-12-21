import { type FuncionesSlug } from '../funciones-nav';

export const CONSTRUCTOR_VISUAL_PATH = '/funciones/constructor-visual' as const;

/**
 * Medios: null = placeholder hasta tener capturas y video propios.
 * Sustituir por assets en /funciones/constructor-visual/ cuando estén listos.
 */
export const CONSTRUCTOR_VISUAL_MEDIA = {
  /** YouTube del hero: https://youtu.be/G82AEK4TLOg */
  heroYoutubeId: 'G82AEK4TLOg' as string | null,
  heroPoster: 'https://i.ytimg.com/vi/G82AEK4TLOg/hqdefault.jpg' as string | null,
  heroVisual: null as string | null,
  /** YouTube estilo del comercio: https://youtu.be/yGtzrkROmZ4 */
  designYoutubeId: 'yGtzrkROmZ4' as string | null,
  designPoster: 'https://i.ytimg.com/vi/yGtzrkROmZ4/hqdefault.jpg' as string | null,
  designVisual: null as string | null,
  /** YouTube carta en vista previa: https://youtu.be/wETvfvMngQI */
  previewYoutubeId: 'wETvfvMngQI' as string | null,
  previewPoster: 'https://i.ytimg.com/vi/wETvfvMngQI/hqdefault.jpg' as string | null,
  previewVisual: null as string | null,
  /** YouTube menú en borrador: https://youtu.be/n7O59AiYmLg */
  contentYoutubeId: 'n7O59AiYmLg' as string | null,
  contentPoster: 'https://i.ytimg.com/vi/n7O59AiYmLg/hqdefault.jpg' as string | null,
  contentVisual: null as string | null,
  /** Panel del constructor junto a los 3 pasos */
  stepsVisual: '/funciones/constructor-visual/constructor-visual-admin.avif' as string | null,
  /** Mockup laptop + móvil en beneficios */
  benefitsVisual: '/funciones/constructor-visual/constructor-visual.avif' as string | null,
  ctaFinal: null as string | null,
} as const;

export const CONSTRUCTOR_VISUAL_SEO = {
  title: 'Constructor visual de carta digital | Edita y publica cuando esté lista',
  description:
    'Edita el estilo del comercio y la carta del menú sobre una vista previa real. Los clientes no ven los cambios hasta que guardas y publicas, y el código QR sigue igual.',
} as const;

export const CONSTRUCTOR_VISUAL_COPY = {
  breadcrumbCurrent: 'Constructor visual',
  ctaPrimary: 'Construir mi menú',
  ctaSteps: 'Abrir el constructor visual',
  seeHow: 'Ver cómo funciona',
  heroNote: 'La carta publicada no cambia hasta Guardar y publicar.',
  h1: 'Edita el estilo y el contenido de la carta sobre la vista que verá el cliente en su dispositivo',
  lead: 'El constructor visual abre la plantilla real del comercio. Desde ahí cambias el diseño y, en el menú que elijas, los productos, los precios, los colores y las fotos. Cada ajuste aparece en esa vista mientras trabajas.',
  leadSecondary:
    'Esa vista es un borrador. Quien escanea el código QR sigue viendo la carta ya publicada hasta que pulsas Guardar y publicar. Si la prueba no te convence, Restablecer vuelve a esa versión.',
  h2Design: 'El estilo es del comercio, no de un solo plato',
  designP1:
    'En modo Diseño eliges la plantilla y ajustas lo que define la imagen del local: colores, fuente, tamaño de los textos, logo, nombre, descripción y portada.',
  designP2:
    'Al publicar, ese diseño queda en todos los menús del comercio. Así la carta del mediodía y la de la noche se ven como el mismo restaurante. Algunas plantillas suman fondo o un cambio de día y de noche.',
  h2Preview: 'Trabajas sobre la carta, no sobre un formulario aparte',
  previewP1:
    'La vista previa usa la plantilla activa. Puedes verla en tamaño de móvil o de tablet y tocar un elemento para abrir su ajuste.',
  previewP2:
    'Mientras haya cambios sin publicar, la carta de las mesas no se mueve. Guardar y publicar es el paso que la actualiza, con el mismo código QR.',
  h2Content: 'Edita tu menú en borrador y publícalo cuando esté listo',
  contentIntro: 'En modo Contenido eliges un menú, también si todavía está en borrador, y trabajas su carta sobre la misma vista:',
  contentOutro:
    'Para crear o borrar un menú entero sigue el panel Menús. Acá renombras el que ya existe y ordenas sus categorías y productos.',
  h2Steps: 'De la prueba a la carta publicada',
  h2Examples: 'Para qué lo usa un local',
  h2Benefits: 'Qué ganas al editar así',
  h2Related: 'Combina el constructor visual con otras funciones',
  faqTitle: 'Preguntas frecuentes sobre el constructor visual',
  relatedTitle: 'También te puede interesar',
  relatedAria: 'Enlaces relacionados',
  h2CtaFinal: 'Prueba la carta antes de mostrarla',
  ctaFinalP1: 'Ajusta el estilo del comercio y los platos del menú en la misma vista.',
  ctaFinalP2: 'Publica cuando ya te convenza. El código QR de las mesas no cambia.',
  ctaFinalNote: 'En Diseño, abre Editor visual del comercio.',
  home: 'Inicio',
  features: 'Funciones',
  heroMediaLabel: 'Vista previa del constructor visual',
  heroMediaAlt: 'Constructor visual con la carta del comercio en vista previa',
  designMediaLabel: 'Estilo del comercio',
  designMediaAlt: 'Plantilla, colores y tipografía en el modo Diseño',
  previewMediaLabel: 'Carta en vista previa',
  previewMediaAlt: 'Vista previa de la carta en tamaño de móvil',
  contentMediaLabel: 'Edición de un producto',
  contentMediaAlt: 'Producto con precio, foto y alérgenos junto a la vista previa',
  stepsMediaLabel: 'Constructor visual en el panel',
  stepsMediaAlt:
    'Editor visual del comercio con vista previa del menú, cambios sin publicar y Guardar y publicar',
  benefitsMediaLabel: 'Constructor visual y carta en el dispositivo',
  benefitsMediaAlt:
    'Mockup del constructor visual en el portátil junto a la carta digital en el teléfono',
  ctaMediaLabel: 'Publicar la carta digital',
  ctaMediaAlt: 'Carta lista para publicarse con el mismo código QR',
  youtubeTitle: 'Demostración: constructor visual de la carta digital',
} as const;

export type ConstructorVisualFaqItem = { question: string; answer: string };

export const CONSTRUCTOR_VISUAL_FAQ: ConstructorVisualFaqItem[] = [
  {
    question: '¿Los clientes ven lo que estoy probando?',
    answer:
      'No. La vista previa es un borrador. La carta del código QR sigue igual hasta que pulsas Guardar y publicar.',
  },
  {
    question: '¿Puedo descartar una prueba?',
    answer:
      'Sí. Restablecer vuelve al último diseño y contenido publicados. La carta que ya ven los clientes no se toca.',
  },
  {
    question: '¿El diseño cambia en todos los menús?',
    answer:
      'Sí. Colores, tipografía, plantilla y cabecera son del comercio. Al publicar, quedan en todos sus menús. Los platos pertenecen solo al menú que estabas editando.',
  },
  {
    question: '¿Puedo crear un menú nuevo desde el constructor?',
    answer:
      'No. Ahí eliges un menú existente, lo renombras y editas sus categorías y productos. Crear o borrar un menú entero se hace en el panel Menús.',
  },
  {
    question: '¿Qué puedo cambiar de un producto?',
    answer:
      'Nombre, descripción, foto, uno o más precios, alérgenos, si se destaca y si se muestra. También puedes reordenar los platos arrastrándolos y ocultar o borrar una categoría.',
  },
  {
    question: '¿Tengo que cambiar el código QR?',
    answer:
      'No. Publicar mantiene la misma URL. Solo cambia si, al renombrar el comercio, eliges generar una URL nueva.',
  },
  {
    question: '¿Dónde lo abro?',
    answer:
      'En el panel, entra a Diseño y abre Editor visual. Hace falta tener al menos un comercio creado.',
  },
];

export const CONSTRUCTOR_VISUAL_DESIGN_POINTS = [
  'Plantilla del comercio.',
  'Colores de la plantilla, incluido el principal y el secundario.',
  'Fuente y tamaño de los textos.',
  'Logo, nombre, descripción y portada.',
  'Fondo, y en algunas plantillas el cambio de día y de noche.',
] as const;

export const CONSTRUCTOR_VISUAL_PREVIEW_CHIPS = [
  'Tamaño móvil o tablet.',
  'Cambios sin publicar.',
  'Restablecer la versión publicada.',
  'Mismo código QR.',
] as const;

export const CONSTRUCTOR_VISUAL_CONTENT_POINTS = [
  'Renombrar el menú elegido.',
  'Agregar, ocultar o borrar categorías.',
  'Editar nombre, precios, foto y alérgenos de un plato.',
  'Destacar o desactivar un producto.',
  'Reordenar platos arrastrándolos, también entre categorías.',
] as const;

export const CONSTRUCTOR_VISUAL_STEPS = [
  {
    title: 'Abre el editor del comercio',
    body: 'En Diseño, entra al editor visual. La vista previa carga la plantilla y el menú de ese comercio.',
  },
  {
    title: 'Ajusta estilo y carta',
    body: 'En Diseño cambias la imagen del local. En Contenido eliges el menú y editas categorías y productos. La vista previa se actualiza con cada cambio.',
  },
  {
    title: 'Publica cuando ya te convence',
    body: 'Guardar y publicar pasa esa versión a la carta del código QR. Hasta ese momento, Restablecer descarta la prueba.',
  },
] as const;

export const CONSTRUCTOR_VISUAL_EXAMPLES = [
  {
    title: 'Creas tu primera carta',
    body: 'Construirla es mucho más fácil: vas viendo en vivo cómo queda cada cambio de estilo, plato, precio o foto mientras la armas.',
  },
  {
    title: 'Cambias un precio antes del servicio',
    body: 'Lo ves en la carta, con la foto y la categoría, y lo publicas solo cuando el número es el correcto.',
  },
  {
    title: 'Se agota un plato',
    body: 'Lo desactivas en la vista previa. Al publicar deja de mostrarse, sin borrar el nombre, el precio ni la foto.',
  },
  {
    title: 'Pruebas otra imagen del local',
    body: 'Cambias plantilla o colores y comparas el resultado. La carta de las mesas sigue igual hasta que publicas.',
  },
] as const;

export const CONSTRUCTOR_VISUAL_BENEFITS = [
  {
    title: 'Decides mirando la carta real',
    body: 'El cambio de un color o de un precio se juzga en la plantilla, no en un formulario suelto.',
  },
  {
    title: 'El cliente no ve el ensayo',
    body: 'Puedes probar con calma. La carta publicada espera a Guardar y publicar.',
  },
  {
    title: 'Un estilo para todo el comercio',
    body: 'Mediodía, noche o carta de bebidas comparten la misma imagen cuando publicas el diseño.',
  },
  {
    title: 'La operación del día, en el mismo lugar',
    body: 'Precio, foto, alérgeno, plato destacado o agotado se resuelven sobre la vista previa.',
  },
  {
    title: 'Hay vuelta atrás',
    body: 'Restablecer recupera la última versión publicada si el ensayo no sirve.',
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
    title: 'Menú QR dinámico',
    body: 'La carta publicada se actualiza sin reimprimir el código.',
    linkLabel: 'Crear un menú QR dinámico',
  },
  {
    slug: 'gestionar-productos-menu',
    title: 'Gestionar productos',
    body: 'Activa, desactiva y destaca platos también desde el panel.',
    linkLabel: 'Gestionar productos de la carta',
  },
  {
    slug: 'menu-multidioma',
    title: 'Menú multidioma',
    body: 'La misma carta puede leerse en varios idiomas.',
    linkLabel: 'Crear un menú multidioma',
  },
  {
    slug: 'menu-con-alergenos',
    title: 'Menú con alérgenos',
    body: 'Los iconos que marcas en el producto se ven en la carta.',
    linkLabel: 'Declarar alérgenos en la carta',
  },
  {
    slug: 'programar-menus',
    title: 'Programar menús',
    body: 'Define qué menú se muestra según el día y el horario.',
    linkLabel: 'Programar menús por horarios',
  },
];
