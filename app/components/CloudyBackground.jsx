"use client";

import { useEffect, useRef } from "react";

const CFG = {
  pixel: 3,       // size of one "pixel" block
  speed: 1,       // 0.5 = slower, 2 = faster
  sparks: 18,
  tones: 5,       // shading steps per cloud
  dither: .4,     // 0 = hard bands, 1 = dots everywhere
};
// Runs while the page parses, before the rest of <body>, so light mode never flashes dark.
const BOOT = `(function(){var light;try{var s=localStorage.getItem("theme");light=s==="light"||(s!=="dark"&&matchMedia("(prefers-color-scheme: light)").matches)}catch(e){light=matchMedia("(prefers-color-scheme: light)").matches}if(light&&!document.getElementById("theme-light")){var m=document.createElement("meta");m.id="theme-light";document.head.appendChild(m)}})();`;
const THEMES = {
  // clouds: [shade, light] per layer, far to near. Kept low contrast so text stays readable.
  dark: {
    sky: "#121212", spark: "#f5c542",
    clouds: [[[19, 19, 20], [25, 25, 27]], [[16, 16, 17], [31, 31, 34]], [[11, 11, 12], [27, 27, 30]]],
  },
  light: {
    sky: "#cfe6fb", spark: "#f59e0b",
    clouds: [[[211, 232, 252], [226, 240, 253]], [[214, 232, 250], [246, 251, 255]], [[226, 239, 252], [255, 255, 255]]],
  },
};

export default function CloudyBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + .5) / 16);

    const ctx = canvas.getContext("2d");
    let W, H, layers, sparks, C;

    // Light mode is marked by a <meta id="theme-light"> added by BOOT or the toggle.
    function isDark() {
      return !document.getElementById("theme-light");
    }

    const rand = (a, b) => a + Math.random() * (b - a);

    // Build one seamless strip of clouds from overlapping circles, lit from the upper left.
    // "floor" is where the strip turns solid, or where a free-floating cloud is cut flat.
    function makeLayer(tw, h, circles, [shade, light], speed, y, floor, solid) {
      const sdf = new Float32Array(tw * h).fill(99), lit = new Float32Array(tw * h);
      for (const [cx, cy, r] of circles)
        for (let py = Math.max(0, cy - r | 0); py < Math.min(h, cy + r); py++)
          for (let px = Math.floor(cx - r); px < cx + r; px++) {
            const i = py * tw + ((px % tw) + tw) % tw;
            const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) - r;
            if (d < sdf[i]) { sdf[i] = d; lit[i] = .5 - (dy * .85 + dx * .35) / r * .6; }
          }
      const c = document.createElement("canvas");
      c.width = tw; c.height = h;
      const g = c.getContext("2d"), img = g.createImageData(tw, h), top = CFG.tones - 1;
      for (let py = 0; py < h; py++)
        for (let px = 0; px < tw; px++) {
          const i = py * tw + px;
          if (solid ? sdf[i] > 0 && py < floor : sdf[i] > 0 || py > floor) continue;
          const t = BAYER[(py % 4) * 4 + px % 4];
          // Fade to the shade tone below the puffs so the strip ends in one flat color.
          const fade = solid ? Math.min(1, Math.max(0, 1 - (py - floor) / (h - floor) * 1.5)) : 1;
          const v = Math.min(1, Math.max(0, lit[i] * fade)) * top;
          const k = Math.min(top, Math.max(0, Math.floor(v + .5 + (t - .5) * CFG.dither))) / top;
          img.data.set([...shade.map((a, n) => a + (light[n] - a) * k), 255], i * 4);
        }
      g.putImageData(img, 0, 0);
      return { c, speed, y, fill: solid && `rgb(${shade})` };
    }

    // A row of clouds: a tall center puff with smaller ones stepping down each side
    function row(tw, count, size, base) {
      const list = [];
      for (let i = 0; i < count; i++) {
        const x = (i + rand(.3, .7)) * tw / count, r = size * rand(.75, 1.25);
        list.push([x, base - r * .5, r]);
        for (const side of [-1, 1]) {
          const r1 = r * rand(.6, .8), r2 = r * rand(.4, .55);
          list.push([x + side * r * .95, base - r1 * .3, r1], [x + side * r * 1.7, base - r2 * .1, r2]);
        }
      }
      return list;
    }

    function setup() {
      C = isDark() ? THEMES.dark : THEMES.light;
      W = canvas.width = Math.ceil(innerWidth / CFG.pixel);
      H = canvas.height = Math.ceil(innerHeight / CFG.pixel);
      const tw = Math.max(W, 420);
      const [farC, midC, nearC] = C.clouds;
      const far = makeLayer(tw, 50, row(tw, Math.round(tw / 130), 15, 36), farC, 3, H * .5, 40, false);
      const h = Math.max(75, Math.ceil(H * .4));
      const mid = makeLayer(tw, h, row(tw, Math.round(tw / 85), 28, 54), midC, 6, H - h, 54, true);
      const n = Math.max(55, Math.ceil(H * .24));
      const near = makeLayer(tw, n, row(tw, Math.round(tw / 70), 22, 43), nearC, 10, H - n, 43, true);
      layers = [far, mid, near];
      sparks = Array.from({ length: CFG.sparks }, () => ({
        x: rand(0, W), y: rand(0, H * .65), v: rand(1, 4), p: rand(0, 6), big: Math.random() < .25 }));
    }

    function draw(ms) {
      const t = ms / 1000 * CFG.speed;
      ctx.fillStyle = C.sky;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.spark;
      for (const s of sparks) {
        ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * 1.2 + s.p));
        const x = Math.round((s.x + t * s.v) % W), y = Math.round(s.y + Math.sin(t * .5 + s.p) * 3);
        if (s.big) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
        else ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;
      for (const l of layers) {
        const off = Math.floor(t * l.speed) % l.c.width;
        const y = Math.round(l.y + Math.sin(t * .4 + l.speed) * 2);
        for (let x = -off; x < W; x += l.c.width) ctx.drawImage(l.c, x, y);
        if (l.fill) { ctx.fillStyle = l.fill; ctx.fillRect(0, y + l.c.height, W, 4); }
      }
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function loop(ms) { draw(still.matches ? 0 : ms); frame = requestAnimationFrame(loop); }
    let timer;
    const onResize = () => { clearTimeout(timer); timer = setTimeout(setup, 150); };
    addEventListener("resize", onResize);
    // Draw synchronously so the View Transition snapshot captures the new palette.
    const onTheme = () => { setup(); draw(0); };
    addEventListener("themechange", onTheme);
    setup();
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("themechange", onTheme);
      clearTimeout(timer);
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{
          position: "fixed", left: 0, top: 0, width: "100%", height: "100%",
          zIndex: -1, pointerEvents: "none", imageRendering: "pixelated",
        }}
      />
    </>
  );
}
