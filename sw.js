const prefix = "soma-" + self.registration.scope + "-";
const version = prefix + "v5.0.0";
const files = [
  "./",
  "index.html",
  "drills.js",
  "rounds.js",
  "milestones.js",
  "app.js",
  "mental.js",
  "challenges.js",
  "coach.js",
  "library.js",
  "motion.js",
  "budget.js",
  "multiply.js",
  "practice.js",
  "trends.js",
  "advanced.js",
  "study.js",
  "visual.js",
  "voice.js",
  "listen.js",
  "mobile.js",
  "insights.js",
  "growth.js",
  "labs.js",
  "journey.js",
  "personal.js",
  "time.js",
  "style.css",
  "questions.js",
  "training.js",
  "soroban.js",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(prefix) && key !== version)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (event) => {
  if (event.request.method === "GET")
    event.respondWith(
      caches
        .open(version)
        .then(
          async (cache) =>
            (await cache.match(event.request)) || fetch(event.request),
        ),
    );
});
