// The width a chart really has on screen, so it is drawn at that width (viewBox = pixels) instead of being stretched
// from a fixed drawing, which squashed its text and bars (owner's report of 11 Dec 2026). Follows the container as it
// resizes; until it has been measured, `fallback` is used.
import { useLayoutEffect, useRef, useState } from 'react';

export function useWidth<T extends HTMLElement = HTMLDivElement>(fallback = 600) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const cs = getComputedStyle(el);
      const w = Math.floor(el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0));
      if (w > 0) setWidth((old) => (Math.abs(old - w) >= 1 ? w : old));
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, Math.max(160, width)] as const;
}
