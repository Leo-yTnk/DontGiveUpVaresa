import test from "node:test";
import assert from "node:assert/strict";
import { bookGeometry } from "../js/book-geometry.mjs";

for (const [width, height] of [[304, 450], [374, 730], [768, 900], [1008, 640], [1424, 765], [2560, 945]]) {
  test("book fits its stage at " + width + "×" + height, () => {
    const { scale, x, growth, left, top, right, bottom } = bookGeometry(width, height);
    const epsilon = 1e-7;
    assert.ok(scale > 0 && x >= -epsilon && growth >= 0);
    assert.ok(x + 1672 * scale <= width + epsilon);
    assert.ok(Math.abs(941 * scale + growth - height) < epsilon);
    assert.ok(left >= 0 && right <= width && top >= 0 && bottom <= height);
    assert.ok(Math.abs((right - left) / scale - 1274) < epsilon);
    assert.ok(Math.abs((bottom - top - growth) / scale - 645) < epsilon);
  });
}
test("ultrawide cannot increase height-limited scale", () =>
  assert.equal(bookGeometry(1920, 700).scale, bookGeometry(2560, 700).scale));
