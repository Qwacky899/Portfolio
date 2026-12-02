(() => {
  const { assets, surface, ring, width: lidWidth, height: lidHeight } = window.TinTide;
  const plate = new Image();
  plate.src = "assets/lunch-spread.webp";
  const ready = plate.decode();
  const tin = { x: 551, y: 342, w: 700, h: 365 };
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = x => {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  };
  const ramp = (value, a, b) => smooth((value - a) / (b - a));
  let lifted;
  let shades;

  function shade(texture, value) {
    if (value === 0) return texture;
    const canvas = surface(lidWidth, lidHeight);
    const c = canvas.getContext("2d");
    c.drawImage(texture, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = value > 0 ? "#fff7da" : "#231d22";
    c.globalAlpha = Math.abs(value);
    c.fillRect(0, 0, lidWidth, lidHeight);
    return canvas;
  }
  function prepare() {
    lifted = Array.from({ length: 9 }, (_, i) => {
      if (!i) return assets.lemon.top;
      const canvas = surface(lidWidth, lidHeight);
      const c = canvas.getContext("2d");
      c.drawImage(assets.lemon.base, 0, 0);
      ring(c, i / 8);
      return canvas;
    });
    shades = Array.from({ length: 23 }, (_, i) => shade(assets.foil, (i - 8) * .05));
  }
  function point(u, fold) {
    const distance = Math.max(0, fold - u) * tin.w;
    if (distance === 0) return { x: tin.x + tin.w * u, z: 0, angle: 0 };
    const radius = 68 + 10 * Math.sin(fold * Math.PI);
    const angle = Math.min(3.2, distance / radius);
    const trailing = Math.max(0, distance - radius * 3.2);
    const slack = (1 - Math.exp(-trailing / 106)) * 100;
    return {
      x: tin.x + fold * tin.w - Math.sin(angle) * radius + slack,
      z: (1 - Math.cos(angle)) * radius + slack * .16,
      angle
    };
  }
  function drawLid(c, fold, lift) {
    const texture = lifted[Math.round(clamp(lift) * 8)];
    if (fold < .001) {
      c.drawImage(texture, tin.x, tin.y, tin.w, tin.h);
      return;
    }
    const columnCount = 144;
    const strips = [];
    const edgeY = z => tin.y - z * .67;
    for (let i = 0; i < columnCount; i++) {
      const a = point(i / columnCount, fold);
      const b = point((i + 1) / columnCount, fold);
      const angle = (a.angle + b.angle) / 2;
      strips.push({ i, a, b, angle });
    }
    c.save();
    c.translate(tin.x + tin.w * fold + 29 + fold * 20, tin.y + tin.h * .62);
    c.scale(1, 2.8 - fold * .8);
    const shadow = c.createRadialGradient(0, 0, 3, 0, 0, 62 + fold * 25);
    shadow.addColorStop(0, "#1a10299c"); shadow.addColorStop(.47, "#1a10295a"); shadow.addColorStop(1, "#1a102900");
    c.fillStyle = shadow; c.fillRect(-90, -90, 180, 180);
    c.restore();
    strips.sort((p, q) => p.a.z - q.a.z || q.i - p.i);
    for (const { i, a, b, angle } of strips) {
      const stripWidth = lidWidth / columnCount;
      const reversed = b.x < a.x;
      const targetWidth = Math.max(.65, Math.abs(b.x - a.x) + .48);
      const rise = (a.z + b.z) / 2;
      const targetHeight = tin.h * (1 - rise * .00031);
      const stretch = reversed ? -1 : 1;
      const highlight = 1.54 + Math.sin(fold * 5.4) * .41;
      const lighting = -.19 + .19 * Math.sin(angle * 1.9 + .3) +
        .65 * Math.exp(-(((angle - highlight) / .46) ** 2));
      const foilIndex = Math.max(0, Math.min(22, Math.round(lighting / .05) + 8));
      const image = reversed ? shades[foilIndex] : texture;
      c.save();
      c.transform(stretch, (edgeY(b.z) - edgeY(a.z)) / targetWidth, 0, 1,
        a.x, edgeY(a.z) + (tin.h - targetHeight) / 2);
      c.drawImage(image, i * stripWidth, 0, stripWidth + Math.min(.5, lidWidth - (i + 1) * stripWidth), lidHeight, 0, 0, targetWidth, targetHeight);
      if (!reversed && angle > .23) {
        c.fillStyle = "#fff6d6";
        c.globalAlpha = .74 * Math.exp(-(((angle - 1.36) / .37) ** 2));
        c.fillRect(0, 11, targetWidth, targetHeight - 22);
      }
      c.restore();
    }
  }
  function glint(c, p) {
    const t = ramp(p, .10, .14) * (1 - ramp(p, .16, .25));
    if (t <= 0) return;
    c.save();
    c.globalAlpha = t * .83;
    c.translate(622 + p * 96, 491 - p * 180);
    const light = c.createRadialGradient(0, 0, 0, 0, 0, 23);
    light.addColorStop(0, "#fffef9");
    light.addColorStop(.15, "#fff7dda9");
    light.addColorStop(1, "#fff9e800");
    c.fillStyle = light;
    c.fillRect(-25, -25, 50, 50);
    c.rotate(-.38);
    c.scale(2.2, .13);
    c.fillRect(-24, -24, 48, 48);
    c.restore();
  }
  function render(canvas, progress) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const w = bounds.width, h = bounds.height;
    const pixelWidth = Math.round(w * density), pixelHeight = Math.round(h * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth; canvas.height = pixelHeight;
    }
    const c = canvas.getContext("2d", { alpha: false });
    c.setTransform(density, 0, 0, density, 0, 0);
    c.fillStyle = "#1535a8";
    c.fillRect(0, 0, w, h);
    const mobile = w < 701;
    const pullback = ramp(progress, .08, .95);
    const fold = ramp(progress, .18, .92) * .994;
    const lift = ramp(progress, .03, .19);
    const base = mobile ? Math.min(w / 829, h / 910) : Math.max(w / 1536, h / 1024);
    const scale = base * Math.exp(mix(Math.log(mobile ? 2.71 : 2.29), 0, pullback));
    const focusX = mix(646, mobile ? 914 : 905, pullback);
    const focusY = mix(515, mobile ? 502 : 520, pullback);
    const pinX = w * (mobile ? mix(.50, .49, pullback) : mix(.735, .675, pullback));
    const pinY = h * (mobile ? mix(.64, .634, pullback) : .53);
    const x = pinX - focusX * scale, y = pinY - focusY * scale;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.drawImage(plate, 0, 0, 1536, 1024);
    if (y > -20) {
      const blend = c.createLinearGradient(0, -2, 0, 170);
      blend.addColorStop(0, "#1535a8"); blend.addColorStop(1, "#1535a800");
      c.fillStyle = blend;
      c.fillRect(0, -2, 1536, 172);
    }
    if (y + 1024 * scale < h) {
      const blend = c.createLinearGradient(0, 920, 0, 1024);
      blend.addColorStop(0, "#1535a800"); blend.addColorStop(1, "#1535a8");
      c.fillStyle = blend;
      c.fillRect(0, 920, 1536, 104);
    }
    drawLid(c, fold, lift);
    glint(c, progress);
    c.restore();
  }
  window.TinTideOpening = { render, prepare, ready, smooth, ramp, mix };
})();
