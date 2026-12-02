(() => {
  const range = {
    lemon: { name: "Lemon Sardines", lines: ["LEMON", "SARDINES"], note: "LEMON & OLIVE OIL", paper: "#f6df92", ink: "#172b9d", trim: "#d43524", art: "#213aab", mass: "120 g" },
    smoke: { name: "Smoked Mussels", lines: ["SMOKED", "MUSSELS"], note: "GENTLY SMOKED", paper: "#ce3425", ink: "#fff0cc", trim: "#f5ce86", art: "#fee9b8", mass: "110 g" },
    chilli: { name: "Chilli Mackerel", lines: ["CHILLI", "MACKEREL"], note: "IN WARM CHILLI OIL", paper: "#bfd5f8", ink: "#142b9d", trim: "#d03c2c", art: "#243ca5", mass: "120 g" }
  };
  const width = 760;
  const height = 395;
  const blue = "#172b9d";
  const foil = ["#463f35", "#b8a98b", "#fff6df", "#9e9380", "#645d50", "#e5dac1", "#fff9e6", "#736655"];
  function surface(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }
  function round(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }
  function metal(c, x, y, w, h, r, colors = foil) {
    const g = c.createLinearGradient(x + w * .16, y, x + w * .34, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    round(c, x, y, w, h, r);
    c.fillStyle = g;
    c.fill();
  }
  function random(seed) {
    let value = seed;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }
  function flecks(c, w, h, color, seed, count, strength = .34) {
    const rand = random(seed);
    c.save();
    c.fillStyle = color;
    c.globalAlpha = strength;
    for (let n = 0; n < count; n++) {
      c.fillRect(rand() * w, rand() * h, .4 + rand() * 2.6, .4 + rand() * 1.8);
    }
    c.restore();
  }
  function line(c, x, y, toX, toY) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(toX, toY); c.stroke();
  }
  function print(c, value, x, y, size, color, font = "800 48px Market", maxWidth) {
    c.font = font.replace("48px", size + "px");
    c.fillStyle = color;
    if (maxWidth) c.fillText(value, x, y, maxWidth);
    else c.fillText(value, x, y);
  }
  function star(c, x, y, r, fill) {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const radius = i % 2 ? r * .32 : r;
      c.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function mark(c, ink, accent) {
    print(c, "TIN", 0, 0, 53, ink);
    star(c, 79, -17, 8, accent);
    print(c, "TIDE", 91, 0, 53, ink);
  }
  function fish(c, mackerel, color, cut) {
    const body = new Path2D("M 7,57 C 24,42 46,26 91,21 C 138,15 185,29 226,49 Q 253,28 276,24 Q 271,44 253,57 Q 273,67 277,91 Q 251,86 226,65 C 193,88 111,97 75,91 C 45,88 21,77 7,66 L 21,62 Z");
    c.fillStyle = color;
    c.fill(body);
    c.strokeStyle = color;
    c.lineWidth = 2.7;
    c.lineJoin = "round";
    c.stroke(new Path2D(mackerel ? "M 68,26 90,9 110,8 117,21 M 125,22 143,10 148,24 M 154,80 173,96 139,92 M 183,30 192,24 199,35 M 201,38 211,32 215,43" : "M 90,23 111,8 129,9 123,22 M 147,84 157,97 127,92 M 58,72 55,93 72,83"));
    c.save();
    c.clip(body);
    c.strokeStyle = cut;
    c.lineWidth = 1.7;
    c.stroke(new Path2D("M 10,62 Q 41,64 52,51 M 63,35 Q 82,54 65,79 M 77,42 Q 90,58 78,72 M 100,62 Q 168,56 234,57 M 230,55 273,28 M 231,61 271,86 M 224,58 266,48 M 227,63 267,73 M 69,76 Q 111,86 166,79"));
    c.fillStyle = cut;
    c.beginPath(); c.ellipse(39, 49, 7, 6, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = color;
    c.beginPath(); c.ellipse(40, 49, 3.2, 3.7, 0, 0, Math.PI * 2); c.fill();
    const rand = random(mackerel ? 77 : 13);
    for (let i = 0; i < 117; i++) {
      const x = 79 + rand() * 142;
      const y = 24 + rand() * 62;
      c.strokeStyle = cut;
      c.lineWidth = .7 + rand() * 1.15;
      c.globalAlpha = .38 + rand() * .51;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4, y + 2, x + 1 + rand() * 5, y + 5); c.stroke();
    }
    if (mackerel) {
      c.globalAlpha = .95;
      c.lineWidth = 2.5;
      for (let i = 0; i < 10; i++) {
        const x = 84 + i * 13, y = 18 + i * 2.4;
        c.stroke(new Path2D("M " + x + "," + y + " q -5,7 7,12 t 5,8"));
      }
    }
    c.restore();
  }
  function mussel(c, color, cut) {
    const shell = new Path2D("M 12,80 C 37,70 36,29 74,15 C 106,1 161,17 181,39 C 209,68 159,99 121,99 C 91,100 58,98 28,89 Z");
    c.save(); c.translate(18, 2); c.rotate(-.14);
    c.strokeStyle = color; c.lineWidth = 4;
    c.stroke(new Path2D("M 56,39 C 88,1 155,-9 199,18 C 222,31 201,60 171,71"));
    c.fillStyle = color; c.fill(shell);
    c.save(); c.clip(shell);
    c.strokeStyle = cut;
    for (let i = 0; i < 16; i++) {
      c.lineWidth = 1 + i % 3 * .43;
      c.beginPath(); c.moveTo(25 + i * 2.1, 81 + i * .4);
      c.bezierCurveTo(48 + i * 2, 59 - i * 1.5, 78 + i * 3.8, 11 + i * 3.7, 181 - i * .15, 42 + i * 5);
      c.stroke();
    }
    c.restore();
    c.restore();
  }
  function icon(c, kind, ink, cut) {
    if (kind === "smoke") {
      c.translate(15, 0);
      mussel(c, ink, cut);
    } else {
      fish(c, kind === "chilli", ink, cut);
    }
  }
  function specimen(kind) {
    const canvas = surface(316, 135);
    const c = canvas.getContext("2d");
    c.translate(17, 17);
    icon(c, kind, "#f8ecd2", "#172eaa");
    return canvas;
  }
  function label(kind) {
    const tin = range[kind];
    const canvas = surface(width, height);
    const c = canvas.getContext("2d");
    metal(c, 0, 0, width, height, 104);
    metal(c, 3, 3, width - 6, height - 6, 102, ["#fff3d1", "#fef7df", "#8c7e70", "#5d564b", "#fef7df", "#b8aa8c", "#3d3830"]);
    metal(c, 8, 8, width - 16, height - 16, 101);
    metal(c, 15, 15, width - 30, height - 30, 95, ["#6f6556", "#f2ddac", "#f7eed7", "#827660", "#ae9a77", "#f9eed1", "#82735f"]);
    c.save();
    round(c, 22, 22, width - 44, height - 44, 87); c.clip();
    c.fillStyle = tin.paper; c.fillRect(0, 0, width, height);
    c.strokeStyle = tin.trim; c.lineWidth = 5;
    round(c, 35, 35, width - 70, height - 70, 74); c.stroke();
    c.lineWidth = 1.5;
    round(c, 44, 44, width - 88, height - 88, 65); c.stroke();
    c.fillStyle = tin.trim;
    c.globalAlpha = .27;
    for (let x = 64; x <= 694; x += 8) c.fillRect(x, 316, 1, 8);
    c.globalAlpha = 1;
    c.strokeStyle = tin.trim;
    line(c, 199, 114, 696, 114);
    line(c, 198, 288, 696, 288);
    c.save(); c.translate(197, 105); mark(c, tin.ink, tin.trim); c.restore();
    print(c, "TINNED SEAFOOD", 527, 95, 17, tin.ink, "700 48px Instrument");
    print(c, tin.lines[0], 194, 198, 85, tin.ink, "800 48px Market", 320);
    print(c, tin.lines[1], 192, 274, 100, tin.ink, "800 48px Market", 332);
    print(c, tin.note, 200, 310, 17, tin.ink, "700 48px Instrument");
    print(c, tin.mass, 655, 309, 18, tin.ink, "700 48px Instrument");
    c.save(); c.translate(518, 150); c.rotate(-.12); c.scale(.59, .85); icon(c, kind, tin.art, tin.paper); c.restore();
    star(c, 675, 150, 9, tin.trim); star(c, 532, 260, 7, tin.trim);
    c.save(); c.translate(91, 286); c.rotate(-Math.PI / 2);
    print(c, "RING PULL", 0, 0, 13, tin.ink, "700 48px Instrument"); c.restore();
    flecks(c, width, height, "#fffeef", 188, 17000, .16);
    flecks(c, width, height, "#433325", 244, 12000, .12);
    const light = c.createLinearGradient(40, 30, 420, 457);
    light.addColorStop(0, "#fff9eb40"); light.addColorStop(.35, "#fff9de00"); light.addColorStop(.70, "#4c330714"); light.addColorStop(.80, "#ffeaaf26"); light.addColorStop(1, "#2c1f2728");
    c.fillStyle = light; c.fillRect(0, 0, width, height);
    c.restore();
    return canvas;
  }
  function ring(c, lift) {
    c.save();
    c.translate(157, 190 - lift * 12);
    c.rotate(-.09 - lift * .27);
    c.scale(1 - lift * .26, 1 + lift * .10);
    const tab = new Path2D("M -107,0 C -109,-31 -99,-45 -65,-47 C -41,-49 -25,-43 -12,-34 Q -3,-28 6,-23 Q 16,-18 16,0 Q 16,18 6,23 Q -3,28 -12,34 C -25,43 -41,49 -65,47 C -99,45 -109,31 -107,0 Z M -91,0 C -92,-21 -85,-31 -65,-33 C -45,-35 -34,-24 -34,0 C -34,24 -45,35 -65,33 C -85,31 -92,21 -91,0 Z M -19,-19 C -12,-24 -3,-17 1,-10 L 1,10 C -3,17 -12,24 -19,19 Q -25,15 -24,0 Q -25,-15 -19,-19 Z");
    c.shadowColor = "#29200cbb"; c.shadowBlur = 5 + lift * 8;
    c.shadowOffsetX = 3 + lift * 11; c.shadowOffsetY = 5 + lift * 19;
    c.fillStyle = "#756650"; c.fill(tab, "evenodd");
    c.shadowColor = "transparent";
    c.translate(0, -3);
    const g = c.createLinearGradient(-60, -50, -45, 48);
    ["#f7f1df", "#a59880", "#746c60", "#fff7e5", "#d0c7b3", "#9f927a", "#fff3d3"].forEach((color, i, colors) => g.addColorStop(i / (colors.length - 1), color));
    c.fillStyle = g; c.fill(tab, "evenodd");
    c.strokeStyle = "#50493daa"; c.lineWidth = 1.55; c.stroke(tab);
    c.save(); c.clip(tab, "evenodd"); c.translate(-107, -48); flecks(c, 125, 100, "#fff", 899, 1144, .23); c.restore();
    c.beginPath(); c.ellipse(-8, 0, 7.5, 8.5, 0, 0, Math.PI * 2);
    c.fillStyle = g; c.fill(); c.strokeStyle = "#463f34"; c.lineWidth = 1.5; c.stroke();
    c.restore();
  }
  function underside() {
    const canvas = surface(width, height);
    const c = canvas.getContext("2d");
    metal(c, 0, 0, width, height, 104, ["#99988c", "#fffae2", "#b5ad96", "#e1cb93", "#73634f", "#f3e4bc", "#8d8476"]);
    c.save(); round(c, 1, 1, width - 2, height - 2, 103); c.clip();
    const rand = random(6890);
    for (let i = 0; i < 430; i++) {
      const y = rand() * height;
      const x = rand() * width;
      c.strokeStyle = i % 2 ? "#fff7cb38" : "#39343725";
      c.lineWidth = .4 + rand() * 1.3;
      line(c, x, y, Math.min(x + 7 + rand() * 148, width), y + (rand() - .5) * 3.5);
    }
    for (const [o, col] of [[5,"#fff3ce"], [12,"#5f584e"], [18,"#d8c7a7"], [27,"#fff5d6a0"]]) {
      round(c, o, o, width - o * 2, height - o * 2, 104 - o);
      c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
    }
    flecks(c, width, height, "#ffecae", 217, 8500, .20);
    flecks(c, width, height, "#5b472a", 23, 5300, .17);
    c.restore();
    return canvas;
  }
  function fullCan(lid) {
    const canvas = surface(width + 4, height + 40);
    const c = canvas.getContext("2d");
    metal(c, 2, 15, width, height + 23, 108, ["#e1cfaa", "#78674c", "#d1c29d", "#716044", "#95846a", "#483c32", "#d5c7a6"]);
    metal(c, 6, 16, width - 8, height + 17, 101, ["#d2b788", "#ba9f6f", "#786345", "#504135", "#ae9264", "#dbcaa0"]);
    for (let i = 0; i < 3; i++) {
      round(c, 2 + i * 3, 24 + i * 2, width - i * 6, height + 12 - i * 4, 106 - i);
      c.strokeStyle = i % 2 ? "#291d17b5" : "#fff1be99"; c.lineWidth = 2.25; c.stroke();
    }
    c.drawImage(lid, 2, 0);
    return canvas;
  }
  const assets = {};
  function ready() {
    for (const kind of Object.keys(range)) {
      const base = label(kind);
      const top = surface(width, height);
      const c = top.getContext("2d");
      c.drawImage(base, 0, 0);
      ring(c, 0);
      assets[kind] = { base, top, image: fullCan(top).toDataURL(), specimen: specimen(kind).toDataURL() };
    }
    assets.foil = underside();
  }
  window.TinTide = { range, assets, ready, surface, ring, width, height };
})();
