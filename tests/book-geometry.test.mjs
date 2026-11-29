import test from "node:test";
import assert from "node:assert/strict";
import { bookAspectRatio, bookGeometry } from "../js/book-geometry.mjs";
for (const [w,h] of [[1008,640],[1264,590],[1424,765],[1904,945],[2544,945],[780,400],[560,500]]) {
  test("desktop book fits stage " + w + "x" + h, () => {
    const g=bookGeometry(w,h),eps=1e-7;
    assert.ok(g.scale>0 && g.x>=-eps && g.y>=-eps);
    assert.ok(g.x+1672*g.scale<=w+eps && g.y+941*g.scale<=h+eps);
    assert.ok(Math.abs((g.right-g.left)/(g.bottom-g.top)-1274/645)<eps);
    assert.ok(Math.abs(g.x+1672*g.scale/2-w/2)<eps);
    assert.ok(Math.abs(g.y+941*g.scale/2-h/2)<eps);
  });
}
test("ultrawide cannot increase height-limited scale",()=>assert.equal(bookGeometry(1920,700).scale,bookGeometry(2560,700).scale));

test("mobile chapter artwork preserves the full original proportions", () => {
  for (const width of [304, 374, 576]) {
    const height = width / bookAspectRatio;
    const g = bookGeometry(width, height);
    assert.ok(Math.abs(g.x) < 1e-7 && Math.abs(g.y) < 1e-7);
    assert.ok(Math.abs((g.right - g.left) / g.scale - 1274) < 1e-7);
    assert.ok(Math.abs((g.bottom - g.top) / g.scale - 645) < 1e-7);
  }
});
