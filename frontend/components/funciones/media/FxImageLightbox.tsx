import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { nextGenImageSources } from './FxMediaSlot';

export type FxLightboxMedia = { src: string; alt: string };

type Props = {
  media: FxLightboxMedia | null;
  onClose: () => void;
  /** aria-label del diálogo (localizado). */
  dialogLabel: string;
  /** aria-label del botón × (localizado). */
  closeLabel: string;
};

/**
 * Visor minimalista para ampliar imágenes: overlay oscuro con blur,
 * cierre con clic fuera, botón × o Escape, y bloqueo de scroll del body.
 */
export default function FxImageLightbox({ media, onClose, dialogLabel, closeLabel }: Props) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const open = Boolean(media);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab') {
        // El único control del visor es el botón de cerrar: mantener el foco ahí.
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!media || typeof document === 'undefined') return null;

  const sources = nextGenImageSources(media.src);

  return createPortal(
    <div
      className="fx-img-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        className="fx-img-lightbox-close"
        aria-label={closeLabel}
        onClick={onClose}
      >
        <span aria-hidden="true">×</span>
      </button>
      <figure className="fx-img-lightbox-figure" onClick={(e) => e.stopPropagation()}>
        <picture>
          {sources.avif ? <source srcSet={sources.avif} type="image/avif" /> : null}
          {sources.webp ? <source srcSet={sources.webp} type="image/webp" /> : null}
          {/* eslint-disable-next-line @next/next/no-img-element -- rutas locales de marketing */}
          <img className="fx-img-lightbox-img" src={sources.avif || sources.webp || sources.fallback} alt={media.alt} />
        </picture>
        <figcaption className="fx-img-lightbox-caption">{media.alt}</figcaption>
      </figure>
    </div>,
    document.body,
  );
}
