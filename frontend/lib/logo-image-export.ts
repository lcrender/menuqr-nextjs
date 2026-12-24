import type { Area } from 'react-easy-crop';

export const LOGO_OUTPUT_PX = 512;
/** Cuadrado 1:1 → 512×512 (nítido en pantallas retina). */
export const LOGO_SQUARE_OUTPUT_PX = 512;
/** Horizontal 2:1 → 800×400. */
export const LOGO_HORIZONTAL_OUTPUT_WIDTH_PX = 800;
export const LOGO_HORIZONTAL_OUTPUT_HEIGHT_PX = 400;
/** Original: lado mayor hasta 800 px, sin agrandar imágenes más chicas. */
export const LOGO_ORIGINAL_MAX_SIDE_PX = 800;

export type LogoExportFormat = 'square' | 'horizontal' | 'original';
export const LOGO_MAX_BYTES = 300 * 1024;

export const COVER_OUTPUT_WIDTH_PX = 1200;
export const COVER_OUTPUT_HEIGHT_PX = 800;
export const COVER_MAX_BYTES = 600 * 1024;

/** Fondo Beach Life / wallpaper vertical 9:16. */
export const TEMPLATE_BG_OUTPUT_WIDTH_PX = 1080;
export const TEMPLATE_BG_OUTPUT_HEIGHT_PX = 1920;
export const TEMPLATE_BG_MAX_BYTES = 400 * 1024;
export const TEMPLATE_BG_ASPECT = TEMPLATE_BG_OUTPUT_WIDTH_PX / TEMPLATE_BG_OUTPUT_HEIGHT_PX;

export const PRODUCT_OUTPUT_PX = 800;
export const PRODUCT_MAX_BYTES = 250 * 1024;

/** JPEG: compatible con Sharp/libvips en cualquier servidor. El backend convierte a WebP. */
const MIME = 'image/jpeg';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen'));
    img.crossOrigin = 'anonymous';
    img.src = src;
  });
}

/**
 * Recorta la región en píxeles naturales y exporta PNG preservando el canal alfa
 * (fondo transparente) cuando la imagen original es PNG/WebP transparente.
 * - square: encaja con escala «contain» en 512×512 (márgenes transparentes si hace falta).
 * - horizontal: encaja con escala «contain» en 800×400.
 * - original: conserva la proporción del recorte, lado mayor hasta 800 px, sin upscale.
 * El backend convierte luego a WebP/AVIF conservando la transparencia real.
 */
export async function exportLogoWebpFile(
  imageSrc: string,
  pixelCrop: Area,
  format: LogoExportFormat = 'square',
): Promise<File> {
  const image = await loadImage(imageSrc);
  const cw = Math.max(1, Math.round(pixelCrop.width));
  const ch = Math.max(1, Math.round(pixelCrop.height));

  let outW: number;
  let outH: number;
  let scale: number;
  if (format === 'original') {
    scale = Math.min(1, LOGO_ORIGINAL_MAX_SIDE_PX / Math.max(cw, ch));
    outW = Math.max(1, Math.round(cw * scale));
    outH = Math.max(1, Math.round(ch * scale));
  } else if (format === 'horizontal') {
    outW = LOGO_HORIZONTAL_OUTPUT_WIDTH_PX;
    outH = LOGO_HORIZONTAL_OUTPUT_HEIGHT_PX;
    scale = Math.min(outW / cw, outH / ch);
  } else {
    outW = LOGO_SQUARE_OUTPUT_PX;
    outH = LOGO_SQUARE_OUTPUT_PX;
    scale = Math.min(outW / cw, outH / ch);
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.clearRect(0, 0, outW, outH);
  const dw = format === 'original' ? outW : Math.max(1, Math.round(cw * scale));
  const dh = format === 'original' ? outH : Math.max(1, Math.round(ch * scale));
  const dx = Math.floor((outW - dw) / 2);
  const dy = Math.floor((outH - dh) / 2);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    dx,
    dy,
    dw,
    dh,
  );

  const tryBlob = (c: HTMLCanvasElement, mime: string, q?: number): Promise<Blob | null> =>
    new Promise((resolve) => {
      c.toBlob((b) => resolve(b), mime, q);
    });

  const pngBlob = await tryBlob(canvas, 'image/png');
  if (pngBlob) {
    return new File([pngBlob], 'logo.png', { type: 'image/png' });
  }
  const webpBlob = await tryBlob(canvas, 'image/webp', 0.92);
  if (webpBlob) {
    return new File([webpBlob], 'logo.webp', { type: 'image/webp' });
  }
  throw new Error('No se pudo exportar la imagen');
}

async function exportCroppedFixedJpegFile(args: {
  imageSrc: string;
  pixelCrop: Area;
  outputWidth: number;
  outputHeight: number;
  maxBytes: number;
  filename: string;
  minQuality?: number;
}): Promise<File> {
  const { imageSrc, pixelCrop, outputWidth, outputHeight, maxBytes, filename, minQuality = 0.15 } = args;
  const image = await loadImage(imageSrc);

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = Math.max(1, Math.round(pixelCrop.width));
  cropCanvas.height = Math.max(1, Math.round(pixelCrop.height));
  const cctx = cropCanvas.getContext('2d');
  if (!cctx) throw new Error('Canvas no disponible');
  cctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    cropCanvas.width,
    cropCanvas.height,
  );

  const target = document.createElement('canvas');
  target.width = outputWidth;
  target.height = outputHeight;
  const tctx = target.getContext('2d');
  if (!tctx) throw new Error('Canvas no disponible');
  tctx.drawImage(cropCanvas, 0, 0, outputWidth, outputHeight);

  const tryBlob = (q: number): Promise<Blob | null> =>
    new Promise((resolve) => {
      target.toBlob((b) => resolve(b), MIME, q);
    });

  let q = 0.92;
  let last: Blob | null = null;
  while (q >= minQuality) {
    const blob = await tryBlob(q);
    if (blob) last = blob;
    if (blob && blob.size <= maxBytes) {
      return new File([blob], filename, { type: MIME });
    }
    q -= 0.04;
  }
  if (!last) throw new Error('No se pudo exportar la imagen');
  return new File([last], filename, { type: MIME });
}

/** Portada: 1200×800 px (JPEG → backend WebP). */
export async function exportCoverWebpFile(imageSrc: string, pixelCrop: Area): Promise<File> {
  return exportCroppedFixedJpegFile({
    imageSrc,
    pixelCrop,
    outputWidth: COVER_OUTPUT_WIDTH_PX,
    outputHeight: COVER_OUTPUT_HEIGHT_PX,
    maxBytes: COVER_MAX_BYTES,
    filename: 'cover.jpg',
    minQuality: 0.08,
  });
}

/** Foto de producto: 800×800 px (JPEG → backend WebP). */
export async function exportProductWebpFile(imageSrc: string, pixelCrop: Area): Promise<File> {
  return exportCroppedFixedJpegFile({
    imageSrc,
    pixelCrop,
    outputWidth: PRODUCT_OUTPUT_PX,
    outputHeight: PRODUCT_OUTPUT_PX,
    maxBytes: PRODUCT_MAX_BYTES,
    filename: 'product.jpg',
    minQuality: 0.08,
  });
}

/** Fondo de plantilla: 1080×1920 px (JPEG → backend WebP). */
export async function exportTemplateBackgroundWebpFile(
  imageSrc: string,
  pixelCrop: Area,
): Promise<File> {
  return exportCroppedFixedJpegFile({
    imageSrc,
    pixelCrop,
    outputWidth: TEMPLATE_BG_OUTPUT_WIDTH_PX,
    outputHeight: TEMPLATE_BG_OUTPUT_HEIGHT_PX,
    maxBytes: TEMPLATE_BG_MAX_BYTES,
    filename: 'background.jpg',
    minQuality: 0.08,
  });
}
