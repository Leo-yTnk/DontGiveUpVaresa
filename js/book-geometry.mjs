// Single coordinate system for the desktop drawing and paper.
export function bookGeometry(width, height) {
  const scale = Math.min(width / 1672, height / 941);
  const x = (width - 1672 * scale) / 2;
  const y = (height - 941 * scale) / 2;
  return {
    scale, x, y,
    left: x + 194 * scale,
    top: y + 145 * scale,
    right: x + 1468 * scale,
    bottom: y + 790 * scale,
  };
}
