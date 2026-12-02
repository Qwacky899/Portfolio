const track = document.querySelector('.hero-flow');
const hero = track.querySelector('.hero');
const nameplate = track.querySelector('.hero-name');
const avatar = track.querySelector('.hero-avatar');
const heroFloor = track.querySelector('.hero-floor');
const visual = track.querySelector('.featured-flow');
const plane = visual.querySelector('.featured-flow-plane');
const film = visual.querySelector('video');
const result = visual.querySelector('.featured-flow-result');
const stage = visual.querySelector('.featured-flow-stage');
const credit = visual.querySelector('.featured-flow-credit');
const caseStudy = document.querySelector('#my-fidget-shop');
const caseFrame = caseStudy.querySelector('.watch-frame');
const caseChrome = caseStudy.querySelector('.player-chrome');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

// Source coordinates for the crowned pose in the Studio capture at the shop.
const source = { width: 1536, height: 768, faceX: 768, faceY: 386, figureHeight: 453 };
const cutout = { faceX: 370 / 720, faceY: 273 / 720, figureHeight: 660 / 720 };
const payOff = Number(film.dataset.credit);
const finalFrame = Number(film.dataset.end);

const clamp = n => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a + (b - a) * t;
function ease(a, b, value) {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const pixels = number => `${number.toFixed(3)}px`;

let frameRequest = 0;
let wantedTime = 0;
let shownTime = 0;

function schedule() {
  if (!frameRequest) frameRequest = requestAnimationFrame(draw);
}

function loadFilm() {
  if (film.hasAttribute('src')) return;
  film.preload = 'auto';
  film.src = film.dataset.src;
}

function seekFilm(time) {
  wantedTime = time;
  if (film.readyState < 2 || film.seeking || Math.abs(time - film.currentTime) < .017) return;
  film.currentTime = time;
}

function hideVisual() {
  visual.hidden = true;
  caseStudy.classList.remove('flow-docking');
}

function draw() {
  frameRequest = 0;
  if (!track.classList.contains('enable-flow')) return;
  const scrolled = Math.max(0, -track.getBoundingClientRect().top);
  const pin = track.offsetHeight - hero.offsetHeight;
  const p = scrolled / pin;
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const ratio = source.height / source.width;
  const fullWidth = Math.min(width * .91, height * .74 / ratio, 1460);
  const fullHeight = fullWidth * ratio;
  const full = { x: (width - fullWidth) / 2, y: (height - fullHeight - 64) / 2, w: fullWidth, h: fullHeight };

  const slot = caseFrame.getBoundingClientRect();
  const chrome = caseChrome.getBoundingClientRect();
  const slotWidth = slot.width || caseStudy.clientWidth * (width <= 640 ? 1 : 1.65 / 2.27);
  const slotHeight = slot.height || slotWidth * ratio;
  const slotX = slot.width ? slot.left : caseStudy.getBoundingClientRect().left;
  const slotTop = slot.width ? slot.top : chrome.bottom;
  const dockTop = Math.max(45, Math.min(height * .30, height - slotHeight - 30));
  const dockEnd = Math.max(pin, scrolled + slotTop - dockTop);
  const dock = ease(pin * .88, dockEnd, scrolled);

  const portraitScale = Math.min(height * .53 / source.figureHeight, width * .90 / 475);
  const portraitWidth = Math.min(width * .90, portraitScale * 680);
  const portraitHeight = Math.min(height * .75, portraitScale * 625);
  const faceX = width * .5;
  const faceY = height * .465;
  const portrait = { x: faceX - portraitWidth / 2, y: faceY - portraitHeight * .46, w: portraitWidth, h: portraitHeight };

  const fit = ease(.018, .225, p);
  const fade = ease(.222, .251, p);
  const base = avatar.offsetWidth;
  const naturalFaceX = avatar.offsetLeft - base / 2 + base * cutout.faceX;
  const naturalFaceY = avatar.offsetTop + base * cutout.faceY;
  const matchScale = source.figureHeight * portraitScale / (base * cutout.figureHeight);
  const avatarScale = Math.exp(Math.log(matchScale) * fit);
  const avatarX = (faceX - naturalFaceX) * fit;
  const avatarY = (faceY - naturalFaceY) * fit;
  avatar.style.transform = `translate(-50%, 0) translate(${pixels(avatarX)}, ${pixels(avatarY)}) scale(${avatarScale})`;
  avatar.style.opacity = String(1 - fade);
  nameplate.style.opacity = String(1 - ease(.025, .221, p));
  nameplate.style.transform = `translate(-50%, -50%) scale(${1 - .21 * fit})`;
  heroFloor.style.opacity = String(1 - ease(.015, .155, p));
  heroFloor.inert = p > .155;

  if (p > .065 && p < .85) loadFilm();
  if (p < .209 || scrolled >= dockEnd) {
    hideVisual();
    return;
  }

  const time = finalFrame * clamp((p - .35) / .44);
  const last = time >= finalFrame - .013;
  if (!last) seekFilm(time);
  result.hidden = !last;
  film.hidden = last || film.readyState < 2;
  const visibleTime = last ? finalFrame : film.hidden ? 0 : shownTime;
  const widen = ease(.269, .38, p);
  let x = mix(portrait.x, full.x, widen);
  let y = mix(portrait.y, full.y, widen);
  let w = mix(portrait.w, full.w, widen);
  let h = mix(portrait.h, full.h, widen);
  const cropWidth = mix(portrait.w / portraitScale, source.width, widen);
  let scale = w / cropWidth;
  const availableHeight = Math.min(h, source.height * scale);
  y += (h - availableHeight) / 2;
  h = availableHeight;
  let cropLeft = Math.max(0, Math.min(source.width - cropWidth,
    mix(source.faceX - portrait.w / (2 * portraitScale), 0, widen)));
  let cropTop = Math.max(0, Math.min(source.height - h / scale,
    mix(source.faceY - portrait.h * .46 / portraitScale, 0, widen)));
  if (dock > 0) {
    x = mix(x, slotX, dock);
    y = mix(y, dockTop, dock);
    w = mix(w, slotWidth, dock);
    h = w * ratio;
    scale = w / source.width;
  }
  visual.style.width = pixels(w);
  visual.style.height = pixels(h);
  // Follow the actual in-flow frame for the last few pixels before releasing.
  const settle = ease(.86, 1, dock);
  y = mix(y, slotTop, settle);
  visual.style.transform = `translate3d(${pixels(x)}, ${pixels(y)}, 0)`;
  visual.style.opacity = String(fade);
  plane.style.width = pixels(source.width);
  plane.style.height = pixels(source.height);
  plane.style.transform = `translate(${pixels(-cropLeft * scale)}, ${pixels(-cropTop * scale)}) scale(${scale})`;
  visual.hidden = false;

  const stageText = visibleTime < 3.63 ? 'Take the order for red star slime.' : 'Mix the recipe at the Slime Vat.';
  if (stage.textContent !== stageText) stage.textContent = stageText;
  const order = ease(.65, .9, visibleTime) * (1 - ease(3.48, 3.63, visibleTime));
  const making = ease(3.63, 3.85, visibleTime) * (1 - ease(7.61, 7.80, visibleTime));
  stage.style.opacity = String(Math.max(order, making));
  credit.style.opacity = String(ease(payOff, payOff + .12, visibleTime) * (1 - ease(.55, 1, dock)));
  caseStudy.classList.toggle('flow-docking', dock > 0);
  caseStudy.parentElement.style.setProperty('--case-in', ease(.58, .87, dock) * ease(-12, 29, y - chrome.top));
}

film.addEventListener('loadeddata', () => {
  seekFilm(wantedTime);
  schedule();
});
film.addEventListener('seeked', () => {
  shownTime = film.currentTime;
  schedule();
});

function configureFlow() {
  const enabled = motion.matches && !navigator.connection?.saveData;
  track.classList.toggle('enable-flow', enabled);
  if (enabled) {
    schedule();
    return;
  }
  hideVisual();
  [avatar, nameplate, heroFloor].forEach(el => el.removeAttribute('style'));
  heroFloor.inert = false;
}

motion.addEventListener('change', configureFlow);
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
document.fonts.ready.then(schedule);
configureFlow();

const egg = document.querySelector('[data-egg-sequence]');
const eggVideo = egg.querySelector('video');
const eggSteps = [...egg.querySelectorAll('.egg-steps li')];
function showEggStep() {
  const time = eggVideo.currentTime;
  const current = time < .95 ? 0 : time < 2.79 ? 1 : 2;
  eggSteps.forEach((step, index) => {
    if (index === current) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
}
eggVideo.addEventListener('timeupdate', showEggStep);
