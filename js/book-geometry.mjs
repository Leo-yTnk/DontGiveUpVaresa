// Preserve the original drawing above and below a plain strip through the paper.
const artworkWidth = 1672;
const artworkHeight = 941;
export const bookSeam = 470;
export const bookStrip = 4;

export function bookGeometry(width, height) {
  const scale = Math.min(width / artworkWidth, height / artworkHeight);
  const growth = Math.max(0, height - artworkHeight * scale);
  const x = (width - artworkWidth * scale) / 2;
  return {
    scale, x, growth,
    left: x + 194 * scale,
    top: 145 * scale,
    right: x + 1468 * scale,
    bottom: 790 * scale + growth,
  };
}
