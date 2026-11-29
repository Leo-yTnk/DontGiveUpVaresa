// The original artwork always fits inside its stage at a uniform scale.
const artworkWidth = 1672;
const artworkHeight = 941;
export const bookAspectRatio = artworkWidth / artworkHeight;

export function bookGeometry(width, height) {
  const scale = Math.min(width / artworkWidth, height / artworkHeight);
  const x = (width - artworkWidth * scale) / 2;
  const y = (height - artworkHeight * scale) / 2;
  return {
    scale, x, y,
    left: x + 194 * scale,
    top: y + 145 * scale,
    right: x + 1468 * scale,
    bottom: y + 790 * scale,
  };
}
