import { type FuncionesSlug } from '../funciones-nav';

export const MENU_FOTO_IA_PATH = '/funciones/crear-menu-desde-foto-ia' as const;

/**
 * Medios reales en /funciones/crear-menu-desde-foto-ia/ (plantilla Smart Food).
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
  title: 'Crear carta desde foto con IA | Monta tu menú en minutos',
  description:
    'Sube fotos de tu carta y la IA crea categorías, platos y precios. 1 uso gratis en Free, 5 al mes en Starter y 15 en Pro. Revisa el borrador antes de importar.',
} as const;

export const MENU_FOTO_IA_COPY = {
  breadcrumbCurrent: 'Menú desde foto con IA',
  ctaPrimary: 'Crear carta desde una foto',
  ctaSteps: 'Probar con una foto de mi carta',
  seeHow: 'Ver cómo funciona',
  heroNote: '1 uso gratis en el plan Free. Nada se publica hasta que revisas el borrador y pulsas Importar menú.',
  h1: 'Crea tu menú desde una foto con IA y revísalo antes de importarlo',
  lead: 'Sube fotos de tu carta impresa, de la pizarra o del menú que ya tienes. La IA lee las imágenes y prepara las categorías, los platos, las descripciones y los precios en segundos.',
  leadSecondary:
    'El resultado aparece primero como un borrador en una vista previa. Lo revisas y lo corriges y, al pulsar Importar menú, se crea un menú nuevo que se publica automáticamente.',
  h2Block1: 'De la foto de tu carta a un menú ordenado',
  block1P1:
    'Haz una foto a la carta impresa, a la pizarra del día o a una captura de tu menú actual. Puedes subir hasta 8 fotos en una misma carga, de hasta 3 MB cada una (JPG, PNG, WebP y otros formatos de imagen), para cubrir una carta de varias páginas. Si tu carta está en PDF, saca una captura o expórtala a imagen antes de subirla.',
  block1P2:
    'La IA identifica las secciones, los nombres de los platos, las descripciones y los precios, incluidos los platos con varios precios y etiqueta (por ejemplo Chico / Grande o Copa / Botella, hasta 5 por producto), y los ordena como en tu carta. Te ahorras escribir producto por producto.',
  h2Block2: 'Revisas y editas el borrador antes de importar',
  block2P1:
    'Cuando termina el análisis, ves una vista previa con todo lo que la IA encontró. Ese es tu borrador: ahí puedes corregir un nombre, completar una descripción, ajustar un precio, mover un plato de sección o quitar lo que no corresponda.',
  block2P2:
    'Cuando el borrador te convence, pulsas Importar menú: se crea un menú nuevo en tu comercio y se publica automáticamente en tu carta. Por eso conviene revisar bien la vista previa antes de importar. Después puedes seguir editando el menú desde el panel.',
  h2Plans: 'Usos incluidos en cada plan',
  plansP1:
    'Cada vista previa generada sin error cuenta como un uso; si el análisis falla, no se descuenta nada. El plan Free incluye 1 uso gratis en total, que no se renueva. Starter incluye 5 usos por mes y Pro, 15 usos por mes; en ambos, el cupo se renueva el día 1 de cada mes (mes calendario UTC).',
  plansP2:
    'Si ya tienes la carta en una hoja de cálculo, también puedes importarla con CSV, disponible en todos los planes. Y si prefieres no ocuparte, con "Te la armamos nosotros" cargamos tu carta por ti.',
  h2Steps: 'De la foto al menú en tres pasos',
  h2Examples: 'Para qué lo usa un local',
  h2Benefits: 'Qué ganas al crear tu menú desde una foto',
  h2Related: 'Combina el menú desde foto con otras funciones',
  faqTitle: 'Preguntas frecuentes sobre crear un menú desde una foto con IA',
  h2CtaFinal: 'Pasa tu carta en papel al menú QR con una foto',
  ctaFinalP1:
    'Sube las fotos, revisa el borrador e impórtalo. El menú nuevo se publica automáticamente y el código QR de las mesas sigue siendo el mismo.',
  ctaFinalNote: 'Empieza gratis: el plan Free incluye 1 uso.',
  ctaFinalGuide: 'Guía paso a paso',
  home: 'Inicio',
  features: 'Funciones',
  heroMediaLabel: 'Foto de la carta y menú digital creado con IA',
  heroMediaAlt: 'Foto de una carta impresa junto al menú digital con categorías, platos y precios detectados por IA',
  block1MediaLabel: 'De la foto de la carta al menú ordenado',
  block1MediaAlt: 'Foto de una carta impresa junto al borrador del menú digital con categorías, platos y precios detectados por IA',
  block2MediaLabel: 'Vista previa del borrador',
  block2MediaAlt: 'Vista previa editable del borrador creado desde fotos en el panel de AppMenuQR',
  stepsMediaLabel: 'Crear menú con foto (IA) en el panel',
  stepsMediaAlt: 'Pantalla Crear menú con foto (IA) del panel de AppMenuQR con las fotos subidas y la vista previa del borrador',
  benefitsMediaLabel: 'Menú digital en el dispositivo',
  benefitsMediaAlt: 'Borrador editable creado desde foto con IA en el panel de AppMenuQR junto a la carta Smart Food en el teléfono',
  ctaMediaLabel: 'Menú QR creado desde una foto',
  ctaMediaAlt: 'Carta digital creada desde una foto con el mismo código QR',
} as const;

export const MENU_FOTO_IA_BLOCK1_POINTS = [
  'Hasta 8 fotos por carga, de hasta 3 MB cada una.',
  'JPG, PNG, WebP y otros formatos de imagen (no PDF).',
  'Detecta secciones, platos, descripciones y precios.',
  'Reconoce hasta 5 precios por producto con su etiqueta.',
] as const;

export const MENU_FOTO_IA_BLOCK2_POINTS = [
  'Corregir nombres, descripciones y precios.',
  'Mover un plato de sección o quitar lo que no corresponda.',
  'Importar menú crea un menú nuevo y lo publica automáticamente.',
  'Después puedes seguir editándolo desde el panel.',
] as const;

export const MENU_FOTO_IA_PLANS_TABLE = {
  headers: ['Plan', 'Usos de "Crear menú desde foto con IA"', 'Renovación'],
  rows: [
    ['Free', '1 uso gratis (en total)', 'No se renueva'],
    ['Starter', '5 usos por mes', 'El día 1 de cada mes (mes calendario UTC)'],
    ['Pro', '15 usos por mes', 'El día 1 de cada mes (mes calendario UTC)'],
  ],
} as const;

export const MENU_FOTO_IA_STEPS = [
  {
    title: 'Sube las fotos de tu carta',
    body: 'En el panel, entra a Crear menú con foto (IA) desde la barra lateral o desde el asistente de creación de menú. Elige un comercio existente o crea uno nuevo, y sube hasta 8 fotos legibles de tu carta, pizarra o menú actual.',
  },
  {
    title: 'La IA analiza y arma el borrador',
    body: 'Pulsa Analizar fotos con IA. En segundos propone secciones, productos, descripciones y precios, ordenados como en tus fotos.',
  },
  {
    title: 'Revisa, edita e importa',
    body: 'Corrige lo que haga falta en la vista previa del borrador y pulsa Importar menú. Se crea un menú nuevo y se publica automáticamente.',
  },
] as const;

export const MENU_FOTO_IA_EXAMPLES = [
  {
    title: 'Abres tu carta digital por primera vez',
    body: 'Tienes la carta en papel o en PDF y no quieres cargarla plato por plato. Le haces fotos (o capturas del PDF) y, tras revisar el borrador, tienes un menú nuevo publicado.',
  },
  {
    title: 'Sumas una carta de temporada',
    body: 'Subes fotos de la nueva carta, revisas el borrador e importas: se crea como un menú nuevo, aparte de los que ya tienes.',
  },
  {
    title: 'Tienes una pizarra que cambia seguido',
    body: 'Fotografías la pizarra y armas un menú con los especiales y precios del día sin volver a escribirlos.',
  },
  {
    title: 'Recibes la carta de un proveedor o socio en foto',
    body: 'Aunque te llegue por WhatsApp como imagen, puedes usarla como punto de partida.',
  },
] as const;

export const MENU_FOTO_IA_BENEFITS = [
  {
    title: 'Ahorras horas de carga manual',
    body: 'La IA escribe categorías, platos, descripciones y precios por ti.',
  },
  {
    title: 'Respeta los precios con variantes',
    body: 'Detecta varios precios por plato con su etiqueta, como Chico / Grande.',
  },
  {
    title: 'Menos errores de tipeo',
    body: 'Partes de lo que ya dice tu carta, no de una transcripción a mano.',
  },
  {
    title: 'Mantienes el control',
    body: 'Nada se publica sin que revises el borrador antes de pulsar Importar menú.',
  },
  {
    title: 'Sin cambiar el código QR',
    body: 'El menú nuevo se suma a tu carta digital, con el mismo QR de siempre.',
  },
  {
    title: 'Puedes probarlo gratis',
    body: 'El plan Free incluye 1 uso.',
  },
] as const;

export type MenuFotoIaFaqItem = { question: string; answer: string };

export const MENU_FOTO_IA_FAQ: MenuFotoIaFaqItem[] = [
  {
    question: '¿Qué tipo de archivos puedo subir?',
    answer:
      'Imágenes (JPG, PNG, WebP y otros formatos de imagen) de tu carta impresa, de una pizarra o capturas de tu menú actual. Puedes subir hasta 8 fotos por carga, de máximo 3 MB cada una. No se pueden subir archivos PDF directamente: si tu carta está en PDF, saca una captura o expórtala a imagen antes de subirla. Cuanto más nítidas y derechas estén las fotos, mejor será el resultado.',
  },
  {
    question: '¿El menú se publica automáticamente?',
    answer:
      'Solo después de tu revisión. La IA muestra un borrador en una vista previa donde puedes editar secciones, productos, descripciones y precios. Cuando pulsas Importar menú, se crea un menú nuevo y se publica automáticamente, así que revisa bien el borrador antes de importar.',
  },
  {
    question: '¿Cuántos usos tengo según mi plan?',
    answer:
      'El plan Free incluye 1 uso gratis en total, que no se renueva. Starter incluye 5 usos por mes y Pro, 15 usos por mes; en estos dos planes el cupo se renueva el día 1 de cada mes (mes calendario UTC). Un análisis que falla no consume ningún uso.',
  },
  {
    question: '¿Qué pasa si se agota mi cupo?',
    answer:
      'Puedes seguir cargando tu carta a mano o importarla con CSV. Si estás en Free, puedes pasar a Starter o Pro; si estás en Starter, a Pro. En Starter y Pro el cupo vuelve a estar disponible el día 1 del mes siguiente.',
  },
  {
    question: '¿Detecta varios precios o los alérgenos?',
    answer:
      'Detecta varios precios por plato con su etiqueta (hasta 5 por producto, por ejemplo Chico / Grande o Copa / Botella). Los alérgenos no se detectan automáticamente: los añades después editando cada producto. También puedes corregir en el borrador nombres, descripciones, precios y secciones, y eliminar lo que no quieras incluir.',
  },
  {
    question: '¿Y si prefiero que me carguen la carta?',
    answer:
      'Puedes usar "Te la armamos nosotros": nos envías tu menú actual (PDF, foto o Word) y en 48 horas te lo devolvemos cargado, diseñado y con el QR listo.',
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
    title: 'Importar menú con CSV',
    body: 'Si ya tienes la carta en una hoja de cálculo, impórtala de una vez con la plantilla CSV.',
    linkLabel: 'Importar un menú con CSV',
  },
  {
    slug: 'constructor-visual',
    title: 'Constructor visual',
    body: 'Ajusta el diseño y los productos sobre la vista que verá el cliente.',
    linkLabel: 'Conocer el constructor visual',
  },
  {
    slug: 'menu-qr-dinamico',
    title: 'Menú QR dinámico',
    body: 'Actualiza precios y platos cuando quieras, sin cambiar el QR.',
    linkLabel: 'Crear un menú QR dinámico',
  },
  {
    slug: 'gestionar-productos-menu',
    title: 'Gestionar productos',
    body: 'Desactiva agotados y destaca platos después de la carga.',
    linkLabel: 'Gestionar productos de la carta',
  },
  {
    slug: 'menu-con-alergenos',
    title: 'Menú con alérgenos',
    body: 'La IA no detecta alérgenos: añádelos después en cada producto.',
    linkLabel: 'Declarar alérgenos en la carta',
  },
  {
    slug: 'menu-multidioma',
    title: 'Menú multidioma',
    body: 'Traduce la carta una vez importada.',
    linkLabel: 'Crear un menú multidioma',
  },
];

export const MENU_FOTO_IA_GUIDE_HREF = '/documentacion/importar-menu-foto-ia' as const;
