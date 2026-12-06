import { useEffect, useState } from 'react';
import { useMuseumStore } from '../../stores/useMuseumStore';

export function LightRingCursor() {
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [nearInteractive, setNearInteractive] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('button, a, input, textarea, [data-museum-interactive="true"]')
      );
      setNearInteractive(interactive);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[60] rounded-full transition-[width,height,border-color,box-shadow] duration-200 ease-out"
      style={{
        width: nearInteractive ? 34 : 18,
        height: nearInteractive ? 34 : 18,
        transform: `translate3d(${pos.x - (nearInteractive ? 17 : 9)}px, ${pos.y - (nearInteractive ? 17 : 9)}px, 0)`,
        border: nearInteractive
          ? '1px solid rgba(179, 154, 112, 0.85)'
          : '1px solid rgba(231, 224, 212, 0.35)',
        boxShadow: nearInteractive
          ? '0 0 18px rgba(179, 154, 112, 0.25)'
          : '0 0 8px rgba(231, 224, 212, 0.08)',
      }}
    />
  );
}
