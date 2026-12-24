import type { TFunction } from 'i18next';

/**
 * Manifiesto de la documentación multipágina (orden = navegación y siguiente/anterior).
 * Los strings en español son fallback SSR; la UI localiza vía `documentation.sections.*`.
 */
export type DocSection = {
  slug: string;
  /** Título mostrado en la página (H1) */
  title: string;
  shortTitle: string;
  /** Contenido de la etiqueta <title> en la documentación pública */
  metaTitlePublic: string;
  /** Contenido de la etiqueta <title> en la ayuda del panel admin */
  metaTitleAdmin: string;
  /** Meta description (SEO) */
  metaDescription: string;
  group: string;
  /** Palabras clave y texto plano para el buscador del panel */
  keywords: string;
  searchText: string;
};

function resolveDocKey(t: TFunction, key: string, fallback: string): string {
  const translated = t(key);
  return translated === key ? fallback : translated;
}

/** Campos localizables de una sección (title, metas, búsqueda, etc.). */
export function translateDocSection(section: DocSection, t: TFunction): DocSection {
  const p = `documentation.sections.${section.slug}`;
  return {
    ...section,
    title: resolveDocKey(t, `${p}.title`, section.title),
    shortTitle: resolveDocKey(t, `${p}.shortTitle`, section.shortTitle),
    group: resolveDocKey(t, `${p}.group`, section.group),
    metaTitlePublic: resolveDocKey(t, `${p}.metaTitlePublic`, section.metaTitlePublic),
    metaTitleAdmin: resolveDocKey(t, `${p}.metaTitleAdmin`, section.metaTitleAdmin),
    metaDescription: resolveDocKey(t, `${p}.metaDescription`, section.metaDescription),
    keywords: resolveDocKey(t, `${p}.keywords`, section.keywords),
    searchText: resolveDocKey(t, `${p}.searchText`, section.searchText),
  };
}

export const DOCUMENTATION_SECTIONS: DocSection[] = [
  {
    slug: 'intro',
    title: 'Documentación — Inicio',
    shortTitle: 'Inicio',
    metaTitlePublic: 'Documentación | AppMenuQR',
    metaTitleAdmin: 'Documentación | Ayuda',
    metaDescription:
      'Guía de AppMenuQR para crear tu carta digital: comercio, menús, productos, CSV, plantillas, publicación, código QR, impresión, traducciones y suscripciones.',
    group: 'Introducción',
    keywords: 'inicio guía flujo resumen pasos registro sesión',
    searchText: 'resumen flujo completo crear comercio menú csv secciones productos qr verificar email',
  },
  {
    slug: 'crear-restaurante',
    title: 'Crear un comercio',
    shortTitle: 'Comercio',
    metaTitlePublic: 'Crear un comercio | Documentación AppMenuQR',
    metaTitleAdmin: 'Crear un comercio | Ayuda',
    metaDescription:
      'Cómo dar de alta tu primer comercio en AppMenuQR: datos del local, dirección en el mapa, teléfono, WhatsApp, logo, plantilla por defecto y moneda.',
    group: 'Primeros pasos',
    keywords: 'comercio crear logo portada moneda plantilla dirección whatsapp maps video tutorial youtube',
    searchText: 'comercios menú lateral crear guardar primera vez asistente video tutorial primeros pasos',
  },
  {
    slug: 'crear-menu',
    title: 'Crear un menú',
    shortTitle: 'Menú',
    metaTitlePublic: 'Crear un menú | Documentación AppMenuQR',
    metaTitleAdmin: 'Crear un menú | Ayuda',
    metaDescription:
      'Cómo crear un menú por comercio en AppMenuQR: nombre visible para tus clientes, descripción opcional y secciones para organizar la carta.',
    group: 'Primeros pasos',
    keywords: 'menú crear borrador comercio nombre botón secciones video tutorial youtube',
    searchText: 'menús nuevo guardar almuerzo cena entradas principales video tutorial primeros pasos',
  },
  {
    slug: 'crear-secciones',
    title: 'Crear secciones del menú',
    shortTitle: 'Secciones',
    metaTitlePublic: 'Secciones del menú | Documentación AppMenuQR',
    metaTitleAdmin: 'Secciones del menú | Ayuda',
    metaDescription:
      'Cómo organizar las categorías del menú en AppMenuQR: agregar una sección, cambiar el orden arrastrando y usar las líneas de agarre.',
    group: 'Menú',
    keywords: 'secciones categorías menú orden drag agregar',
    searchText: 'secciones del menú agregar orden tres líneas',
  },
  {
    slug: 'crear-productos',
    title: 'Crear productos',
    shortTitle: 'Productos',
    metaTitlePublic: 'Crear productos | Documentación AppMenuQR',
    metaTitleAdmin: 'Crear productos | Ayuda',
    metaDescription:
      'Cómo cargar productos en AppMenuQR: precios en la moneda del comercio, iconos, destacado y asignación a las secciones del menú.',
    group: 'Menú',
    keywords: 'productos precios iconos moneda destacado',
    searchText: 'productos del menú crear precio moneda principal comercio',
  },
  {
    slug: 'reordenar-productos',
    title: 'Reordenar productos',
    shortTitle: 'Orden',
    metaTitlePublic: 'Reordenar productos | Documentación AppMenuQR',
    metaTitleAdmin: 'Reordenar productos | Ayuda',
    metaDescription:
      'Cómo cambiar el orden de los productos en AppMenuQR arrastrando y soltando dentro de una sección o moviéndolos entre secciones.',
    group: 'Menú',
    keywords: 'orden arrastrar drag drop productos',
    searchText: 'reordenar arrastra suelta sección',
  },
  {
    slug: 'importar-menu-csv',
    title: 'Importar menú con CSV',
    shortTitle: 'CSV',
    metaTitlePublic: 'Importar menú con CSV | Documentación AppMenuQR',
    metaTitleAdmin: 'Importar menú con CSV | Ayuda',
    metaDescription:
      'Cómo importar secciones y productos desde un CSV en AppMenuQR: columnas, alérgenos, límites del plan y edición completa después de la carga.',
    group: 'Menú',
    keywords: 'csv importar plantilla secciones productos precios',
    searchText: 'nombre_seccion nombre_producto moneda precio importación editar después',
  },
  {
    slug: 'importar-menu-foto-ia',
    title: 'Crear menú desde foto con IA',
    shortTitle: 'Foto con IA',
    metaTitlePublic: 'Crear menú desde foto con IA | Documentación AppMenuQR',
    metaTitleAdmin: 'Crear menú desde foto con IA | Ayuda AppMenuQR',
    metaDescription:
      'Cómo crear un menú subiendo fotos de tu carta con IA en AppMenuQR: hasta 8 fotos de 3 MB, revisión del borrador, importación y cupos por plan.',
    group: 'Menú',
    keywords:
      'crear menú desde foto, crear menú con foto IA, importar menú con foto, IA, inteligencia artificial, foto de la carta, pizarrón, borrador, cupo, Free, Starter, Pro',
    searchText:
      'crear menú desde foto con ia crear menú con foto ia importar carta foto imagen pizarrón escanear analizar fotos con ia importar menú borrador revisar cupos límite usos free starter pro 8 fotos 3 mb',
  },
  {
    slug: 'plantillas',
    title: 'Plantillas de diseño',
    shortTitle: 'Diseño',
    metaTitlePublic: 'Plantillas de diseño | Documentación AppMenuQR',
    metaTitleAdmin: 'Plantillas de diseño | Ayuda',
    metaDescription:
      'Cómo elegir la plantilla al crear el comercio y previsualizar el diseño, los colores y las opciones del menú digital en AppMenuQR.',
    group: 'Diseño',
    keywords: 'plantilla diseño preview colores logo nombre classic foodie',
    searchText: 'plantilla comercio editar activar desactivar primarios secundarios',
  },
  {
    slug: 'editor-visual',
    title: 'Editor visual',
    shortTitle: 'Editor visual',
    metaTitlePublic: 'Editor visual de la carta digital | Documentación AppMenuQR',
    metaTitleAdmin: 'Editor visual | Ayuda',
    metaDescription:
      'Cómo personalizar tipografías, tamaños y colores de tu carta digital con el editor visual de App Menu QR, con video tutorial.',
    group: 'Diseño',
    keywords:
      'editor visual tipografías fuentes google fonts colores tamaños texto plantilla video tutorial youtube',
    searchText:
      'personalizar diseño tipografia colores precios vista previa editor visual beta',
  },
  {
    slug: 'publicar-menu',
    title: 'Publicar el menú',
    shortTitle: 'Publicar',
    metaTitlePublic: 'Publicar el menú | Documentación AppMenuQR',
    metaTitleAdmin: 'Publicar el menú | Ayuda',
    metaDescription:
      'Cómo pasar un menú de borrador a publicado en AppMenuQR, despublicarlo y qué ve el cliente cuando abre el enlace del comercio.',
    group: 'Publicación',
    keywords: 'publicar borrador despublicar estado acciones lista menús',
    searchText: 'columna estado qr visible oculto',
  },
  {
    slug: 'programar-menu',
    title: 'Programar un menú',
    shortTitle: 'Programar menú',
    metaTitlePublic: 'Programar visibilidad del menú | Documentación AppMenuQR',
    metaTitleAdmin: 'Programar visibilidad del menú | Ayuda',
    metaDescription:
      'Cómo programar menús por día y horario en planes Pro y Premium: fechas, franjas y huso horario del comercio en AppMenuQR.',
    group: 'Publicación',
    keywords: 'programar horario días semana visibilidad pro premium timezone',
    searchText: 'lunes martes horario desde hasta fechas guardar programación menús',
  },
  {
    slug: 'descargar-qr',
    title: 'Descargar código QR',
    shortTitle: 'Código QR',
    metaTitlePublic: 'Código QR del comercio | Documentación AppMenuQR',
    metaTitleAdmin: 'Código QR del comercio | Ayuda',
    metaDescription:
      'Dónde descargar el código QR del comercio en el panel de AppMenuQR, cómo imprimirlo y qué pasa si cambiás el nombre del local.',
    group: 'Publicación',
    keywords: 'qr código descargar dashboard comercio menús nombre enlace',
    searchText: 'imprimir escanear google maps cambiar nombre nuevo qr',
  },
  {
    slug: 'imprimir-carta',
    title: 'Imprimir la carta en papel',
    shortTitle: 'Imprimir carta',
    metaTitlePublic: 'Imprimir carta en papel | Documentación AppMenuQR',
    metaTitleAdmin: 'Imprimir carta en papel | Ayuda',
    metaDescription:
      'Cómo imprimir la carta en papel desde el panel de AppMenuQR: plantillas, logo, secciones, idioma y menús que querés incluir.',
    group: 'Publicación',
    keywords: 'imprimir papel carta plantilla pdf logo secciones idioma menús',
    searchText: 'imprimir carta comercio clásica elegante moderna bistro vista previa',
  },
  {
    slug: 'desactivar-restaurante',
    title: 'Desactivar el comercio',
    shortTitle: 'Desactivar local',
    metaTitlePublic: 'Desactivar comercio | Documentación AppMenuQR',
    metaTitleAdmin: 'Desactivar comercio | Ayuda',
    metaDescription:
      'Qué ocurre al desactivar un comercio en AppMenuQR: la página pública y el código QR dejan de mostrarse hasta que lo reactives.',
    group: 'Administración del negocio',
    keywords: 'desactivar comercio ocultar pausa cerrar página pública qr',
    searchText: 'comercio inactivo volver activar cartel online',
  },
  {
    slug: 'eliminar-restaurante',
    title: 'Eliminar el comercio',
    shortTitle: 'Eliminar local',
    metaTitlePublic: 'Eliminar comercio | Documentación AppMenuQR',
    metaTitleAdmin: 'Eliminar comercio | Ayuda',
    metaDescription:
      'Qué implica eliminar un comercio en AppMenuQR: se borran menús, productos y datos asociados de forma permanente e irreversible.',
    group: 'Administración del negocio',
    keywords: 'eliminar comercio borrar datos permanentemente peligro',
    searchText: 'borrar negocio irreversible menús productos',
  },
  {
    slug: 'menu-visibilidad-y-eliminacion',
    title: 'Menú: visibilidad y eliminación',
    shortTitle: 'Menú / borrar',
    metaTitlePublic: 'Despublicar y eliminar menús | Documentación AppMenuQR',
    metaTitleAdmin: 'Despublicar y eliminar menús | Ayuda',
    metaDescription:
      'Cómo despublicar un menú en la carta online, eliminarlo sin borrar productos y qué pasa con los productos que quedan sin menú.',
    group: 'Administración del negocio',
    keywords: 'despublicar menú eliminar menú productos sin menú visible carta',
    searchText: 'borrar menu productos asignar huérfano',
  },
  {
    slug: 'traducciones',
    title: 'Traducciones',
    shortTitle: 'Traducciones',
    metaTitlePublic: 'Traducciones del menú | Documentación AppMenuQR',
    metaTitleAdmin: 'Traducciones del menú | Ayuda',
    metaDescription:
      'Cómo traducir el menú en AppMenuQR, qué textos se pueden traducir y qué límites de idiomas aplican según tu plan de suscripción.',
    group: 'Contenido e idiomas',
    keywords: 'traducciones idiomas i18n plan límites suscripción video tutorial youtube traducción automática',
    searchText: 'traducir menu texto segundo idioma',
  },
  {
    slug: 'edicion-masiva-productos',
    title: 'Edición masiva de productos',
    shortTitle: 'Edición masiva',
    metaTitlePublic: 'Edición masiva de productos | Documentación AppMenuQR',
    metaTitleAdmin: 'Edición masiva de productos | Ayuda',
    metaDescription:
      'Cómo editar productos en lote en AppMenuQR: borrar, mover entre menús o comercios, duplicar y respetar los límites del plan.',
    group: 'Productos avanzado',
    keywords: 'masivo borrar mover duplicar plan límite productos',
    searchText: 'trasladar otro comercio copiar cantidad',
  },
  {
    slug: 'editar-productos-detalle',
    title: 'Editar un producto',
    shortTitle: 'Editar producto',
    metaTitlePublic: 'Editar producto: precios y estado | Documentación AppMenuQR',
    metaTitleAdmin: 'Editar producto: precios y estado | Ayuda',
    metaDescription:
      'Cómo editar un producto en AppMenuQR: activarlo o desactivarlo, cambiar nombre, descripción, precios y foto según tu plan.',
    group: 'Productos avanzado',
    keywords: 'editar producto precio foto activar desactivar',
    searchText: 'descripción opciones precio imagen plan',
  },
  {
    slug: 'suscripciones-y-pagos',
    title: 'Suscripciones y pagos',
    shortTitle: 'Suscripción',
    metaTitlePublic: 'Suscripciones y pagos | Documentación AppMenuQR',
    metaTitleAdmin: 'Suscripciones y pagos | Ayuda',
    metaDescription:
      'Cómo pagar tu plan de AppMenuQR con Mercado Pago en Argentina o PayPal en el resto del mundo, y cómo darte de baja cuando quieras.',
    group: 'Cuenta y facturación',
    keywords: 'suscripción pago mercadopago paypal argentina baja cancelar',
    searchText: 'facturación plan cobro mensual',
  },
  {
    slug: 'catalogo-plantillas',
    title: 'Plantillas',
    shortTitle: 'Plantillas',
    metaTitlePublic: 'Plantillas | Documentación AppMenuQR',
    metaTitleAdmin: 'Plantillas | Ayuda',
    metaDescription:
      'Qué plantillas de carta digital ofrece AppMenuQR y cómo abrir la ficha de características de cada una antes de elegirla.',
    group: 'Plantillas',
    keywords:
      'plantillas catálogo características smart food beach gourmet minimalista classic foodie burgers',
    searchText:
      'ficha plantilla caracteristicas smart-food beach-bar gourmet minimalista night-club modern-food italian-food sol-noche foodie classic burgers',
  },
];

/** Slugs que tienen página dedicada bajo `[slug]` (la intro vive en el índice del directorio). */
export const DOCUMENTATION_SLUGS_STATIC = DOCUMENTATION_SECTIONS.filter((s) => s.slug !== 'intro').map((s) => s.slug);

export function getDocBySlug(slug: string | undefined | null): DocSection | undefined {
  if (!slug) return undefined;
  return DOCUMENTATION_SECTIONS.find((s) => s.slug === slug);
}

export function isValidDocSlug(slug: string): boolean {
  return DOCUMENTATION_SECTIONS.some((s) => s.slug === slug && s.slug !== 'intro');
}

export function normalizeDocBasePath(basePath: string): string {
  return (basePath || '/documentacion').replace(/\/+$/, '') || '/documentacion';
}

/** Ruta a una sección (`intro` → índice del basePath). */
export function docHref(basePath: string, slug: string): string {
  const base = normalizeDocBasePath(basePath);
  if (slug === 'intro') return base;
  return `${base}/${slug}`;
}

export function getAdjacentSections(slug: string): { prev: DocSection | null; next: DocSection | null } {
  const idx = DOCUMENTATION_SECTIONS.findIndex((s) => s.slug === slug);
  if (idx < 0) return { prev: null, next: null };
  return {
    prev: idx > 0 ? DOCUMENTATION_SECTIONS[idx - 1]! : null,
    next: idx < DOCUMENTATION_SECTIONS.length - 1 ? DOCUMENTATION_SECTIONS[idx + 1]! : null,
  };
}

export function matchesDocSearch(section: DocSection, query: string, t?: TFunction): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const localized = t ? translateDocSection(section, t) : section;
  const hay = [
    localized.title,
    localized.shortTitle,
    localized.group,
    localized.keywords,
    localized.searchText,
    localized.metaDescription,
    section.title,
    section.shortTitle,
    section.group,
    section.keywords,
    section.searchText,
    section.metaDescription,
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}
