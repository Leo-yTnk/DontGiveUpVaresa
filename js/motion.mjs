const reducedMotion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
const active = new Set();
const channels = new WeakMap();
const shared = "[data-shared]";
const entrances = [
  ".journey-copy", ".journey-art", ".journey-plan-heading", ".today-card", ".journey-overview > section",
  ".page-heading", ".mission-group", ".study-entry", ".chapter-row", ".chapter-heading",
  ".schedule-next", ".progress-overview > section", ".book-chapter",
  ".domain-section", ".domain-sidebar > *",
  ".book-slide", ".act-cover", ".act-paper", ".exercise-feedback", ".answer-feedback",
  ".kitchen-title", ".kitchen-scene", ".kitchen-menu",
].join(",");

reducedMotion?.addEventListener?.("change", event => {
  if (event.matches) active.forEach(animation => animation.cancel());
});

function timing() {
  const style = getComputedStyle(document.documentElement);
  const duration = name => Number.parseFloat(style.getPropertyValue("--motion-" + name));
  return { duration, easing: style.getPropertyValue("--motion-ease").trim() };
}

function play(node, channel, frames, options) {
  if (!node?.animate || reducedMotion?.matches) return;
  let running = channels.get(node);
  if (!running) {
    running = new Map();
    channels.set(node, running);
  }
  running.get(channel)?.cancel();
  const animation = node.animate(frames, options);
  running.set(channel, animation);
  active.add(animation);
  animation.finished.catch(() => {}).finally(() => {
    active.delete(animation);
    if (running.get(channel) === animation) running.delete(channel);
  });
  return animation;
}

function measureVisible(node, viewport) {
  const rect = node.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.bottom > viewport.top &&
    rect.top < viewport.bottom && rect.right > viewport.left && rect.left < viewport.right ? rect : null;
}

function sharedElements(root, viewport) {
  return [...root.querySelectorAll(shared)].flatMap(node => {
    const rect = measureVisible(node, viewport);
    return rect ? [{ node, rect }] : [];
  });
}

export function captureMotion(root) {
  if (reducedMotion?.matches) return new Map();
  const viewport = root.parentElement.getBoundingClientRect();
  const positions = new Map();
  for (const { node, rect } of sharedElements(root, viewport)) {
    const style = getComputedStyle(node);
    const scale = style.transform === "none" ? 1 : new DOMMatrixReadOnly(style.transform).a;
    const key = node.dataset.shared;
    // Repeated labels are ambiguous unless they identify the element the user activated.
    if ((node.closest("a, button") ?? node).contains(document.activeElement) || !positions.has(key)) {
      positions.set(key, { node, left: rect.left, top: rect.top, size: parseFloat(style.fontSize) * scale });
    }
  }
  return positions;
}

export function cancelMotion(root) {
  for (const animation of active) {
    if (root.contains(animation.effect.target)) animation.cancel();
  }
}

function reveal(node, channel, distance, { duration, easing, delay = 0, opacity = .65 }) {
  return play(node, channel, [
    { opacity, translate: distance },
    { opacity: 1, translate: "none" },
  ], { duration, easing, delay, fill: "backwards" });
}

export function playMotion(root, before = new Map(), { actOpening = false, feedback = false } = {}) {
  if (reducedMotion?.matches) return;
  const viewport = root.parentElement.getBoundingClientRect();
  const { duration, easing } = timing();
  const sharedNodes = new Set();

  for (const { node, rect } of sharedElements(root, viewport)) {
    const start = before.get(node.dataset.shared);
    if (!start) continue;
    sharedNodes.add(node);
    if (start.node === node) continue;
    const x = start.left - rect.left;
    const y = start.top - rect.top;
    const space = (viewport.right - start.left) / rect.width;
    const scale = Math.min(Math.max(1, space), 1.6, Math.max(.65, start.size / parseFloat(getComputedStyle(node).fontSize)));
    if (Math.abs(x) + Math.abs(y) < 2 && Math.abs(scale - 1) < .02) continue;
    const animation = play(node, "shared", [
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, transformOrigin: "0 0" },
      { transform: "none", transformOrigin: "0 0" },
    ], { duration: duration("shared"), easing });
    if (animation) {
      node.classList.add("shared-moving");
      animation.finished.catch(() => {}).finally(() => node.classList.remove("shared-moving"));
    }
  }

  const selector = feedback
    ? ".exercise-feedback, .answer-feedback, .immediate-feedback, .exercise-question, #practice"
    : entrances;
  const entering = [];
  for (const node of root.querySelectorAll(selector)) {
    if ([...sharedNodes].some(item => item.contains(node) || node.contains(item))) continue;
    if (entering.some(parent => parent.contains(node)) || !measureVisible(node, viewport)) continue;
    entering.push(node);
    if (entering.length === 7) break;
  }
  entering.forEach((node, index) => {
    const art = node.matches(".journey-art");
    reveal(node, "entrance", art ? "12px 0" : "0 10px", {
      duration: duration(actOpening || art ? "shared" : "enter"),
      delay: Math.min(index, 4) * duration("stagger"), easing,
    });
  });

  if (actOpening) play(root.querySelector(".act-diamond"), "accent", [
    { scale: .58, opacity: .45 }, { scale: 1.08, opacity: 1, offset: .75 }, { scale: 1 },
  ], { duration: duration("shared"), easing });
}

export function playSlide(content, direction) {
  cancelMotion(content);
  if (reducedMotion?.matches) return;
  const { duration, easing } = timing();
  reveal(content, "page", `${direction * 12}px 0`, { duration: duration("enter"), easing });
}

export function playDisclosure(details) {
  const direction = details.dataset.disclosureMotion;
  const opening = direction === "closing" || !details.open;
  const start = details.getBoundingClientRect().height;
  cancelMotion(details);
  if (reducedMotion?.matches || !details.animate) {
    details.open = opening;
    delete details.dataset.disclosureMotion;
    return;
  }

  details.dataset.disclosureMotion = opening ? "opening" : "closing";
  if (opening) details.open = true;
  let end = details.getBoundingClientRect().height;
  if (!opening) {
    const summary = details.querySelector(":scope > summary");
    const style = getComputedStyle(details);
    end = summary.getBoundingClientRect().height +
      parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) +
      parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
  }
  const { duration, easing } = timing();
  const animation = play(details, "disclosure", [
    { height: start + "px" }, { height: end + "px" },
  ], { duration: duration("expand"), easing });
  animation.finished.catch(() => {}).finally(() => {
    if (channels.get(details)?.has("disclosure") || !details.dataset.disclosureMotion) return;
    details.open = opening;
    delete details.dataset.disclosureMotion;
  });
}

export async function playServing(dish, target, main) {
  if (!dish || !target || reducedMotion?.matches) return;
  const viewport = main.getBoundingClientRect();
  const from = measureVisible(dish, viewport);
  if (!from) return;
  const to = target.getBoundingClientRect();
  const visible = to.top > viewport.top && to.top < viewport.bottom;
  const x = visible ? to.left - from.left - from.width / 2 : 0;
  const y = visible ? to.top - from.top - from.height / 2 : -26;
  const { duration, easing } = timing();
  const animation = play(dish, "serving", [
    { transform: "none", opacity: 1 },
    { transform: `translate(${x * .5}px,${y * .5 - 18}px) scale(.85) rotate(-7deg)`, opacity: 1, offset: .55 },
    { transform: `translate(${x}px,${y}px) scale(.25)`, opacity: 0 },
  ], { duration: duration("shared"), easing, fill: "forwards" });
  await animation?.finished.catch(() => {});
  animation?.cancel();
}
