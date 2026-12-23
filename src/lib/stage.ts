/**
 * Maps scroll position to the 3D scene. Any element with `data-shape` is a stop:
 * `data-x` slides the object sideways (fraction of screen width), `data-dim` fades it.
 */
export type Stop = { shape: number; x: number; dim: number; start: number; end: number; mid: number };

let stops: Stop[] = [];

export function measureStops() {
  const vh = window.innerHeight;
  stops = Array.from(document.querySelectorAll<HTMLElement>("[data-shape]"), (el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const height = el.offsetHeight;
    // The viewport centre range during which this shape is held still.
    const pad = Math.min(height / 2, vh * 0.34);
    return {
      shape: Number(el.dataset.shape),
      x: Number(el.dataset.x ?? 0),
      dim: Number(el.dataset.dim ?? 1),
      start: top + pad,
      end: top + height - pad,
      mid: top + height / 2,
    };
  });
}

export function readStage(): { stops: Stop[]; index: number; mix: number } {
  const centre = window.scrollY + window.innerHeight / 2;
  let index = 0;
  while (index < stops.length - 1 && centre >= stops[index + 1].start) index++;
  const from = stops[index];
  const to = stops[index + 1];
  const mix = from && to ? Math.min(1, Math.max(0, (centre - from.end) / (to.start - from.end || 1))) : 0;
  return { stops, index, mix };
}
