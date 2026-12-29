"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type DockItem = {
  label: string;
  href: string;
  icon: ReactNode;
};

const items: DockItem[] = [
  {
    label: "home",
    href: "#",
    icon: (
      <path d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-5V17H4a1 1 0 0 1-1-1V9.5Z" />
    ),
  },
  {
    label: "code",
    href: "#",
    icon: <path d="M7 6 2 10l5 4M13 6l5 4-5 4M11 4 9 16" />,
  },
  {
    label: "archive",
    href: "#",
    icon: (
      <path d="M3 5h14v3H3V5Zm1 3h12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8Zm4 3h4" />
    ),
  },
];

const THEME_EVENT = "themechange";
const THEME_META_ID = "theme-light";
const CURTAIN_DURATION = 900;
const CELL = 10;
const CLIP_ID = "theme-curtain-clip";
const THEME_VARS = [
  "--color-bg",
  "--color-fg",
  "--color-muted",
  "--color-dim",
  "--bg",
  "--text",
  "--text-muted",
  "--text-dim",
];

function isLightTheme() {
  return document.getElementById(THEME_META_ID) !== null;
}

function applyTheme(light: boolean) {
  const meta = document.getElementById(THEME_META_ID);
  if (light && !meta) {
    const el = document.createElement("meta");
    el.id = THEME_META_ID;
    document.head.appendChild(el);
  } else if (!light && meta) {
    meta.remove();
  }
  try {
    localStorage.setItem("theme", light ? "light" : "dark");
  } catch {
    // localStorage unavailable — theme still switches for this page.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

type PixelRow = [number, number, number, number];

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

// CELL-sized squares whose centers fall inside the circle, grouped into row spans.
function pixelRows(cx: number, cy: number, radius: number) {
  const rows: PixelRow[] = [];
  const first = Math.floor((cy - radius) / CELL);
  const last = Math.floor((cy + radius) / CELL);
  for (let row = first; row <= last; row++) {
    const yTop = row * CELL;
    const dy = yTop + CELL / 2 - cy;
    const half = radius * radius - dy * dy;
    if (half < 0) continue;
    const dx = Math.sqrt(half);
    const xStart = Math.ceil((cx - dx) / CELL - 0.5);
    const xEnd = Math.floor((cx + dx) / CELL - 0.5);
    if (xStart > xEnd) continue;
    rows.push([xStart * CELL, (xEnd + 1) * CELL, yTop, yTop + CELL]);
  }
  return rows;
}

// SVG clip path: full viewport with the pixel circle cut out as a separate subpath.
function pixelHolePath(cx: number, cy: number, radius: number, w: number, h: number) {
  const outer = `M0 0 H${w} V${h} H0 Z`;
  const rows = pixelRows(cx, cy, radius);
  if (!rows.length) return outer;

  const points: string[] = [];
  for (const [, xR, yT, yB] of rows) {
    points.push(`${xR} ${yT}`, `${xR} ${yB}`);
  }
  for (let i = rows.length - 1; i >= 0; i--) {
    const [xL, , yT, yB] = rows[i];
    points.push(`${xL} ${yB}`, `${xL} ${yT}`);
  }
  return `${outer} M${points[0]} L${points.slice(1).join(" L")} Z`;
}

function ThemeToggle() {
  const [light, setLight] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fallbackRef = useRef<(() => void) | null>(null);
  const rafRef = useRef(0);
  const runRef = useRef(0);

  useEffect(() => {
    const sync = () => setLight(isLightTheme());
    sync();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  useEffect(
    () => () => {
      runRef.current += 1;
      cancelAnimationFrame(rafRef.current);
      fallbackRef.current?.();
      fallbackRef.current = null;
    },
    [],
  );

  // A frozen clone of the current page sits over the live page. The new theme
  // is switched underneath, then a pixel circle cuts the clone away from the button.
  function startCurtain(button: HTMLButtonElement, next: boolean, run: number) {
    const w = innerWidth;
    const h = innerHeight;
    const root = document.documentElement;
    const rootStyle = getComputedStyle(root);
    const bodyStyle = getComputedStyle(document.body);

    const wrapper = document.createElement("div");
    wrapper.setAttribute("aria-hidden", "true");
    wrapper.setAttribute("inert", "");
    wrapper.style.cssText =
      "position:fixed;inset:0;overflow:hidden;z-index:2147483647;pointer-events:none;";
    wrapper.style.background = rootStyle.getPropertyValue("--bg");
    wrapper.style.colorScheme = rootStyle.colorScheme;
    for (const name of THEME_VARS) {
      wrapper.style.setProperty(name, rootStyle.getPropertyValue(name));
    }

    const clone = document.createElement("div");
    clone.className = document.body.className;
    clone.style.cssText = `position:relative;top:${-scrollY}px;width:${root.clientWidth}px;color:${bodyStyle.color};font-family:${bodyStyle.fontFamily};font-size:${bodyStyle.fontSize};line-height:${bodyStyle.lineHeight};`;

    const fragment = document.createDocumentFragment();
    for (const node of Array.from(document.body.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as Element).tagName === "SCRIPT") {
        continue;
      }
      fragment.appendChild(node.cloneNode(true));
    }
    clone.appendChild(fragment);

    const sourceCanvases = document.body.querySelectorAll("canvas");
    const clonedCanvases = clone.querySelectorAll("canvas");
    clonedCanvases.forEach((copy, i) => {
      const source = sourceCanvases[i];
      if (!(source instanceof HTMLCanvasElement) || !(copy instanceof HTMLCanvasElement)) return;
      const ctx = copy.getContext("2d");
      if (ctx) ctx.drawImage(source, 0, 0);
    });

    wrapper.appendChild(clone);

    const rect = button.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));

    const ns = "http://www.w3.org/2000/svg";
    const clipSvg = document.createElementNS(ns, "svg");
    clipSvg.setAttribute("aria-hidden", "true");
    clipSvg.setAttribute("width", "0");
    clipSvg.setAttribute("height", "0");
    clipSvg.style.cssText = "position:absolute;pointer-events:none;";
    const clipPath = document.createElementNS(ns, "clipPath");
    clipPath.id = CLIP_ID;
    clipPath.setAttribute("clipPathUnits", "userSpaceOnUse");
    const clipShape = document.createElementNS(ns, "path");
    clipShape.setAttribute("clip-rule", "evenodd");
    clipShape.setAttribute("d", pixelHolePath(cx, cy, 0, w, h));
    clipPath.appendChild(clipShape);
    clipSvg.appendChild(clipPath);
    wrapper.style.clipPath = `url(#${CLIP_ID})`;
    document.body.appendChild(clipSvg);
    document.body.appendChild(wrapper);

    applyTheme(next);

    let raf = 0;
    const cleanup = () => {
      cancelAnimationFrame(raf);
      wrapper.remove();
      clipSvg.remove();
    };
    fallbackRef.current = cleanup;

    const start = performance.now();
    const step = (now: number) => {
      if (runRef.current !== run) return;
      const t = Math.min((now - start) / CURTAIN_DURATION, 1);
      clipShape.setAttribute("d", pixelHolePath(cx, cy, maxR * easeInOut(t), w, h));
      if (t < 1) {
        raf = requestAnimationFrame(step);
        rafRef.current = raf;
        return;
      }
      fallbackRef.current = null;
      rafRef.current = 0;
      wrapper.remove();
      clipSvg.remove();
    };
    raf = requestAnimationFrame(step);
    rafRef.current = raf;
  }

  function onClick() {
    const next = !isLightTheme();
    const button = buttonRef.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    runRef.current += 1;
    const run = runRef.current;
    cancelAnimationFrame(rafRef.current);
    fallbackRef.current?.();
    fallbackRef.current = null;

    if (!button || reduced) {
      applyTheme(next);
      return;
    }
    startCurtain(button, next, run);
  }

  const label = light ? "Switch to dark theme" : "Switch to light theme";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="rounded-full p-2 text-dim transition-colors hover:text-fg"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {light ? (
          <path d="M16 11.2A6.2 6.2 0 0 1 8.8 4a6.2 6.2 0 1 0 7.2 7.2Z" />
        ) : (
          <path d="M10 3v2M10 15v2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M3 10h2M15 10h2M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4M10 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
        )}
      </svg>
    </button>
  );
}

export default function FloatingDock() {
  return (
    <div className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-dim/20 bg-bg/70 px-3 py-2 backdrop-blur-md">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          aria-label={item.label}
          className="rounded-full p-2 text-dim transition-colors hover:text-fg"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {item.icon}
          </svg>
        </a>
      ))}
      <ThemeToggle />
    </div>
  );
}
