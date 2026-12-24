import { useState, useCallback, useEffect, useRef } from 'react';
import Cropper from 'react-easy-crop';
import type { Area, MediaSize, Point, Size } from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { useTranslation } from 'react-i18next';
import { getEasyCropPixelsForExport } from '../lib/easy-crop-area';
import { exportLogoWebpFile, type LogoExportFormat } from '../lib/logo-image-export';

type Props = {
  show: boolean;
  imageSrc: string | null;
  onClose: () => void;
  onComplete: (file: File) => void;
};

const FORMAT_OPTIONS: LogoExportFormat[] = ['square', 'horizontal', 'original'];

/** Auto-selección según la proporción natural de la imagen subida. */
export function suggestLogoFormat(ratio: number): LogoExportFormat {
  if (!Number.isFinite(ratio) || ratio <= 0) return 'square';
  if (ratio >= 1.45 && ratio <= 2.6) return 'horizontal';
  if (ratio > 2.6 || ratio < 0.8) return 'original';
  return 'square';
}

/**
 * Flujo alineado con la documentación de react-easy-crop:
 * misma `image` en el Cropper y en el canvas de export; `setMediaSize` / `setCropSize`
 * para geometría; al guardar se recalcula el área en píxeles con crop+zoom del estado
 * (misma fórmula que el Cropper) para evitar desfases con callbacks intermedios.
 *
 * Formatos: Cuadrado (1:1 → 512×512), Horizontal (2:1 → 800×400) y Original
 * (proporción natural, lado mayor hasta 800 px, sin agrandar imágenes chicas).
 */
export default function LogoCropModal({ show, imageSrc, onClose, onComplete }: Props) {
  const { i18n } = useTranslation();
  const isEn = (i18n.language || '').toLowerCase().startsWith('en');
  const L = (es: string, en: string) => (isEn ? en : es);

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [format, setFormat] = useState<LogoExportFormat>('square');
  const [naturalRatio, setNaturalRatio] = useState<number | null>(null);
  const mediaSizeRef = useRef<MediaSize | null>(null);
  const cropSizeRef = useRef<Size | null>(null);

  const onCropChange = useCallback((c: Point) => {
    setCrop(c);
  }, []);

  const onZoomFromCropper = useCallback((z: number) => {
    setZoom(z);
  }, []);

  const onCropComplete = useCallback((_croppedArea: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const syncMediaSize = useCallback((s: MediaSize) => {
    mediaSizeRef.current = {
      width: s.width,
      height: s.height,
      naturalWidth: s.naturalWidth,
      naturalHeight: s.naturalHeight,
    };
    if (s.naturalWidth > 0 && s.naturalHeight > 0) {
      setNaturalRatio((prev) => prev ?? s.naturalWidth / s.naturalHeight);
    }
  }, []);

  const syncCropSize = useCallback((s: Size) => {
    cropSizeRef.current = { width: s.width, height: s.height };
  }, []);

  const resetFraming = useCallback(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    mediaSizeRef.current = null;
    cropSizeRef.current = null;
  }, []);

  useEffect(() => {
    if (!show || !imageSrc) return undefined;
    resetFraming();
    setError(null);
    setNaturalRatio(null);
    setFormat('square');
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const ratio = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
      setNaturalRatio(ratio);
      setFormat(suggestLogoFormat(ratio));
      resetFraming();
    };
    img.src = imageSrc;
    return () => {
      cancelled = true;
    };
  }, [show, imageSrc, resetFraming]);

  const changeFormat = (next: LogoExportFormat) => {
    if (next === format || busy) return;
    setFormat(next);
    resetFraming();
  };

  const aspect =
    format === 'square' ? 1 : format === 'horizontal' ? 2 : naturalRatio && naturalRatio > 0 ? naturalRatio : 1;

  const handleConfirm = async () => {
    if (!imageSrc) return;
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
    const ms = mediaSizeRef.current;
    const cs = cropSizeRef.current;
    const frameAspect =
      cs && cs.height > 0 && cs.width > 0
        ? Math.abs(cs.width / cs.height - 1) < 1e-5
          ? 1
          : cs.width / cs.height
        : aspect;
    let pixelCrop: Area | null =
      ms && cs
        ? getEasyCropPixelsForExport({
            crop,
            zoom,
            rotation: 0,
            aspect: frameAspect,
            mediaSize: ms,
            cropSize: cs,
            restrictPosition: false,
          })
        : croppedAreaPixels;
    if (!pixelCrop) return;
    if (format === 'original' && ms && Math.abs(zoom - 1) < 0.005) {
      // Original con zoom 1: la imagen completa, sin recortar nada.
      pixelCrop = { x: 0, y: 0, width: ms.naturalWidth, height: ms.naturalHeight };
    }
    setBusy(true);
    setError(null);
    try {
      const file = await exportLogoWebpFile(imageSrc, pixelCrop, format);
      onComplete(file);
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : L('Error al procesar la imagen', 'Could not process the image'));
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    if (busy) return;
    setError(null);
    resetFraming();
    onClose();
  };

  if (!show || !imageSrc) return null;

  const formatLabel: Record<LogoExportFormat, string> = {
    square: L('Cuadrado (1:1)', 'Square (1:1)'),
    horizontal: L('Horizontal (2:1)', 'Horizontal (2:1)'),
    original: L('Original', 'Original'),
  };

  const formatHint =
    format === 'square'
      ? L(
          'Se generará una imagen de 512×512 px conservando el fondo transparente si subís un PNG o WebP con transparencia.',
          'A 512×512 px image will be generated, keeping the transparent background if you upload a transparent PNG or WebP.',
        )
      : format === 'horizontal'
        ? L(
            'Se generará una imagen de 800×400 px, ideal para logos apaisados, conservando el fondo transparente.',
            'An 800×400 px image will be generated, ideal for wide logos, keeping the transparent background.',
          )
        : L(
            'Se respeta la proporción original de la imagen, con el lado mayor de hasta 800 px (sin agrandar imágenes chicas). Con zoom 1 se guarda la imagen completa.',
            'The original image ratio is kept, with the longest side up to 800 px (small images are not enlarged). At zoom 1 the full image is saved.',
          );

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logoCropTitle"
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="logoCropTitle">
              {L('Recortar logo', 'Crop logo')}
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label={L('Cerrar', 'Close')}
              onClick={handleClose}
              disabled={busy}
            />
          </div>
          <div className="modal-body">
            <div
              className="btn-group w-100 mb-2"
              role="group"
              aria-label={L('Formato del logo', 'Logo format')}
            >
              {FORMAT_OPTIONS.map((opt) => {
                const active = opt === format;
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline-secondary'}`}
                    aria-pressed={active}
                    disabled={busy || (opt === 'original' && naturalRatio == null)}
                    onClick={() => changeFormat(opt)}
                  >
                    {formatLabel[opt]}
                  </button>
                );
              })}
            </div>
            <p className="text-muted small mb-2">{formatHint}</p>
            <div
              className="position-relative"
              style={{
                width: '100%',
                height: 320,
                backgroundColor: '#262626',
                backgroundImage:
                  'linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%)',
                backgroundSize: '16px 16px',
                backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              <Cropper
                key={`${format}-${aspect.toFixed(4)}`}
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                rotation={0}
                minZoom={0.01}
                maxZoom={3}
                aspect={aspect}
                objectFit="contain"
                restrictPosition={false}
                cropShape="rect"
                showGrid={false}
                zoomWithScroll={false}
                onCropChange={onCropChange}
                onCropComplete={onCropComplete}
                onCropAreaChange={onCropComplete}
                onZoomChange={onZoomFromCropper}
                setMediaSize={syncMediaSize}
                setCropSize={syncCropSize}
              />
            </div>
            <div className="mt-3">
              <label className="form-label small mb-1">Zoom</label>
              <input
                type="range"
                className="form-range"
                min={0.01}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => {
                  setZoom(Number(e.target.value));
                }}
                disabled={busy}
              />
            </div>
            {error && <div className="alert alert-danger py-2 small mt-2 mb-0">{error}</div>}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={handleClose} disabled={busy}>
              {L('Cancelar', 'Cancel')}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleConfirm}
              disabled={busy || !croppedAreaPixels}
            >
              {busy ? L('Procesando…', 'Processing…') : L('Guardar logo', 'Save logo')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
