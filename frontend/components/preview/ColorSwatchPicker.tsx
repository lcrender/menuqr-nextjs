import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

type Props = {
  id?: string | undefined;
  value: string;
  onChange: (hex: string) => void;
  label: string;
  className?: string | undefined;
  style?: CSSProperties | undefined;
};

function validHex(value: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#007bff';
}

function centerInside(rect: DOMRect, box: DOMRect): boolean {
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
}

function clipsOverflow(value: string): boolean {
  return value === 'auto' || value === 'scroll' || value === 'hidden' || value === 'clip';
}

/** Solo el primer ancestro que recorta. Ahí es donde la paleta nativa se cierra. */
function clippedByScrollParent(anchor: HTMLElement, rect: DOMRect): boolean {
  let parent = anchor.parentElement;
  while (parent) {
    const style = getComputedStyle(parent);
    if (clipsOverflow(style.overflowY) || clipsOverflow(style.overflowX)) {
      return !centerInside(rect, parent.getBoundingClientRect());
    }
    parent = parent.parentElement;
  }
  return false;
}

/**
 * El cuadrado visible reserva el lugar. El input real está en document.body,
 * alineado encima, para que Chrome y Safari no cierren la paleta.
 */
export default function ColorSwatchPicker({ id, value, onChange, label, className, style }: Props) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hexRef = useRef(value);
  const [mounted, setMounted] = useState(false);
  const hex = validHex(value);
  hexRef.current = hex;

  useEffect(() => setMounted(true), []);

  useLayoutEffect(() => {
    if (!mounted) return;
    const anchor = anchorRef.current;
    const input = inputRef.current;
    if (!anchor || !input) return;
    if (document.activeElement === input) return;

    const rect = anchor.getBoundingClientRect();
    const hidden = rect.width < 1 || rect.height < 1 || clippedByScrollParent(anchor, rect);
    if (hidden) {
      input.style.visibility = 'hidden';
      input.style.pointerEvents = 'none';
      return;
    }
    input.style.visibility = 'visible';
    input.style.pointerEvents = 'auto';
    input.style.left = `${rect.left}px`;
    input.style.top = `${rect.top}px`;
    input.style.width = `${rect.width}px`;
    input.style.height = `${rect.height}px`;
    if (input.value.toLowerCase() !== hexRef.current.toLowerCase()) input.value = hexRef.current;
  });

  useEffect(() => {
    if (!mounted) return;
    const onMove = () => {
      const anchor = anchorRef.current;
      const input = inputRef.current;
      if (!anchor || !input || document.activeElement === input) return;
      const rect = anchor.getBoundingClientRect();
      const hidden = rect.width < 1 || rect.height < 1 || clippedByScrollParent(anchor, rect);
      if (hidden) {
        input.style.visibility = 'hidden';
        input.style.pointerEvents = 'none';
        return;
      }
      input.style.visibility = 'visible';
      input.style.pointerEvents = 'auto';
      input.style.left = `${rect.left}px`;
      input.style.top = `${rect.top}px`;
      input.style.width = `${rect.width}px`;
      input.style.height = `${rect.height}px`;
    };
    window.addEventListener('scroll', onMove, true);
    window.addEventListener('resize', onMove);
    return () => {
      window.removeEventListener('scroll', onMove, true);
      window.removeEventListener('resize', onMove);
    };
  }, [mounted]);

  return (
    <>
      <span
        ref={anchorRef}
        className={className}
        style={{ backgroundColor: hex, ...style, display: 'inline-block', boxSizing: 'border-box', pointerEvents: 'none' }}
        aria-hidden="true"
      />
      {mounted
        ? createPortal(
            <input
              ref={inputRef}
              id={id}
              type="color"
              defaultValue={hex}
              aria-label={label}
              className={className}
              onInput={(event) => onChange(event.currentTarget.value)}
              style={{
                ...style,
                position: 'fixed',
                zIndex: 60,
                margin: 0,
                boxSizing: 'border-box',
              }}
            />,
            document.body,
          )
        : null}
    </>
  );
}
