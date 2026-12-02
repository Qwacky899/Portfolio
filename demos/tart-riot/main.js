const story = document.querySelector(".story");
const stage = story.querySelector(".scene");
const opening = story.querySelector(".opening");
const flavour = story.querySelector(".flavour");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const take = new URLSearchParams(location.search).get("take");
const isTake = take === "site" || take === "poster";

function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function ramp(value, start, end) {
  return clamp((value - start) / (end - start));
}

function ease(value, start, end) {
  const t = ramp(value, start, end);
  return t * t * (3 - 2 * t);
}

const floodEdge = Array.from({ length: 56 }, (_, index) => {
  const angle = index * Math.PI / 28;
  const radius = 1 + .074 * Math.sin(angle * 3 + .4) + .039 * Math.cos(angle * 7);
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
});

function floodShape(amount) {
  if (amount === 0) return "circle(0 at var(--fruit-x) var(--fruit-y))";
  if (amount > .95) return "inset(0)";

  const points = floodEdge.map(([x, y]) => {
    const horizontal = (x * 144 * amount).toFixed(2);
    const vertical = (y * 134 * amount).toFixed(2);
    return `calc(var(--fruit-x) + ${horizontal}%) calc(var(--fruit-y) + ${vertical}%)`;
  });
  return `polygon(${points.join(",")})`;
}

// The Take One renderer and the live scroll use this same seekable scene.
function renderScene(progress, departure = 0) {
  const tighten = ease(progress, 0, .23);
  const crack = ease(progress, .19, .225);
  const scatter = ease(progress, .213, .61);
  const pullBack = ease(progress, .31, .78);
  const burst = ease(progress, .205, .49);
  const drain = ease(progress, .47, .77);
  const flood = ease(progress, .265, .72);
  const pack = ease(progress, .47, .61);
  const aperture = ease(progress, .49, .76);
  const settle = ease(progress, .53, .91);
  const styles = {
    "--whole-alpha": 1 - crack,
    "--half-alpha": ease(progress, .172, .189) * (1 - ease(progress, .39, .61)),
    "--core-alpha": ease(progress, .212, .249) * (1 - ease(progress, .33, .48)),
    "--core-scale": .34 + .37 * scatter,
    "--berry-scale": 1 + .11 * tighten - .49 * pullBack,
    "--berry-angle": `${-11 + 18 * tighten}deg`,
    "--split-left-x": `${-47 * scatter}%`,
    "--split-left-y": `${-24 * scatter}%`,
    "--split-left-angle": `${-33 * scatter}deg`,
    "--split-right-x": `${42 * scatter}%`,
    "--split-right-y": `${26 * scatter}%`,
    "--split-right-angle": `${26 * scatter}deg`,
    "--splash-alpha": ease(progress, .207, .37) * (1 - ease(progress, .53, .80)),
    "--splash-angle": `${-23 + 16 * burst + 26 * drain}deg`,
    "--splash-drop": `${26 * drain}%`,
    "--splash-height": 1 - .62 * drain,
    "--splash-scale": .16 + 1.36 * burst - .55 * settle,
    "--flood-path": floodShape(flood),
    "--can-alpha": pack,
    "--can-opening": `${128 * aperture}%`,
    "--can-scale": 1.39 - .39 * settle,
    "--can-drop": `${13 * (1 - settle)}%`,
    "--pack-offset": 1 - ease(departure, .03, .42),
  };

  story.style.setProperty("--progress", progress);
  for (const [property, value] of Object.entries(styles)) {
    stage.style.setProperty(property, value);
  }
}

function distanceToReveal() {
  return opening.offsetHeight - stage.offsetHeight;
}

let lastProgress = -1;
let lastDeparture = -1;
let paint = 0;

function updateFromScroll() {
  const travel = distanceToReveal();
  if (!story.classList.contains("is-motion") || travel <= 0) return;

  const distance = -opening.getBoundingClientRect().top;
  const progress = clamp(distance / travel);
  const departure = clamp((distance - travel) / stage.offsetHeight);
  if (progress === lastProgress && departure === lastDeparture) return;
  lastProgress = progress;
  lastDeparture = departure;
  renderScene(progress, departure);
}

function schedulePaint() {
  if (paint) return;
  paint = requestAnimationFrame(() => {
    paint = 0;
    updateFromScroll();
  });
}

function setMotion(enabled, initial = false) {
  if (enabled === story.classList.contains("is-motion")) return;

  const previousFlavourTop = flavour.getBoundingClientRect().top;
  story.classList.toggle("is-motion", enabled);
  lastProgress = -1;

  if (!enabled) renderScene(0);
  if (initial && location.hash === "#flavour") {
    flavour.scrollIntoView();
  } else if (previousFlavourTop <= 2) {
    window.scrollBy(0, flavour.getBoundingClientRect().top - previousFlavourTop);
  }
  if (enabled) updateFromScroll();
}

const supportsMotion = CSS.supports("clip-path", "polygon(0 0, 100% 0, 100% 100%)")
  && CSS.supports("position", "sticky") && CSS.supports("mix-blend-mode", "difference");

let platesReady = false;

function setUserMotion(initial = false) {
  setMotion(platesReady && supportsMotion && !reduce.matches, initial);
}

// A missing animation plate leaves the cream hero and static product layout in place.
const plates = [".berry-whole", ".splash", ".can"].map((selector) => stage.querySelector(selector));
const preload = Promise.all(plates.map((plate) => plate.decode()));

if (isTake) {
  await preload;
  await document.fonts.ready;
  story.classList.add("is-motion");
  if (take === "poster") document.body.classList.add("is-poster");

  const duration = 12;

  window.FILM_DURATION = duration;
  window.renderFrame = (time) => {
    const travel = distanceToReveal();
    const t = Math.min(duration, Math.max(0, time));
    const scroll = travel * (
      .33 * ease(t, 1.55, 3.85)
      + .31 * ease(t, 2.9, 5.9)
      + .36 * ease(t, 5.1, 7.5)
    );
    const intoFlavour = stage.offsetHeight * ease(t, 7.25, 9.12);
    window.scrollTo(0, take === "poster" ? flavour.offsetTop : scroll + intoFlavour);
    updateFromScroll();
  };

  window.renderFrame(take === "poster" ? duration : 0);
  window.READY = true;
} else {
  window.addEventListener("scroll", schedulePaint, { passive: true });
  window.addEventListener("resize", schedulePaint);
  reduce.addEventListener("change", () => setUserMotion());
  preload.then(() => {
    platesReady = true;
    setUserMotion(true);
  }, () => setMotion(false));
}
