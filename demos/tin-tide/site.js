(() => {
  const { assets, range } = window.TinTide;
  const { render, prepare, ready, ramp, mix } = window.TinTideOpening;
  const mode = new URLSearchParams(location.search).get("view");
  const walk = mode === "walk";
  const poster = mode === "poster";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const track = document.querySelector(".hero-track");
  const stage = document.querySelector(".hero");
  const canvas = document.getElementById("opening");
  const count = document.getElementById("pack-count");
  const feedback = document.getElementById("pack-feedback");
  const slots = document.getElementById("slots");
  const confirm = document.getElementById("confirm-pack");
  const cursor = document.getElementById("walk-cursor");
  const controls = [...document.querySelectorAll("[data-select], [data-add]")];
  const maxSlots = 3;
  const storageKey = "tin-tide:three-pack";
  const pack = [];
  let currentWalkFill = false;
  let updateQueued = false;
  let flyer;

  if (walk) document.documentElement.classList.add("walk");
  if (poster) document.documentElement.classList.add("poster");

  function restorePack() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved) && saved.length === maxSlots && saved.every(kind => Object.hasOwn(range, kind))) {
        pack.push(...saved);
      }
    } catch {
      // Storage can be unavailable for local files and private browsing.
    }
  }

  function updatePack() {
    const remaining = maxSlots - pack.length;
    count.textContent = remaining === 0 ? "Three-pack ready" :
      remaining === 1 ? "1 slot left" : remaining + " slots left";
    controls.forEach(button => { button.disabled = remaining === 0; });
    confirm.disabled = remaining > 0;
    const cells = [];
    for (let i = 0; i < maxSlots; i++) {
      const cell = document.createElement("li");
      cell.className = "slot";
      const kind = pack[i];
      if (kind) {
        cell.classList.add("filled");
        cell.dataset.kind = kind;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.setAttribute("aria-label", "Remove " + range[kind].name + " from slot " + (i + 1));
        const img = new Image();
        img.alt = "";
        img.src = assets[kind].image;
        const cross = document.createElement("b");
        cross.setAttribute("aria-hidden", "true");
        cross.textContent = "×";
        remove.append(img, range[kind].name, cross);
        remove.addEventListener("click", () => {
          pack.splice(i, 1);
          feedback.textContent = "";
          updatePack();
          const next = slots.children[i].querySelector("button");
          (next || document.querySelector('[data-select="' + kind + '"]')).focus({ preventScroll: true });
        });
        cell.append(remove);
      } else {
        const label = document.createElement("span");
        const plus = document.createElement("b");
        plus.setAttribute("aria-hidden", "true");
        plus.textContent = "+";
        label.append(plus, "Slot " + (i + 1));
        cell.append(label);
      }
      cells.push(cell);
    }
    slots.replaceChildren(...cells);
  }

  function showPack() {
    if (pack.length < maxSlots) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(pack));
      feedback.textContent = "Your three-pack is saved on this device.";
    } catch {
      feedback.textContent = "Your three-pack is ready for this visit.";
    }
  }

  function choose(kind) {
    if (pack.length >= maxSlots) return;
    pack.push(kind);
    feedback.textContent = "";
    updatePack();
  }

  function scrollDistance() {
    return Math.max(1, track.offsetTop + track.offsetHeight - stage.offsetHeight);
  }

  function updateOpening() {
    updateQueued = false;
    const progress = poster || reduced.matches ? 1 : Math.min(1, Math.max(0, window.scrollY / scrollDistance()));
    if (stage.getBoundingClientRect().bottom > 0 || poster) render(canvas, progress);
    document.querySelector(".scroll-cue").style.opacity = String(1 - ramp(progress, .20, .9));
  }

  function queueOpening() {
    if (!updateQueued) {
      updateQueued = true;
      requestAnimationFrame(updateOpening);
    }
  }

  function sectionPosition(id, margin) {
    return document.getElementById(id).offsetTop - margin;
  }

  function walkDistance(t) {
    const beats = [
      [0, .48, 7.48, scrollDistance()],
      [scrollDistance(), 7.62, 9.88, sectionPosition("tins", 4)],
      [sectionPosition("tins", 4), 12.58, 14.55, sectionPosition("sourcing", 0)],
      [sectionPosition("sourcing", 0), 16.86, 18.76, sectionPosition("lunch", -71)],
      [sectionPosition("lunch", -71), 21.03, 23.02, sectionPosition("pack", 0)],
      [sectionPosition("pack", 0), 26.80, 28.05, sectionPosition("questions", 30)],
      [sectionPosition("questions", 30), 28.89, 29.93, document.documentElement.scrollHeight - innerHeight]
    ];
    for (const [start, from, to, end] of beats) {
      if (t <= to) return mix(start, end, ramp(t, from, to));
    }
    return beats.at(-1)[3];
  }

  function gesture(t) {
    const filled = t >= 24.72;
    if (currentWalkFill !== filled) {
      currentWalkFill = filled;
      pack.splice(0, pack.length, ...(filled ? ["lemon"] : []));
      updatePack();
    }
    const option = document.querySelector('[data-select="lemon"]');
    const from = option.getBoundingClientRect();
    const to = slots.firstElementChild.getBoundingClientRect();
    const approach = ramp(t, 23.49, 24.60);
    const opacity = ramp(t, 23.42, 23.68) * (1 - ramp(t, 25.44, 25.78));
    const clickScale = 1 - .19 * ramp(t, 24.62, 24.72) * (1 - ramp(t, 24.73, 24.87));
    cursor.style.opacity = String(opacity);
    cursor.style.transform = "translate3d(" + mix(from.right + 158, from.right - 34, approach) + "px," +
      mix(from.bottom + 95, from.top + from.height * .50, approach) + "px,0) scale(" + clickScale + ")";
    option.classList.toggle("is-clicked", t > 24.68 && t < 24.89);
    const rise = ramp(t, 24.70, 25.22);
    const fly = t >= 24.71 && t < 25.19;
    flyer.hidden = !fly;
    const landed = slots.firstElementChild.querySelector("img");
    if (landed) landed.style.opacity = fly ? "0" : "1";
    if (fly) {
      flyer.style.transform = "translate3d(" + mix(from.left + 18, to.left + (to.width - 85) / 2, rise) + "px," +
        (mix(from.top + 19, to.top + 20, rise) - Math.sin(rise * Math.PI) * 50) +
        "px,0) rotate(" + Math.sin(rise * Math.PI) * -16 + "deg)";
    }
  }

  function renderFrame(time) {
    window.scrollTo({ top: walkDistance(time), behavior: "instant" });
    updateOpening();
    gesture(time);
  }

  Promise.all([ready, document.fonts.load("800 48px Market"), document.fonts.load("700 48px Instrument")]).then(async () => {
    window.TinTide.ready();
    prepare();
    for (const img of document.querySelectorAll("[data-tin]")) img.src = assets[img.dataset.tin].image;
    for (const img of document.querySelectorAll("[data-species]")) img.src = assets[img.dataset.species].specimen;
    if (!walk && !poster) restorePack();
    updatePack();
    for (const button of controls) {
      button.addEventListener("click", () => {
        choose(button.dataset.select || button.dataset.add);
        if (button.dataset.add) document.getElementById("pack").scrollIntoView();
      });
    }
    confirm.addEventListener("click", showPack);
    if (walk) {
      flyer = new Image();
      flyer.id = "flying-tin";
      flyer.alt = "";
      flyer.src = assets.lemon.image;
      flyer.hidden = true;
      document.body.append(flyer);
      window.FILM_DURATION = 32;
      window.renderFrame = renderFrame;
    } else {
      window.addEventListener("scroll", queueOpening, { passive: true });
      reduced.addEventListener("change", queueOpening);
    }
    window.addEventListener("resize", queueOpening);
    await Promise.all([...document.images].map(img => img.decode()));
    updateOpening();
    if (walk) renderFrame(0);
    window.READY = true;
  }).catch(error => console.error("Tin Tide could not load its artwork.", error));
})();
