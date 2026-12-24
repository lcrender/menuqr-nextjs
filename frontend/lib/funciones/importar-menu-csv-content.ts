import { type FuncionesSlug } from '../funciones-nav';

export const IMPORTAR_CSV_PATH = '/funciones/importar-menu-csv' as const;

/** Medios en /funciones/importar-menu-csv/ (AVIF + fallback WebP con el mismo nombre base). */
const IMPORTAR_CSV_MEDIA_BASE = '/funciones/importar-menu-csv' as const;

export const IMPORTAR_CSV_MEDIA = {
  heroVideoWebm: IMPORTAR_CSV_MEDIA_BASE + '/hero-importar-csv.webm',
  heroVideoMp4: IMPORTAR_CSV_MEDIA_BASE + '/hero-importar-csv.mp4',
  heroPoster: IMPORTAR_CSV_MEDIA_BASE + '/hero-importar-csv-poster.avif',
  block1Visual: IMPORTAR_CSV_MEDIA_BASE + '/bloque-1-csv-a-menu-qr.avif',
  block2Visual: IMPORTAR_CSV_MEDIA_BASE + '/bloque-2-detalle-producto.avif',
  block3Visual: IMPORTAR_CSV_MEDIA_BASE + '/bloque-3-vias-de-carga.avif',
  benefitsVisual: '/funciones/importar-menu-csv/que-ganas-importar-csv.avif' as string,
  ctaFinal: IMPORTAR_CSV_MEDIA_BASE + '/cta-final-menu-qr.avif',
} as const;

export const IMPORTAR_CSV_SEO = {
  title: 'Importar carta con CSV desde Excel o Google Sheets | App Menu QR',
  description:
    'Importa tu carta desde Excel, Google Sheets o CSV y crea tu menú QR en minutos. Carga secciones, platos, descripciones y precios de una vez. Incluido desde el plan Free.',
} as const;

export const IMPORTAR_CSV_COPY = {
  breadcrumbCurrent: 'Importar menú con CSV',
  ctaPrimary: 'Importar mi carta',
  ctaSteps: 'Importar mi carta desde CSV',
  seeHow: 'Ver cómo funciona',
  heroNote: 'Incluido en todos los planes: Free, Starter y Pro.',
  h1: 'Importa tu carta desde Excel, Google Sheets o CSV y crea tu menú QR en minutos',
  lead: 'Si ya tienes tus platos y precios en una hoja de cálculo, no hace falta volver a escribirlos. Descarga la plantilla de ejemplo, completa tus filas, guarda el archivo como CSV y súbelo.',
  leadSecondary:
    'AppMenuQR crea un menú nuevo con sus secciones, productos, descripciones y precios. Queda en borrador para que lo revises y lo publiques cuando quieras.',
  h2Block1: 'De Excel, Google Sheets o tu sistema de caja al menú QR en minutos',
  block1P1:
    'Descarga la plantilla de ejemplo en CSV y ábrela en Excel, Google Sheets o el programa de hojas de cálculo que uses. Copia ahí tus secciones, platos y precios, y guarda o exporta el archivo en formato CSV antes de subirlo.',
  block1P2:
    'Es ideal si ya llevas la carta en una planilla o si quieres pasar al menú QR la lista de productos que tienes en otro sistema. En lugar de cargar cada producto a mano, subes todo el menú de una vez.',
  templateLink: 'Descargar la plantilla de ejemplo (CSV)',
  h2Block2: 'Una carga masiva, con tu carta ordenada',
  block2P1:
    'Cada fila del CSV es un producto: la sección a la que pertenece (nombre_seccion), su nombre (nombre_producto) y, si quieres, su descripción (descripcion_producto). Las secciones se ordenan según el orden en que aparecen por primera vez en el archivo.',
  block2P2:
    'También puedes cargar hasta cinco precios por producto, cada uno con su moneda y una etiqueta opcional: por ejemplo Chica / Grande, las salsas de una pasta (Boloñesa / Fileto / Cuatro quesos), Copa / Botella en vinos o distintos tamaños de café o pizza. Si lo necesitas, marca productos destacados y añade alérgenos e iconos como vegano, vegetariano, sin gluten o sin lactosa.',
  h2Plans: 'Incluido desde el plan Free, y combinable con otras formas de cargar tu carta',
  plansP1:
    'Importar menú con CSV está incluido en Free, Starter y Pro. La importación respeta los límites de menús y productos de tu plan; si los superas, verás un mensaje que te lo explica.',
  plansP2:
    'Si no tienes la carta en una planilla pero sí en papel, prueba Crear menú desde foto con IA. Y si prefieres no ocuparte de la carga, con "Te la armamos nosotros" nos envías tu menú actual (PDF, foto o Word) y en 48 horas te lo devolvemos cargado, diseñado y con el QR listo.',
  plansP2Parts: {
    before: 'Si no tienes la carta en una planilla pero sí en papel, prueba ',
    fotoLink: 'Crear menú desde foto con IA',
    middle: '. Y si prefieres no ocuparte de la carga, con "',
    serviceLink: 'Te la armamos nosotros',
    after: '" nos envías tu menú actual (PDF, foto o Word) y en 48 horas te lo devolvemos cargado, diseñado y con el QR listo.',
  },
  h2Steps: 'Importa tu carta en tres pasos',
  h2Examples: 'Para qué lo usa un local',
  h2Benefits: 'Qué ganas al importar tu carta con CSV',
  h2Related: 'Combina la importación CSV con otras funciones',
  faqTitle: 'Preguntas frecuentes sobre importar un menú con CSV',
  h2CtaFinal: 'Pasa tu carta de la planilla al menú QR',
  ctaFinalP1:
    'Descarga la plantilla, completa tus productos y sube el CSV. Revisa el menú y publícalo cuando te convenza, con el mismo código QR de siempre.',
  ctaFinalNote: 'Incluido desde el plan Free.',
  ctaFinalGuide: 'Guía paso a paso',
  home: 'Inicio',
  features: 'Funciones',
  heroMediaLabel: 'Video: importar el CSV de ejemplo y abrir el menú en el editor visual',
  heroMediaAlt:
    'Video en loop: se sube menu-import-ejemplo.csv en el importador de prueba y se abre el menú importado en el editor visual',
  block1MediaLabel: 'De la planilla al menú QR',
  block1MediaAlt:
    'Planilla menu-import-ejemplo.csv con secciones, productos y precios junto al celular con el menú QR creado a partir de ese archivo',
  block2MediaLabel: 'Detalle de producto: precios y alérgenos',
  block2MediaAlt:
    'Detalle del menú importado: Pizza muzzarella marcada como destacada con cinco precios y Ensalada mixta con dos alérgenos',
  block3MediaLabel: 'Tres formas de cargar tu carta',
  block3MediaAlt:
    'Importar menú con CSV, Crear menú desde foto con IA y Te la armamos nosotros convergen en un borrador y terminan en el mismo menú QR',
  stepsMediaLabel: 'Importar menú con CSV en tres pasos',
  benefitsMediaLabel: 'Menú digital en el dispositivo',
  benefitsMediaAlt: 'Constructor visual de AppMenuQR con borrador importado desde CSV junto al menú QR en el teléfono',
  ctaMediaLabel: 'Menú QR creado desde un CSV',
  ctaMediaAlt: 'Celular con la carta digital creada desde un archivo CSV junto a la tarjeta QR imprimible',
} as const;

export const IMPORTAR_CSV_BLOCK1_POINTS = [
  'Plantilla de ejemplo descargable en CSV.',
  'Una fila por producto.',
  'Compatible con CSV exportado desde Excel (tanto separado por coma , como por punto y coma ;) y Google Sheets, hasta 3 MB por archivo.',
] as const;

export const IMPORTAR_CSV_BLOCK2_POINTS = [
  'Secciones, nombres y descripciones.',
  'Hasta 5 precios por producto, con moneda y etiqueta.',
  'Productos destacados (según lo que permita tu plan).',
  'Alérgenos e iconos: picante, vegano, vegetariano, sin gluten y sin lactosa.',
  'Las fotos de producto no vienen en el CSV: si tu plan las incluye, las añades después desde el panel.',
] as const;

export const IMPORTAR_CSV_PLANS_TABLE = {
  headers: ['Plan', 'Importar menú con CSV'],
  rows: [
    ['Free', 'Incluido'],
    ['Starter', 'Incluido'],
    ['Pro', 'Incluido'],
  ],
} as const;

export const IMPORTAR_CSV_STEPS = [
  {
    title: 'Descarga la plantilla y completa tu carta',
    body: 'En el panel, entra a Menús, elige Nuevo menú y luego Importar menú con CSV. Descarga la plantilla de ejemplo y completa una fila por producto con su sección, nombre, descripción y precios.',
    image: '/funciones/importar-menu-csv/paso-1-plantilla-csv.avif',
    imageAlt:
      'Descarga de la plantilla menu-import-ejemplo.csv y la planilla abierta con sus secciones, productos, precios y alérgenos',
  },
  {
    title: 'Sube el archivo CSV',
    body: 'Elige el comercio al que pertenece el menú, ponle nombre y, si quieres, una descripción. Después sube el archivo CSV (hasta 3 MB).',
    image: '/funciones/importar-menu-csv/paso-2-subir-csv.avif',
    imageAlt: 'Pantalla para importar menú con CSV con la zona para subir el archivo y el botón Importar',
  },
  {
    title: 'Revisa y publica',
    body: 'El menú se crea en borrador. Revísalo y edítalo con el editor visual: ajusta secciones, productos y precios, añade las fotos si tu plan las incluye y pulsa Publicar en Menús.',
    image: '/funciones/importar-menu-csv/paso-3-editor-visual.avif',
    imageAlt:
      'Editor visual en modo Contenido con el menú importado desde CSV, sus secciones y la vista previa en el celular',
  },
] as const;

export const IMPORTAR_CSV_EXAMPLES = [
  {
    title: 'Tienes la carta en Excel o Google Sheets',
    body: 'Ya tienes nombres, descripciones y precios ordenados en una planilla. La adaptas a la plantilla y la subes como CSV.',
  },
  {
    title: 'Tu carta es larga',
    body: 'Con muchos platos y bebidas, importar todo de una vez te ahorra horas de carga manual.',
  },
  {
    title: 'Quieres pasar productos desde otro sistema',
    body: 'Si tienes la lista de productos en otro sistema, la llevas a la plantilla CSV y creas el menú sin empezar de cero.',
  },
  {
    title: 'Cambias la carta de temporada',
    body: 'Preparas la nueva carta en la planilla y la importas como un menú nuevo.',
  },
] as const;

export const IMPORTAR_CSV_BENEFITS = [
  {
    title: 'Ahorras tiempo',
    body: 'Cargas secciones, productos y precios de una sola vez.',
  },
  {
    title: 'Menos errores de tipeo',
    body: 'Partes de la planilla donde ya tienes tus precios.',
  },
  {
    title: 'Precios con variantes',
    body: 'Hasta 5 precios por producto, con su etiqueta.',
  },
  {
    title: 'Revisas antes de mostrar',
    body: 'El menú queda en borrador hasta que lo publicas. Después de importarlo, puedes editarlo con el editor visual.',
  },
  {
    title: 'Incluido en todos los planes',
    body: 'Free, Starter y Pro.',
  },
  {
    title: 'Sin cambiar el código QR',
    body: 'El menú se suma a tu carta digital, con el mismo QR de siempre.',
  },
] as const;

export type ImportarCsvFaqItem = { question: string; answer: string };

export const IMPORTAR_CSV_FAQ: ImportarCsvFaqItem[] = [
  {
    question: '¿Puedo importar mi carta desde Excel o Google Sheets?',
    answer:
      'Sí. Descarga la plantilla de ejemplo, ábrela en Excel o Google Sheets, completa tus filas y guarda o exporta el archivo en formato CSV (acepta tanto coma , como punto y coma ;, hasta 3 MB) antes de subirlo.',
  },
  {
    question: '¿Qué datos puedo cargar con el CSV?',
    answer:
      'Secciones, nombres de productos, descripciones, hasta cinco precios por producto con su moneda y etiqueta, productos destacados (según tu plan) y alérgenos e iconos. Las fotos de producto no se cargan con el CSV: se añaden después desde el panel.',
  },
  {
    question: '¿En qué planes está disponible?',
    answer:
      'En todos: Free, Starter y Pro. La importación respeta los límites de menús y productos de tu plan.',
  },
  {
    question: '¿El menú se publica automáticamente?',
    answer:
      'No. El menú importado queda en borrador. Lo revisas y, cuando esté listo, lo publicas con el botón Publicar en Menús. Después de importar, puedes editar el menú con el editor visual.',
  },
  {
    question: '¿Qué pasa si hay un error en el archivo?',
    answer:
      'Si superas los límites de menús o productos de tu plan, verás un error que lo explica. Si un código de alérgeno no existe, se ignora y puede aparecer un aviso para esa fila. Después de importar puedes corregir cualquier dato desde el panel.',
  },
  {
    question: '¿Y si no tengo la carta en una planilla?',
    answer:
      'Si la tienes en papel o en foto, puedes usar Crear menú desde foto con IA. Si prefieres delegarlo, con "Te la armamos nosotros" nos envías tu menú actual y en 48 horas te lo devolvemos cargado y con el QR listo.',
  },
];

export const IMPORTAR_CSV_FOTO_HREF = '/funciones/crear-menu-desde-foto-ia' as const;

/** Importador CSV público (sin cuenta) que abre el constructor de prueba. */
export const IMPORTAR_CSV_PUBLIC_IMPORTER_PATH = '/probar-importar-csv' as const;

export type RelatedImportarCsvCard = {
  slug: FuncionesSlug;
  title: string;
  body: string;
  linkLabel: string;
};

export const IMPORTAR_CSV_RELATED: RelatedImportarCsvCard[] = [
  {
    slug: 'crear-menu-desde-foto-ia',
    title: 'Crear menú desde foto con IA',
    body: 'Sube fotos de tu carta impresa y revisa el borrador que arma la IA.',
    linkLabel: 'Crear un menú desde una foto',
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
];

/** La documentación pública solo existe en español. */
export const IMPORTAR_CSV_GUIDE_HREF = '/documentacion/importar-menu-csv' as const;

export const IMPORTAR_CSV_TEMPLATE_HREF = '/templates/menu-import-ejemplo.csv' as const;
