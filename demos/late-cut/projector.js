(() => {
  const WIDTH = 980;
  const HEIGHT = 850;
  const GATE = { x: 544, y: 471, width: 149, height: 94 };
  const art = new Image();
  art.src = "assets/blue-hour.webp";
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => {
    const p = clamp(x);
    return p * p * (3 - 2 * p);
  };

  function box(ctx, x, y, w, h, radius, color, rim) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = color;
    ctx.fill();
    if (rim) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  function circle(ctx, x, y, r, color, rim, width = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    if (rim) {
      ctx.strokeStyle = rim;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function gradient(ctx, x1, y1, x2, y2, stops) {
    const fill = ctx.createLinearGradient(x1, y1, x2, y2);
    for (const [at, color] of stops) fill.addColorStop(at, color);
    return fill;
  }

  function radial(ctx, x, y, r, stops) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, color] of stops) fill.addColorStop(at, color);
    return fill;
  }

  function screw(ctx, x, y, r = 6) {
    circle(ctx, x, y, r + 1, "#15120f", "#655243");
    circle(ctx, x, y - 1, r - 1, gradient(ctx, x, y-r, x, y+r, [[0, "#9b8470"], [.42, "#53463a"], [1, "#201a14"]]));
    ctx.strokeStyle = "#17130f";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x-r*.48,y+r*.35);
    ctx.lineTo(x+r*.48,y-r*.35);
    ctx.stroke();
  }

  function flyer(ctx, x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    circle(ctx, 8, 10, r, "#110d0c", "#574136", 2);
    const steel = gradient(ctx,-r*.8,-r,r*.8,r,[[0,"#524132"],[.24,"#a38b6e"],[.43,"#4c4036"],[.66,"#78604b"],[.86,"#332820"],[1,"#715745"]]);
    circle(ctx, 0, 0, r, steel, "#b18b65", 2.5);
    circle(ctx, 0, 0, r-7, "#392d27", "#2c211b", 2);
    for (let n=0; n<10; n+=1) {
      circle(ctx, 0, 0, r-9-n*1.25, "transparent", n%2 ? "#5a4134" : "#1e1714", .9);
    }
    const rim = gradient(ctx,-r,-r,r,r,[[0,"#9d8571"],[.27,"#665443"],[.48,"#2a211b"],[.68,"#786557"],[1,"#4b382b"]]);
    ctx.beginPath();
    ctx.arc(0, 0, r-17, 0, Math.PI*2);
    for (let n=0; n<5; n+=1) {
      const a = n * Math.PI * 2 / 5;
      ctx.moveTo(Math.cos(a)*r*.62 + r*.225, Math.sin(a)*r*.62);
      ctx.arc(Math.cos(a)*r*.62,Math.sin(a)*r*.62,r*.225,0,Math.PI*2);
    }
    ctx.fillStyle = rim;
    ctx.fill("evenodd");
    ctx.strokeStyle = "#a08366";
    ctx.globalAlpha = .48;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha = 1;
    circle(ctx,0,0,r*.29,"transparent","#a4876d85",1.2);
    circle(ctx,0,0,r*.18,"#382e26","#ae8d6e",1.3);
    circle(ctx,0,0,r*.11,"#1d1815","#5d4838",1.1);
    for(let n=0;n<4;n+=1){
      const a = n*Math.PI/2;
      screw(ctx,Math.cos(a)*r*.215,Math.sin(a)*r*.215,Math.max(2.8,r*.027));
    }
    ctx.restore();
  }

  const bezier = [
    [[-155, 235], [64, 122], [235, 16], [403, 126]],
    [[403, 126], [530, 212], [491, 391], [569, 444]],
    [[569, 444], [634, 487], [654, 519], [618, 572]],
    [[618, 572], [566, 638], [638, 669], [725, 645]],
    [[725, 645], [841, 603], [962, 705], [1098, 811]],
  ];
  const path = [];
  let length = 0;
  for (const [a,b,c,d] of bezier) {
    for (let step=0;step<=68;step+=1) {
      if (step === 0 && path.length) continue;
      const u = step/68;
      const v = 1-u;
      const x = v**3*a[0] + 3*v*v*u*b[0] + 3*v*u*u*c[0] + u**3*d[0];
      const y = v**3*a[1] + 3*v*v*u*b[1] + 3*v*u*u*c[1] + u**3*d[1];
      const previous = path.at(-1);
      if (previous) length += Math.hypot(x-previous.x,y-previous.y);
      const dx=3*v*v*(b[0]-a[0])+6*v*u*(c[0]-b[0])+3*u*u*(d[0]-c[0]);
      const dy=3*v*v*(b[1]-a[1])+6*v*u*(c[1]-b[1])+3*u*u*(d[1]-c[1]);
      const scalar = Math.hypot(dx,dy);
      path.push({x,y,nx:-dy/scalar,ny:dx/scalar,s:length});
    }
  }

  function at(distance) {
    const s = Math.max(0, Math.min(length, distance));
    let low=0, high=path.length-1;
    while (high-low>1) {
      const mid=(low+high)>>1;
      if (path[mid].s<s) low=mid; else high=mid;
    }
    const a=path[low],b=path[high];
    const p=(s-a.s)/(b.s-a.s);
    return {x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,nx:a.nx+(b.nx-a.nx)*p,ny:a.ny+(b.ny-a.ny)*p};
  }

  function offset(p, width) {
    return [p.x+p.nx*width,p.y+p.ny*width];
  }

  function quad(ctx, a, b, lo, hi, color, outline) {
    ctx.beginPath();
    ctx.moveTo(...offset(a,lo));
    ctx.lineTo(...offset(b,lo));
    ctx.lineTo(...offset(b,hi));
    ctx.lineTo(...offset(a,hi));
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle=outline;
      ctx.lineWidth=1;
      ctx.stroke();
    }
  }

  function film(ctx, t, lock, start, end) {
    const phase = t*76*(1-lock) + 54*lock;
    const front = Math.min(length, 1450 + ease(t/2.85)*420 + lock*200);
    const finish = Math.min(front,end);
    if (finish<start) return;
    const body = gradient(ctx, 94, 54, 755, 675, [[0,"#7b3b27"],[.24,"#f08255"],[.43,"#974127"],[.7,"#ff945e"],[1,"#4d2a23"]]);
    for (let dist=start;dist<finish;dist+=5) {
      const a=at(dist),b=at(Math.min(dist+5.3,finish));
      quad(ctx,a,b,-38,38,body);
      quad(ctx,a,b,-37,-35,"#f8b481ba");
      quad(ctx,a,b,35,37,"#dd7a4fcb");
    }
    for (let dist=Math.floor((start+phase)/53)*53-phase;dist<finish;dist+=53) {
      if (dist+4<start || dist+49>finish) continue;
      const a=at(dist+3),b=at(dist+49);
      const source=["#442023","#542b2b","#513b42","#4d2325","#684034"];
      quad(ctx,a,b,-23,23,source[((Math.floor((dist+phase)/53)%5)+5)%5],"#e98f64aa");
      quad(ctx,at(dist+6),at(dist+44),-9,21,"#20182065");
    }
    for(let dist=Math.floor((start+phase)/13)*13-phase;dist<finish;dist+=13){
      if(dist<start || dist+7.5>finish) continue;
      const a=at(dist),b=at(dist+7.5);
      quad(ctx,a,b,-32,-25,"#1a1413");
      quad(ctx,a,b,25,32,"#1a1413");
    }
  }

  function draw(canvas, seconds = 0, progress = 0, release = 0) {
    const ctx=canvas.getContext("2d");
    const lock=ease((progress-.1)/.29);
    const reveal=ease((progress-.33)/.25);
    ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
    ctx.clearRect(0,0,WIDTH,HEIGHT);
    ctx.fillStyle=radial(ctx,660,398,440,[[0,"#9c4d2240"],[.43,"#69442828"],[1,"#2e201100"]]);
    ctx.fillRect(0,0,WIDTH,HEIGHT);

    ctx.save();
    ctx.globalAlpha=.82;
    ctx.fillStyle=gradient(ctx,560,483,80,235,[[0,"#fc783824"],[.2,"#dc672211"],[1,"#d9742100"]]);
    ctx.beginPath();
    ctx.moveTo(527,472);ctx.lineTo(503,523);ctx.lineTo(-48,487);ctx.lineTo(-38,197);ctx.closePath();ctx.fill();
    ctx.restore();

    box(ctx,461,619,382,43,21,"#100d0c","#35261d");
    box(ctx,468,586,366,57,11,gradient(ctx,468,586,468,643,[[0,"#8a6b50"],[.17,"#3a2d25"],[.64,"#201916"],[1,"#513b2b"]]),"#71533e");
    box(ctx,503,329,295,279,42,gradient(ctx,500,336,823,620,[[0,"#977759"],[.21,"#534033"],[.55,"#28211c"],[.78,"#312620"],[1,"#685145"]]),"#866851");
    box(ctx,515,344,248,251,28,gradient(ctx,515,344,763,605,[[0,"#554436"],[.27,"#34271f"],[.67,"#1f1b18"],[1,"#422f26"]]),"#80654d");
    box(ctx,529,368,213,202,17,"#231c18","#705443");
    for(let n=0;n<9;n+=1) box(ctx,690+n*5,380,2,171,1,n%2?"#342723":"#543a2c");
    for(const [x,y] of [[530,356],[753,356],[530,582],[753,582],[778,369],[778,565],[488,608],[809,608]]) screw(ctx,x,y);

    box(ctx,433,462,113,65,10,gradient(ctx,430,455,430,536,[[0,"#b69978"],[.28,"#695342"],[.46,"#231d19"],[.66,"#3b2e25"],[1,"#8b6244"]]),"#8b6c53");
    for(let i=0;i<7;i+=1) {
      box(ctx,431+i*8,458,3,74,1,i%2?"#30231d":"#a08162");
    }
    ctx.save();
    ctx.translate(432,495);
    ctx.scale(.45,1);
    circle(ctx,0,0,40,"#211914","#ab805a",3);
    circle(ctx,0,0,31,"#4f3525","#5b4431",2);
    circle(ctx,0,0,22,radial(ctx,0,0,22,[[0,"#ffcd79"],[.22,"#f18149"],[.57,"#813c29"],[1,"#231e1b"]]),"#b87849");
    ctx.restore();
    circle(ctx,769,521,7,reveal>.1?"#ff8555":"#682e24","#c3784d",1);
    circle(ctx,769,544,5,"#1c1a16","#8b6b4a");
    ctx.fillStyle="#ba9b79";ctx.font="700 10px monospace";ctx.fillText("L C / 3 5",697,571);

    film(ctx,seconds,lock,0,715);
    const spin = seconds*(1-lock)*.47+.1+lock*.86;
    flyer(ctx,681,255,167,spin);
    flyer(ctx,787,626,92,-spin*1.38);
    film(ctx,seconds,lock,710,1900);

    const {x,y,width,height}=GATE;
    if(lock>.1 && release<1) {
      ctx.globalAlpha=lock*(1-release)*.72;
      ctx.fillStyle=radial(ctx,x+width/2,y+height/2,110,[[0,"#ff9a44"],[.61,"#e3773daa"],[1,"#c6492100"]]);
      ctx.fillRect(x-40,y-63,width+80,height+126);
      ctx.globalAlpha=1;
    }
    box(ctx,x-12,y-13,width+24,height+26,10,gradient(ctx,x,y,x,y+height,[[0,"#a3805a"],[.16,"#5f4b3a"],[.82,"#342420"],[1,"#966146"]]),"#a78060");
    box(ctx,x-3,y-3,width+6,height+6,4,"#171422",lock>.7&&release<.94?"#ffb780":"#71442d");
    if (art.complete && art.naturalWidth) {
      ctx.save();
      ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();
      ctx.globalAlpha=(.4+.6*reveal)*(1-release);
      ctx.drawImage(art,x,y,width,height);
      ctx.globalAlpha=1-release;
      ctx.fillStyle=gradient(ctx,x,y,x+width,y,[[0,"#130f1889"],[.7,"#130f1800"],[1,"#130f1800"]]);
      ctx.fillRect(x,y,width,height);
      ctx.font="800 20px Barlow, Impact";
      ctx.fillStyle="#f4e7cc";
      ctx.fillText("BLUE HOUR",x+10,y+42);
      ctx.fillText("MOTEL",x+10,y+59);
      ctx.restore();
    }
    for(const [sx,sy] of [[x-7,y-8],[x+width+7,y-8],[x-7,y+height+8],[x+width+7,y+height+8]]) screw(ctx,sx,sy,3);
  }

  function gateRect(canvas) {
    const rect=canvas.getBoundingClientRect();
    return {left:rect.left+GATE.x/WIDTH*rect.width,top:rect.top+GATE.y/HEIGHT*rect.height,width:GATE.width/WIDTH*rect.width,height:GATE.height/HEIGHT*rect.height};
  }

  window.Projector = {draw,gateRect,ready:art.decode().catch(() => {})};
})();
