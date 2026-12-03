const stages = [...document.querySelectorAll('.stage')];
const stops = [...document.querySelectorAll('.stop')];
const scaleStory = document.querySelector('.scale-story');
const story = document.querySelector('.story');
const storyContent = document.querySelector('.story-content');
const storyClose = document.querySelector('.story-close');
const scenes = [...document.querySelectorAll('.plate')].map(plate => ({ plate, section: plate.parentElement }));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 850px)');
const film = new URLSearchParams(location.search).get('film');

let activeStage;
let openStory;
let returnFocus;
let scrollQueued = false;

if (film !== null) document.documentElement.dataset.film = film;

function updateMotion() {
  if (reducedMotion.matches) return;
  const viewport = innerHeight;
  for (const { plate, section } of scenes) {
    const { top, bottom, height } = section.getBoundingClientRect();
    if (bottom < 0 || top > viewport) continue;

    const distance = (viewport - height) / 2 - top;
    if (film !== null) {
      plate.style.setProperty('--drift', `${Math.max(-26, Math.min(26, distance * .083)).toFixed(2)}px`);
      continue;
    }

    const progress = Math.max(0, Math.min(1, (viewport - top) / (viewport + height)));
    const push = progress * progress * (3 - 2 * progress);
    const light = .49 + .44 * Math.sin(progress * Math.PI);
    const travel = Math.max(-1, Math.min(1, distance / viewport));
    const drift = travel * (compact.matches ? 54 : 110);

    section.style.setProperty('--camera-push', push.toFixed(3));
    section.style.setProperty('--drift', `${drift.toFixed(2)}px`);
    section.style.setProperty('--pan', `${(drift * .17).toFixed(2)}px`);
    section.style.setProperty('--light-drift', `${(drift * 1.7).toFixed(2)}px`);
    section.style.setProperty('--light-opacity', light.toFixed(3));
  }
}

function updateView() {
  const guideLine = innerHeight * .42;
  const documentBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = documentBottom ? stages.at(-1) : stages.findLast(stage => stage.getBoundingClientRect().top <= guideLine) ?? stages[0];

  if (current !== activeStage) {
    activeStage = current;
    document.body.dataset.active = current.id;
    for (const stop of stops) {
      if (stop.hash === `#${current.id}`) stop.setAttribute('aria-current', 'location');
      else stop.removeAttribute('aria-current');
    }
    const scene = current.querySelector('.hotspot');
    scaleStory.hidden = !scene;
    scaleStory.dataset.story = scene ? current.id : '';
    if (scene) scaleStory.setAttribute('aria-label', scene.getAttribute('aria-label'));
  }

  updateMotion();
}

function queueScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    scrollQueued = false;
    updateView();
  });
}

function showStory(id, trigger) {
  const template = document.querySelector(`#story-${id}`);
  if (!template || (story.open && id === openStory)) return;
  returnFocus = trigger;
  openStory = id;
  story.dataset.habitat = id;
  storyContent.replaceChildren(template.content.cloneNode(true));
  if (!story.open) story.showModal();
  storyClose.focus({ preventScroll: true });
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('button[data-story]');
  if (trigger) showStory(trigger.dataset.story, trigger);
});
storyClose.addEventListener('click', () => story.close());
story.addEventListener('click', event => {
  if (event.target === story) story.close();
});
story.addEventListener('close', () => {
  if (!story.open && returnFocus?.isConnected && film === null) returnFocus.focus({ preventScroll: true });
});

addEventListener('scroll', queueScroll, { passive: true });
addEventListener('resize', queueScroll);
addEventListener('pageshow', updateView);
reducedMotion.addEventListener('change', updateView);
updateView();

if (film !== null) {
  window.soundingsFrame = (y, storyId, cue = false, push = 0, reveal = 1) => {
    if (!storyId && story.open) story.close();
    window.scrollTo({ top: y, behavior: 'instant' });
    updateView();
    scaleStory.toggleAttribute('data-film-cue', cue);
    document.documentElement.style.setProperty('--film-push', push);
    story.style.setProperty('--film-reveal', reveal);
    if (storyId) showStory(storyId);
  };
}
