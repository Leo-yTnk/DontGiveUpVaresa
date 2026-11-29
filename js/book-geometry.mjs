// Preserve the original drawing above and below a plain strip through the paper.
// The drawing includes transparent margins. Fit the artwork with a small
// allowance for its shadows, in the original 1672 × 941 coordinate system.
const artworkBounds = { left: 74, top: 27, right: 1662, bottom: 896 };
export const bookSeam = 470;
export const bookStrip = 4;

export function bookGeometry(width, height) {
  const artworkWidth = artworkBounds.right - artworkBounds.left;
  const artworkHeight = artworkBounds.bottom - artworkBounds.top;
  const scale = Math.min(width / artworkWidth, height / artworkHeight);
  const growth = Math.max(0, height - artworkHeight * scale);
  const x = (width - artworkWidth * scale) / 2 - artworkBounds.left * scale;
  const y = -artworkBounds.top * scale;
  return {
    scale, x, y, growth,
    left: x + 194 * scale,
    top: y + 145 * scale,
    right: x + 1468 * scale,
    bottom: y + 790 * scale + growth,
  };
}
