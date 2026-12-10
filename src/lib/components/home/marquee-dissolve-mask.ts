/**
 * Seeded pixel-dissolve strips for marquee edge masking (120px zones, 8px cells).
 * Stable across renders; no per-frame JS.
 */

const EDGE_PX = 120;
const CELL = 8;
const MASK_HEIGHT = 64;

function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function edgeRects(side: "left" | "right", seed: number): string {
  const rng = mulberry32(seed);
  const cols = EDGE_PX / CELL;
  const rows = MASK_HEIGHT / CELL;
  const parts: string[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const along = side === "left" ? col / (cols - 1) : (cols - 1 - col) / (cols - 1);
      const threshold = along + (rng() - 0.5) * 0.2;
      const on = rng() < threshold;
      const x = side === "left" ? col * CELL : col * CELL;
      parts.push(`<rect x="${x}" y="${row * CELL}" width="${CELL}" height="${CELL}" fill="${on ? "#fff" : "#000"}"/>`);
    }
  }
  return parts.join("");
}

function toDataUri(svg: string) {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const leftSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${EDGE_PX}" height="${MASK_HEIGHT}" viewBox="0 0 ${EDGE_PX} ${MASK_HEIGHT}" preserveAspectRatio="none">${edgeRects("left", 0xdec6)}</svg>`;
const rightSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${EDGE_PX}" height="${MASK_HEIGHT}" viewBox="0 0 ${EDGE_PX} ${MASK_HEIGHT}" preserveAspectRatio="none">${edgeRects("right", 0x6a1e)}</svg>`;

export const MARQUEE_MASK_LEFT = toDataUri(leftSvg);
export const MARQUEE_MASK_RIGHT = toDataUri(rightSvg);

/** Full-width mask: pixel edges + solid center (stretches with the marquee). */
export const marqueeDissolveMaskStyle = {
  WebkitMaskImage: `linear-gradient(#000, #000), url("${MARQUEE_MASK_LEFT}"), url("${MARQUEE_MASK_RIGHT}")`,
  maskImage: `linear-gradient(#000, #000), url("${MARQUEE_MASK_LEFT}"), url("${MARQUEE_MASK_RIGHT}")`,
  WebkitMaskSize: `100% 100%, ${EDGE_PX}px 100%, ${EDGE_PX}px 100%`,
  maskSize: `100% 100%, ${EDGE_PX}px 100%, ${EDGE_PX}px 100%`,
  WebkitMaskPosition: `center, left center, right center`,
  maskPosition: `center, left center, right center`,
  WebkitMaskRepeat: `no-repeat, repeat-y, repeat-y`,
  maskRepeat: `no-repeat, repeat-y, repeat-y`,
  WebkitMaskComposite: "source-in",
  maskComposite: "intersect",
} as import("react").CSSProperties;