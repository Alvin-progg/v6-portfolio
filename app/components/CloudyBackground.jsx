"use client";

import { useEffect, useRef } from "react";

const CFG = {
  pixel: 3,       // size of one "pixel" block
  speed: 1,       // 0.5 = slower, 2 = faster
  sparks: 18,
  texture: 1,     // 0 = flat, 2 = heavy texture
};
// Runs while the page parses, before the rest of <body>, so light mode never flashes dark.
const BOOT = `(function(){var light;try{var s=localStorage.getItem("theme");light=s==="light"||(s!=="dark"&&matchMedia("(prefers-color-scheme: light)").matches)}catch(e){light=matchMedia("(prefers-color-scheme: light)").matches}if(light&&!document.getElementById("theme-light")){var m=document.createElement("meta");m.id="theme-light";document.head.appendChild(m)}})();`;
const THEMES = {
  dark: {
    sky: "#121212", cloud: [0, 0, 0], dot: [46, 46, 46],
    speckle: [24, 24, 24], grain: "255,255,255", spark: "#f5c542",
  },
  light: {
    sky: "#cfe6fb", cloud: [255, 255, 255], dot: [163, 201, 236],
    speckle: [230, 241, 252], grain: "30,80,140", spark: "#f59e0b",
  },
};

export default function CloudyBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + .5) / 16);

    const ctx = canvas.getContext("2d");
    let W, H, layers, sparks, grain, C;

    // Light mode is marked by a <meta id="theme-light"> added by BOOT or the toggle.
    function isDark() {
      return !document.getElementById("theme-light");
    }

    const rand = (a, b) => a + Math.random() * (b - a);

    // Static sky texture: film grain plus a dot grid that thickens toward the bottom
    function makeGrain() {
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const g = c.getContext("2d");
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const depth = Math.max(0, (y / H - .35) / .65);
          let a = Math.random() < .12 ? Math.random() * .06 : 0;
          if (x % 4 === 0 && y % 4 === 0) a = .03 + depth * .16;
          if (!a) continue;
          g.fillStyle = `rgba(${C.grain},${Math.min(1, a * CFG.texture)})`;
          g.fillRect(x, y, 1, 1);
        }
      return c;
    }

  // Build one seamless strip of puffy clouds from overlapping circles
    function makeLayer(tw, h, circles, speed, y) {
      const sdf = new Float32Array(tw * h).fill(99);
      for (const [cx, cy, r] of circles) {
        const R = r + 12;
        for (let py = Math.max(0, cy - R | 0); py < Math.min(h, cy + R); py++)
          for (let px = cx - R | 0; px < cx + R; px++) {
            const i = py * tw + ((px % tw) + tw) % tw;
            sdf[i] = Math.min(sdf[i], Math.hypot(px - cx, py - cy) - r);
          }
      }
      const c = document.createElement("canvas");
      c.width = tw; c.height = h;
      const g = c.getContext("2d"), img = g.createImageData(tw, h);
      for (let py = 0; py < h; py++)
        for (let px = 0; px < tw; px++) {
          const s = sdf[py * tw + px], t = BAYER[(py % 4) * 4 + px % 4];
          let col = null;
          if (s <= 0) {
          col = (-s < 22 && t < .55 * (1 + s / 22) * CFG.texture) ? C.dot : C.cloud;
          // faint speckles deep inside the cloud
          if (col === C.cloud && Math.random() < .05 * CFG.texture) col = C.speckle;
        }
          else if (s < 10 && t < .25 * (1 - s / 10)) col = C.dot;
          if (col) img.data.set([...col, 255], (py * tw + px) * 4);
        }
      g.putImageData(img, 0, 0);
      return { c, speed, y };
    }

    // A row of clouds; "solid" fills everything underneath
    function row(tw, h, count, size, base, solid) {
      const list = [];
      for (let i = 0; i < count; i++) {
        const x = (i + rand(.2, .8)) * tw / count, r = rand(size * .7, size * 1.3);
        const y = base + rand(-r * .5, r * .5);
        list.push([x, y, r], [x - r, y + r * .4, r * .65], [x + r, y + r * .35, r * .7]);
        if (solid) for (let yy = y + r; yy < h + r; yy += r) list.push([x, yy, r * 1.6]);
      }
      return list;
    }

    function setup() {
      C = isDark() ? THEMES.dark : THEMES.light;
      W = canvas.width = Math.ceil(innerWidth / CFG.pixel);
      H = canvas.height = Math.ceil(innerHeight / CFG.pixel);
      const tw = Math.max(W, 420);
      const far = makeLayer(tw, 70, row(tw, 70, Math.round(tw / 90), 16, 35, false), 3, H * .63);
      const h = Math.ceil(H * .4);
      const mid = makeLayer(tw, h, row(tw, h, Math.round(tw / 110), 30, h * .4, true), 6, H - h);
      const n = Math.ceil(H * .26);
      const near = makeLayer(tw, n, row(tw, n, Math.round(tw / 140), 26, n * .55, true), 10, H - n);
      layers = [far, mid, near];
    grain = makeGrain();
      sparks = Array.from({ length: CFG.sparks }, () => ({
        x: rand(0, W), y: rand(0, H * .65), v: rand(1, 4), p: rand(0, 6), big: Math.random() < .25 }));
    }

    function draw(ms) {
      const t = ms / 1000 * CFG.speed;
      ctx.fillStyle = C.sky;
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(grain, 0, 0);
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
        ctx.fillStyle = `rgb(${C.cloud})`;
        if (l !== layers[0]) ctx.fillRect(0, y + l.c.height, W, 4);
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
