function pauseOtherVideos(except) {
  document.querySelectorAll('video').forEach(video => {
    if (video !== except) video.pause();
  });
}

for (const player of document.querySelectorAll('[data-player]')) {
  const tabs = [...player.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const video = player.querySelector('.inline-video');
  const playLink = player.querySelector('[data-inline-play]');
  video.setAttribute('aria-hidden', 'true');
  video.tabIndex = -1;

  function play() {
    pauseOtherVideos(video);
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.controls = true;
    video.play().then(() => { playLink.hidden = true; }).catch(() => {});
  }

  function select(index) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
    if (index === 0) play();
    else video.pause();
  }

  playLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    play();
  });
  video.addEventListener('play', () => {
    pauseOtherVideos(video);
    video.removeAttribute('aria-hidden');
    video.removeAttribute('tabindex');
    playLink.hidden = true;
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
}

const dialog = document.querySelector('.media-dialog');
if (dialog && typeof dialog.showModal === 'function') {
  const heading = dialog.querySelector('#dialog-title');
  const video = dialog.querySelector('.dialog-video');
  const image = dialog.querySelector('.dialog-image');
  const file = dialog.querySelector('.dialog-file');
  let opener;

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-video], a[data-image]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    heading.textContent = link.dataset.title;
    file.href = link.href;
    pauseOtherVideos();
    if (link.hasAttribute('data-video')) {
      video.hidden = false;
      video.poster = link.dataset.poster;
      video.src = link.href;
      dialog.showModal();
      video.play().catch(() => {});
    } else {
      image.hidden = false;
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      dialog.showModal();
    }
  });

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    if (video.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
    }
    image.removeAttribute('src');
    video.hidden = true;
    image.hidden = true;
    file.removeAttribute('href');
    opener?.focus({ preventScroll: true });
    opener = undefined;
  });
}
