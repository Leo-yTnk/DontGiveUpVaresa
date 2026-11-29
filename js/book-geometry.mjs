// The artwork and the reading area share the original 1672 × 941 plane.
const artworkWidth = 1672;
const artworkHeight = 941;
const stretchTop = 84;
const stretchBottom = 857;

export function bookGeometry(width, height, portrait = false) {
  const scale = Math.min(width / artworkWidth, height / artworkHeight);
  const growth = portrait ? height / scale - artworkHeight : 0;
  const stretch = 1 + growth / (stretchBottom - stretchTop);
  const x = (width - artworkWidth * scale) / 2;
  const y = (height - (artworkHeight + growth) * scale) / 2;
  const paperY = (value) => y + (stretchTop + (value - stretchTop) * stretch) * scale;
  return {
    scale, x, y, growth, stretch,
    left: x + 194 * scale,
    top: paperY(145),
    right: x + 1468 * scale,
    bottom: paperY(790),
  };
}
