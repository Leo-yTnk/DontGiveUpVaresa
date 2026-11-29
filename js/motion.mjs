// Measure shared elements before rendering, then animate their live destination.
const ease = "cubic-bezier(.22,.72,.18,1)";
export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const shared = "[data-shared]";
const entrance = [
  ".journey-copy", ".journey-overview > section", ".page-heading", ".mission-group",
  ".study-entry", ".chapter-row", ".chapter-heading", ".lesson-panel > :is(#practice, .answer-feedback)",
  ".act-cover", ".act-paper", ".act-paper > :is(h2, .answer-comparison, fieldset, .lesson-consult, .button)",
  ".book-chapter", ".book-scroll",
  ".schedule-next", ".schedule-event", ".progress-overview", ".kitchen-heading",
].join(",");

function visible(node, viewport) {
  const rect = node.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 &&
    rect.bottom > viewport.top && rect.top < viewport.bottom &&
    rect.right > viewport.left && rect.left < viewport.right;
}

function sharedElements(root) {
  const viewport = root.parentElement.getBoundingClientRect();
  return [...root.querySelectorAll(shared)].filter(node => visible(node, viewport));
}

export function captureMotion(root) {
  if (reducedMotion.matches) return new Map();
  return new Map(sharedElements(root).map(node => {
    const { left, top } = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    const scale = style.transform === "none" ? 1 : new DOMMatrixReadOnly(style.transform).a;
    const size = parseFloat(style.fontSize) * scale;
    return [node.dataset.shared, { left, top, size }];
  }));
}

export function playMotion(root, before) {
  if (reducedMotion.matches) return;
  const matched = new Set();
  for (const node of sharedElements(root)) {
    const start = before.get(node.dataset.shared);
    if (!start) continue;
    matched.add(node);
    const end = node.getBoundingClientRect();
    const x = start.left - end.left;
    const y = start.top - end.top;
    const scale = Math.min(1.55, Math.max(.65, start.size / parseFloat(getComputedStyle(node).fontSize)));
    if (Math.abs(x) + Math.abs(y) < 2 && Math.abs(scale - 1) < .02) continue;
    const animation = node.animate?.([
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: "0 0" },
      { transform: "none", transformOrigin: "0 0" },
    ], { duration: 290, easing: ease });
    if (animation) {
      node.classList.add("shared-moving");
      animation.finished.catch(() => {}).finally(() => node.classList.remove("shared-moving"));
    }
  }

  const viewport = root.parentElement.getBoundingClientRect();
  const entering = [];
  for (const node of root.querySelectorAll(entrance)) {
    if ([...matched].some(item => item.contains(node) || node.contains(item))) continue;
    if (entering.some(parent => parent.contains(node)) || !visible(node, viewport)) continue;
    entering.push(node);
    if (entering.length === 5) break;
  }
  entering.forEach((node, index) => node.animate?.([
    { opacity: .45, translate: "0 8px" },
    { opacity: 1, translate: "none" },
  ], { duration: 205, delay: index * 24, easing: ease, fill: "backwards" }));
}
