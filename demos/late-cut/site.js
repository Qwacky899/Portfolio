(() => {
  const films = [
    {id:"blue-hour", title:"Blue Hour Motel", poster:"BLUE HOUR|MOTEL", director:"Mara Vale", day:"fri", time:"19:30", venue:"splice", runtime:96, kind:"Mystery · 2027", access:"English with descriptive captions. Director Q&A after the film.", summary:"A night clerk finds a room key that belongs to a guest who checked out twenty years ago. As a storm closes the highway, she follows the key through the motel’s empty rooms and into a disappearance the town still refuses to talk about."},
    {id:"dead-air", title:"Dead Air at Dawn", poster:"DEAD AIR|AT DAWN", director:"Ivo Mercer", day:"fri", time:"22:15", venue:"signal", runtime:84, kind:"Thriller · 2026", access:"English with descriptive captions.", summary:"A volunteer at a mountain radio station hears a distress call in his own voice. With dawn approaching, he has one hour to work out which version of the warning to believe."},
    {id:"river", title:"The River Keeps Time", poster:"THE RIVER|KEEPS TIME", director:"Nell Dacres", day:"sat", time:"18:45", venue:"lantern", runtime:91, kind:"Documentary · 2027", access:"English with descriptive captions. Filmmaker introduction.", summary:"As the last hand-pulled ferry faces closure, three generations of ferrymen trace a year of floods, farewells and unexpected crossings."},
    {id:"milk-teeth", title:"Milk Teeth", poster:"MILK|TEETH", director:"Sol Arden", day:"sat", time:"21:30", venue:"splice", runtime:78, kind:"Dark comedy · 2027", access:"English. Contains occasional strobe effects.", summary:"An apprentice dental technician starts making replacement teeth that remember everything their previous owners ever said."},
    {id:"atlas", title:"Atlas of Small Storms", poster:"ATLAS OF|SMALL STORMS", director:"Rhea Saye", day:"sun", time:"18:30", venue:"signal", runtime:88, kind:"Animated feature · 2027", access:"English with descriptive captions.", summary:"A junior mapmaker travels from island to island recording storms small enough to fit in a kitchen, until one of them points to a place missing from every map."},
    {id:"orchard", title:"Last Light in the Orchard", poster:"LAST LIGHT|IN THE ORCHARD", director:"Ellis Moor", day:"sun", time:"21:00", venue:"lantern", runtime:103, kind:"Drama · 2026", access:"English with descriptive captions. Closing-night introduction.", summary:"Two siblings return to sell their family orchard. Over the final harvest, an old recording changes what each of them remembers about the summer they left."},
  ];
  const venues = {splice:"The Splice", signal:"Signal House", lantern:"The Lantern Room"};
  const dates = {fri:"Fri 15", sat:"Sat 16", sun:"Sun 17"};
  const grid = document.querySelector("#programme-grid");
  const days = [...document.querySelectorAll("[data-day]")];
  const select = document.querySelector("#venue-filter");
  const result = document.querySelector(".result-count");
  const empty = document.querySelector("#empty");
  const dialog = document.querySelector("#screening");
  const planner = document.querySelector("#planner");
  const planList = document.querySelector("#plan-list");
  const planStatus = document.querySelector(".plan-status");
  const planKey = "late-cut-screenings";
  const singlePrice = 12;
  const passPrice = 48;
  const canvas = document.querySelector("#projector");
  const target = document.querySelector("#poster-target");
  const flight = document.querySelector("#travelling-frame");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const mode = new URLSearchParams(location.search);
  const demo = mode.has("take");
  let activeDay = "all";
  let activeVenue = "all";
  let saved = readPlan();

  function readPlan() {
    try {
      const ids = JSON.parse(localStorage.getItem(planKey));
      return new Set(Array.isArray(ids) ? films.map(({id}) => id).filter((id) => ids.includes(id)) : []);
    } catch {
      return new Set();
    }
  }

  function filtersFromURL() {
    const params = new URLSearchParams(location.search);
    const day = params.get("day");
    const venue = params.get("venue");
    return [Object.hasOwn(dates, day) ? day : "all", Object.hasOwn(venues, venue) ? venue : "all"];
  }

  function updateURL() {
    if (demo || !["http:", "https:"].includes(location.protocol)) return;
    const url = new URL(location.href);
    for (const [key, value] of [["day", activeDay], ["venue", activeVenue]]) {
      if (value === "all") url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, "", url);
  }

  function poster(film) {
    return `<div class="poster ${film.id}" aria-hidden="true">
      <span class="poster-series">Late Cut presents</span>
      <span class="poster-title ${film.id === "milk-teeth" ? "" : "is-small"}">${film.poster.replace("|","<br>")}</span>
      <span class="poster-credit">A film by ${film.director}</span>
    </div>`;
  }

  function filter(day, venue) {
    activeDay = day;
    activeVenue = venue;
    for (const button of days) button.setAttribute("aria-pressed", String(button.dataset.day === activeDay));
    select.value = activeVenue;
    const matching = films.filter((film) => (day === "all" || film.day === day) && (venue === "all" || film.venue === venue));
    grid.innerHTML = matching.map((film) => `
      <article class="film-card">
        ${poster(film)}
        <p class="film-meta"><span>${dates[film.day]} · ${film.time}</span><i aria-hidden="true"></i><span>${film.runtime} min</span></p>
        <h3><button type="button" data-film="${film.id}" aria-label="Screening details for ${film.title}">${film.title}</button></h3>
        <span class="film-venue">${venues[film.venue]}</span>
        <span class="saved-label"${saved.has(film.id) ? "" : " hidden"} data-saved="${film.id}">Saved</span>
      </article>`).join("");
    result.textContent = demo && day === "sat"
      ? "Saturday · 2 screenings"
      : `${matching.length} ${matching.length === 1 ? "screening" : "screenings"}`;
    empty.hidden = matching.length !== 0;
  }

  function openScreening(film) {
    document.querySelector("#screening-content").innerHTML = `
      ${poster(film)}
      <h2 id="screening-title">${film.title}</h2>
      <p class="eyebrow highlight">${film.kind} · Dir. ${film.director}</p>
      <dl class="screen-facts">
        <div><dt>Screening</dt><dd>${dates[film.day]} Oct · ${film.time}</dd></div>
        <div><dt>Venue</dt><dd>${venues[film.venue]}</dd></div>
        <div><dt>Runtime</dt><dd>${film.runtime} min</dd></div>
      </dl>
      <p class="synopsis">${film.summary}</p>
      <p class="access-note"><strong>Screening notes</strong> · ${film.access}</p>
      <div class="screen-actions"><button class="button ink" type="button" data-save="${film.id}" aria-pressed="${saved.has(film.id)}">Save screening</button><button class="plan-link" type="button" data-plan>My screenings <span class="plan-count">${saved.size}</span></button></div>`;
    dialog.showModal();
  }

  function updateSavedLabels() {
    for (const count of document.querySelectorAll(".plan-count")) count.textContent = saved.size;
    for (const label of grid.querySelectorAll("[data-saved]")) label.hidden = !saved.has(label.dataset.saved);
    const button = dialog.querySelector("[data-save]");
    if (button) button.setAttribute("aria-pressed", String(saved.has(button.dataset.save)));
  }

  function renderPlan() {
    const selection = films.filter(({id}) => saved.has(id));
    planList.innerHTML = selection.map((film) => `
      <li><div><strong>${film.title}</strong><p>${dates[film.day]} · ${film.time} · ${venues[film.venue]}</p></div>
      <button class="plan-link" type="button" data-remove="${film.id}" aria-label="Remove ${film.title}">Remove</button></li>`).join("");
    const subtotal = singlePrice * selection.length;
    const difference = subtotal - passPrice;
    const savings = planner.querySelector(".plan-saving");
    planner.querySelector("#plan-empty").hidden = selection.length > 0;
    planner.querySelector(".plan-costs").hidden = selection.length === 0;
    planner.querySelector("#single-total").textContent = `£${subtotal}`;
    planner.querySelector("#pass-total").textContent = `£${passPrice}`;
    savings.hidden = selection.length === 0;
    savings.textContent = difference === 0 ? "Both options cost the same for this plan."
      : difference > 0 ? `The festival pass saves £${difference} on this plan.`
      : `Single tickets save £${-difference} on this plan.`;
  }

  function saveScreening(id, include) {
    if (include) saved.add(id);
    else saved.delete(id);
    try {
      localStorage.setItem(planKey, JSON.stringify([...saved]));
    } catch {
      if (planner.open) planStatus.textContent = "Changes can only be kept while this page stays open.";
    }
    updateSavedLabels();
  }

  document.addEventListener("click", (event) => {
    const day = event.target.closest("[data-day]");
    const film = event.target.closest("[data-film]");
    const save = event.target.closest("[data-save]");
    const remove = event.target.closest("[data-remove]");
    if (day) {
      filter(day.dataset.day, activeVenue);
      updateURL();
    }
    if (film) openScreening(films.find(({id}) => id === film.dataset.film));
    if (save) saveScreening(save.dataset.save, !saved.has(save.dataset.save));
    if (remove) {
      const order = [...planList.querySelectorAll("[data-remove]")].indexOf(remove);
      const title = films.find(({id}) => id === remove.dataset.remove).title;
      planStatus.textContent = `${title} removed.`;
      saveScreening(remove.dataset.remove, false);
      renderPlan();
      const remaining = planList.querySelectorAll("[data-remove]");
      (remaining[Math.min(order, remaining.length - 1)] || planner.querySelector("[data-plan-browse]")).focus();
    }
    if (event.target.closest("[data-plan]")) {
      if (dialog.open) dialog.close();
      planStatus.textContent = "";
      renderPlan();
      planner.showModal();
    }
    if (event.target.closest("[data-plan-browse]")) planner.close();
    if (event.target.id === "reset") {
      filter("all","all");
      updateURL();
      days[0].focus();
    }
    if (event.target === dialog) dialog.close();
    if (event.target === planner) planner.close();
  });
  select.addEventListener("change", () => {
    filter(activeDay, select.value);
    updateURL();
  });
  addEventListener("popstate", () => { if (!demo) filter(...filtersFromURL()); });
  addEventListener("storage", ({key}) => {
    if (key !== planKey && key !== null) return;
    saved = readPlan();
    updateSavedLabels();
    if (planner.open) renderPlan();
  });
  filter(...(demo ? ["all", "all"] : filtersFromURL()));
  updateSavedLabels();

  const clamp = (x) => Math.max(0, Math.min(1, x));
  const mix = (a,b,p) => a+(b-a)*p;
  const ease = (x) => {
    const p=clamp(x);
    return p*p*p*(p*(p*6-15)+10);
  };

  function updateProjector(seconds, force = false) {
    const progress = scrollY / (innerWidth <= 700 ? 440 : 565);
    const accessible = reduce.matches && !demo;
    const travelling = !accessible && progress > .42 && progress < 1.02;
    const release=ease((progress-.42)/.07);
    if (canvas.getBoundingClientRect().bottom > -60 || force) {
      Projector.draw(canvas, accessible ? 0 : Math.min(seconds, 120), accessible ? 0 : progress, accessible ? 0 : release);
    }
    target.style.opacity = !accessible && progress > .10 && progress < 1.02
      ? String(1-ease((progress-.10)/.12)) : "";
    target.parentElement.classList.toggle("is-registering", !accessible && progress > .18 && progress < 1.01);
    flight.style.display = travelling ? "block" : "none";
    if (!travelling) return;
    const from=Projector.gateRect(canvas);
    const to=target.getBoundingClientRect();
    const p=ease((progress-.42)/.60);
    // A small lift off the rails, then four corners register with the printed poster.
    const arc=Math.sin(p*Math.PI)*(-24);
    const width=from.width*Math.pow(to.width/from.width,p);
    const height=from.height*Math.pow(to.height/from.height,p);
    const centerX=mix(from.left+from.width/2,to.left+to.width/2,p);
    const centerY=mix(from.top+from.height/2,to.top+to.height/2,p)+arc;
    const angle=-Math.sin(p*Math.PI)*5.6;
    flight.style.left=`${centerX-width/2}px`;
    flight.style.top=`${centerY-height/2}px`;
    flight.style.width=`${width}px`;
    flight.style.height=`${height}px`;
    flight.style.transform=`rotate(${angle}deg)`;
    flight.style.opacity=String(release);
    flight.style.boxShadow=`0 0 0 ${Math.sin(p*Math.PI)*4}px #bb7658, 0 10px ${Math.sin(p*Math.PI)*23}px #170c1d70`;
  }

  if (!demo) {
    const still = mode.has("still");
    let last = -100;
    let frame = 0;
    const begin = performance.now();
    function tick(now) {
      if (now-last >= 1000/24) {
        last=now;
        updateProjector((now-begin)/1000);
      }
      if (scrollY < 660 && !still && !reduce.matches) frame=requestAnimationFrame(tick);
      else frame=0;
    }
    function refresh() {
      updateProjector(still || reduce.matches ? 0 : (performance.now()-begin)/1000);
      if (!frame && !still && !reduce.matches && scrollY<660) frame=requestAnimationFrame(tick);
    }
    for (const event of ["scroll","resize","pageshow"]) addEventListener(event,refresh,{passive:true});
    reduce.addEventListener("change",refresh);
    Promise.all([Projector.ready,document.fonts.ready]).then(refresh);
    return;
  }

  document.documentElement.classList.add("demo-frame");
  const pointer=document.createElement("div");
  pointer.className="demo-pointer";
  pointer.setAttribute("aria-hidden","true");
  const close=document.createElement("div");
  close.className="demo-end";
  close.setAttribute("aria-hidden","true");
  close.innerHTML='<div class="lockup"><i></i>LATE<span>CUT</span></div><h2>Stay for the<br><em>late show.</em></h2><p>15–17 October 2027 · Bellwick</p><p class="fictional">Fictional independent film festival</p>';
  const cue=document.createElement("div");
  cue.className="demo-cue";
  cue.setAttribute("aria-hidden","true");
  const cueTitle=document.createElement("strong");
  const cueDetail=document.createElement("span");
  cue.append(cueTitle,cueDetail);
  document.body.append(pointer, cue, close);
  const cues=[
    {from:19.02,to:21.51,label:"From Central Station",detail:"All venues within 15 min · Step-free access",type:"dark"},
    {from:23.02,to:25.18,label:"Single ticket or festival pass",detail:"Reserve a seat for each screening",type:"orange"},
    {from:25.55,to:27.66,label:"Before you arrive",detail:"Doors open 30 minutes before each film",type:"light"},
  ];
  const saturday=days.find((button) => button.dataset.day==="sat");
  const section = (id) => document.getElementById(id).offsetTop;
  const move = (from,to,t,start,end) => mix(from,to,ease((t-start)/(end-start)));

  window.FILM_DURATION=30;
  window.renderFrame=(seconds) => {
    const t=Math.max(0,Math.min(window.FILM_DURATION,seconds));
    const day=t>=14.4?"sat":"all";
    if (day!==activeDay) filter(day,"all");
    grid.classList.toggle("demo-filtered",day==="sat");
    const feature=section("opening")-63;
    const programme=section("programme")+20;
    const venue=section("venues")-30;
    const passes=section("passes")-35;
    const arrival=section("arrival")-27;
    const footer=document.documentElement.scrollHeight-innerHeight;
    let y=0;
    if(t>=2.7) y=move(0,223,t,2.7,5.25);
    if(t>=5.42) y=move(223,feature,t,5.42,8.62);
    if(t>=10.45) y=move(feature,programme,t,10.45,12.23);
    if(t>=17.52) y=move(programme,venue,t,17.52,19.04);
    if(t>=21.46) y=move(venue,passes,t,21.46,23.08);
    if(t>=24.96) y=move(passes,arrival,t,24.96,26.02);
    if(t>=26.68) y=move(arrival,footer,t,26.68,27.55);
    scrollTo(0,y);
    const sceneTime=t<5.42?t:5.42;
    updateProjector(sceneTime,t<9);

    const showPointer=t>=12.62 && t<=16.44;
    pointer.style.display=showPointer?"block":"none";
    if(showPointer) {
      const at=saturday.getBoundingClientRect();
      const px=move(at.left+154,at.left+at.width*.59,t,12.77,14.26);
      const py=move(at.top+115,at.top+at.height*.55,t,12.77,14.26);
      const ring=clamp((t-14.4)/.62);
      pointer.style.transform=`translate(${px}px,${py}px)`;
      pointer.style.opacity=String(ease((t-12.62)/.3)*(1-ease((t-16.08)/.36)));
      pointer.style.setProperty("--ripple",String(.3+ring*1.62));
      pointer.style.setProperty("--ring",String(t>=14.4 ? 1-ring : 0));
    }
    const slate=cues.find(({from,to})=>t>=from && t<to);
    cue.hidden=!slate;
    if(slate) {
      cueTitle.textContent=slate.label;
      cueDetail.textContent=slate.detail;
      cue.dataset.type=slate.type;
      cue.style.opacity=String(ease((t-slate.from)/.23)*(1-ease((t-(slate.to-.21))/.21)));
    }
    close.style.opacity=t<=27.82?"0":"1";
    close.style.visibility=t<=27.82?"hidden":"visible";
  };
  Promise.all([Projector.ready,document.fonts.ready,...films.map((film) => {
    const image=new Image();
    image.src=`assets/${film.id}.webp`;
    return image.decode();
  })]).then(() => {
    window.renderFrame(0);
    window.READY=true;
  });
})();
