const assetWait = 4000;

function firstScreenImages(main) {
  const viewport = main.getBoundingClientRect();
  return [...main.querySelectorAll("img[src]")].filter(image => {
    // Editorial photos stay hidden until loaded. Reserve their place in the
    // initial batch if their section is visible on the active book page.
    const photo = image.closest(".book-photo[hidden]");
    const box = (photo?.parentElement ?? image).getBoundingClientRect();
    return box.height > 0 && box.bottom > viewport.top && box.top < viewport.bottom;
  }).map(image => {
    if (image.loading === "lazy") image.loading = "eager";
    return image.decode();
  });
}

export async function start(screen, status) {
  const bookReady = import("./book.mjs?v=5.4.4").then(({ prepareBook }) => prepareBook())
    .catch(() => {});
  await import("./app.mjs?v=5.4.4");

  const main = document.getElementById("main");
  if (screen.querySelector(".startup-retry").hidden) {
    status.textContent = "Preparando o livro e as imagens…";
  }
  let timeout;
  await Promise.race([
    Promise.allSettled([bookReady, ...firstScreenImages(main)]),
    new Promise(resolve => { timeout = setTimeout(resolve, assetWait); }),
  ]);
  clearTimeout(timeout);

  const restoreFocus = screen.contains(document.activeElement);
  document.querySelectorAll(".skip[inert], .masthead[inert], #main[inert]")
    .forEach(element => { element.inert = false; });
  main.removeAttribute("aria-busy");
  if (restoreFocus) main.focus({ preventScroll: true });
  screen.inert = true;
  screen.setAttribute("aria-hidden", "true");

  screen.style.pointerEvents = "none";
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await screen.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" })
      .finished.catch(() => {});
  }
  screen.remove();

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}
