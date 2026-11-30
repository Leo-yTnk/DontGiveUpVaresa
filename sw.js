const prefix = "varesa:" + self.registration.scope + ":",
  cacheName = prefix + "5.4.4";
const files = [
  "./",
  "./index.html",
  "./assets/css/tokens.css?v=5.4.3",
  "./assets/css/components.css?v=5.4.2",
  "./style.css?v=5.4.2",
  "./assets/css/event.css?v=5.4.3",
  "./manifest.webmanifest",
  "./js/startup.mjs",
  "./js/app.mjs?v=5.4.4",
  "./js/motion.mjs?v=5.4.2",
  "./js/journal-view.mjs?v=5.4.2",
  "./js/recovery.mjs?v=5.3.0",
  "./js/learning.mjs?v=5.2.3",
  "./js/mastery.mjs?v=5.2.3",
  "./js/notebook.mjs?v=5.2.3",
  "./data/aprendizagem-2026.mjs",
  "./data/cadernos-2026.mjs?v=5.2.3",
  "./data/ingles-2026.mjs?v=5.2.3",
  "./data/exercicios-cadernos-2026.mjs?v=5.2.3",
  "./data/trilha-2026.mjs",
  "./data/pratica-2026.mjs?v=3.0.0",
  "./data/materiais-2026.mjs",
  "./data/recuperacao-2026.mjs?v=5.2.2",
  "./data/resumos-2026.mjs",
  "./data/recursos-editoriais.mjs?v=5.2.4",
  "./js/ui.mjs?v=5.2.2",
  "./js/book.mjs?v=5.4.4",
  "./data/visuais-caderno.mjs?v=5.3.1",
  "./js/book-geometry.mjs?v=5.2.4",
  "./js/campaign.mjs?v=5.3.2",
  "./js/mission-practice.mjs?v=5.3.0",
  "./data/banco-5-3.mjs?v=5.3.0",
  "./js/campaign-view.mjs?v=5.4.2",
  "./js/materials.mjs?v=5.2.3",
  "./assets/genshin/manifest.json",
  "./assets/genshin/escoffier.png",
  "./assets/genshin/varesa-weapon.webp",
  "./assets/genshin/foods/mushroom-pizza.png",
  "./assets/genshin/foods/cream-of-mushroom-soup.png",
  "./assets/genshin/foods/fruit-tandem-turnovers.png",
  "./assets/genshin/foods/butter-chicken.png",
  "./assets/genshin/foods/fruits-aplenty.png",
  "./assets/genshin/foods/rose-custard.png",
  "./assets/genshin/varesa-balcao.webp",
  "./assets/genshin/vajrada-lasca.png",
  "./assets/genshin/vajrada-fragmento.png",
  "./assets/genshin/vajrada-pedaco.png",
  "./assets/genshin/vajrada-gema.png",
  "./assets/genshin/florgema-celeste.png",
  "./assets/genshin/presa-juvenil.png",
  "./assets/genshin/presa-veterana.png",
  "./assets/genshin/presa-tirana.png",
  "./assets/genshin/nucleo-estatua-apagado.png",
  "./assets/genshin/mora.png",
  "./data/atos.mjs",
  "./data/desafios.mjs",
  "./assets/css/book.css?v=5.4.2",
  "./js/book-art.mjs?v=4.4.2",
  "./assets/book-textures/grain.webp",
  "./assets/book-textures/fiber.webp",
  "./js/core.mjs",
  "./js/store.mjs",
  "./js/validate.mjs",
  "./assets/book-icon.svg",
  "./assets/icons/font-awesome.svg",
  "./assets/icons/bootstrap.svg?v=5.2.2",
  "./assets/fonts/dm-serif-display.woff2",
  "./assets/fonts/inter-variable.woff2",
  "./assets/varesa.webp",
  "./assets/collective-of-plenty.webp",
  "./data/demo.json",
  "./data/modelo.json",
  "./data/questoes.json",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(files.map((file) => new Request(file, { cache: "reload" }))),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
const editorialPhotoPaths = new Set([
  "/wikipedia/commons/thumb/0/00/2309_The_Respiratory_Zone.jpg/330px-2309_The_Respiratory_Zone.jpg",
  "/wikipedia/commons/thumb/a/a4/Eye_model.png/330px-Eye_model.png",
  "/wikipedia/commons/thumb/7/75/A_ramp_for_disabled_people_in_a_wheelchair.jpg/330px-A_ramp_for_disabled_people_in_a_wheelchair.jpg",
  "/wikipedia/commons/thumb/8/82/SEM_blood_cells.jpg/250px-SEM_blood_cells.jpg",
  "/wikipedia/commons/thumb/d/d2/Diagram_of_the_Human_Heart.jpg/330px-Diagram_of_the_Human_Heart.jpg",
  "/wikipedia/commons/thumb/3/3f/Cumulus_clouds_as_seen_from_an_airplane.JPG/330px-Cumulus_clouds_as_seen_from_an_airplane.JPG",
]);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === "GET" && event.request.destination === "image" &&
      url.origin === "https://thumb.wikimedia.org" && editorialPhotoPaths.has(url.pathname)) {
    event.respondWith(caches.open(cacheName).then(async cache => {
      const saved = await cache.match(event.request);
      if (saved) return saved;
      const response = await fetch(event.request);
      if (response.ok || response.type === "opaque") await cache.put(event.request, response.clone()).catch(() => {});
      return response;
    }));
    return;
  }
  if (
    event.request.method !== "GET" ||
    !event.request.url.startsWith(self.registration.scope)
  )
    return;
  event.respondWith(caches.open(cacheName).then(async (cache) => {
    if (event.request.mode === "navigate") {
      try { return await fetch(event.request); }
      catch { return (await cache.match("./index.html")) || Response.error(); }
    }
    const cached = await cache.match(event.request);
    if (cached) return cached;
    const response = await fetch(event.request);
    // The book remains readable offline before textures have been loaded.
    if (response.ok && new URL(event.request.url).pathname.includes("/assets/book-textures/")) {
      await cache.put(event.request, response.clone()).catch(() => {});
    }
    return response;
  }));
});

