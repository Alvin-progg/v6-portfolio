"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type DockItem = {
  label: string;
  href: string;
  icon: ReactNode;
};

// Same order as the page; currentHref relies on it.
const items: DockItem[] = [
  {
    label: "home",
    href: "#top",
    icon: <path d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-5V17H4a1 1 0 0 1-1-1V9.5Z" />,
  },
  {
    label: "blog",
    href: "#blog",
    icon: <path d="M5 3h7l3.5 3.5V16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 9h6M7 12h6" />,
  },
  {
    label: "projects",
    href: "#projects",
    icon: <path d="M7 6 2 10l5 4M13 6l5 4-5 4M11 4 9 16" />,
  },
  {
    label: "experience",
    href: "#experience",
    icon: <path d="M4 7h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM7.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M3 11h14" />,
  },
  {
    label: "testimonials",
    href: "#testimonials",
    icon: <path d="M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-5l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM7 8h6M7 11h4" />,
  },
  {
    label: "hackathons",
    href: "#hackathons",
    icon: <path d="M6.5 3.5h7V9a3.5 3.5 0 0 1-7 0V3.5ZM6.5 5H4v1.5A2.5 2.5 0 0 0 6.5 9M13.5 5H16v1.5A2.5 2.5 0 0 1 13.5 9M10 12.5V16M7 16.5h6" />,
  },
  {
    label: "misc",
    href: "#misc",
    icon: <path d="M3 5h14v3H3V5Zm1 3h12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8Zm4 3h4" />,
  },
  {
    label: "say hi",
    href: "#contact",
    icon: <path d="M4 5h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM3.5 6l6.5 5 6.5-5" />,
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
    // Clones lose their scroll offset; only the dock's icon row scrolls sideways.
    wrapper.querySelector('nav[aria-label="sections"]')?.scrollTo({
      left: button.parentElement?.querySelector("nav")?.scrollLeft,
      behavior: "instant",
    });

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
      className="shrink-0 rounded-full p-[13px] text-dim transition-colors hover:text-fg xl:p-2"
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

// The last section whose top has passed a line near the top of the screen.
function currentHref() {
  const sections = items.slice(1).map(({ href }) => ({
    href,
    top: document.getElementById(href.slice(1))?.getBoundingClientRect().top ?? Infinity,
  }));
  // At the page end, short sections can't reach the line: prefer the one just clicked.
  if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
    const clicked = sections.find(({ href, top }) => href === location.hash && top >= 0);
    return clicked?.href ?? items[items.length - 1].href;
  }
  // Capped at 200px so tall screens don't count a section below the intro as current.
  const line = Math.min(innerHeight * 0.4, 200);
  return sections.findLast(({ top }) => top <= line)?.href ?? "#top";
}

export default function FloatingDock() {
  const [current, setCurrent] = useState("#top");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sync = () => setCurrent(currentHref());
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  // On phones the icons scroll sideways; keep the current one in view.
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !link) return;
    nav.scrollTo({
      left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2,
    });
  }, [current]);

  return (
    <div className="fixed bottom-6 left-1/2 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1 rounded-full border border-dim/20 bg-bg/70 px-2 py-1 backdrop-blur-md xl:px-3 xl:py-2">
      {/* Opens PlaygroundPanel; wide screens reveal it on hover instead. */}
      <button
        type="button"
        popoverTarget="playground"
        aria-label="playground"
        className="shrink-0 rounded-full p-[13px] text-dim transition-colors hover:text-fg xl:hidden"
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
          <path d="M6.5 5.5h7a4.5 4.5 0 0 1 4.4 3.6l.6 3.3a2 2 0 0 1-3.5 1.6l-1.5-1.8h-7L5 14a2 2 0 0 1-3.5-1.6l.6-3.3a4.5 4.5 0 0 1 4.4-3.6ZM6.5 7.5v3M5 9h3M12.5 9h.01M14.5 9h.01" />
        </svg>
      </button>
      <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-dim/50 xl:hidden" />
      <nav
        ref={navRef}
        aria-label="sections"
        className="relative flex min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none]"
      >
        {items.map((item) => (
          <a
            key={item.label}
            href={item.href}
            aria-label={item.label}
            title={item.label}
            aria-current={item.href === current ? "location" : undefined}
            className="shrink-0 rounded-full p-[13px] text-dim -outline-offset-2 transition-colors hover:text-fg aria-[current=location]:bg-fg/10 aria-[current=location]:text-fg xl:p-2"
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
      </nav>
      <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-dim/50 xl:hidden" />
      <ThemeToggle />
    </div>
  );
}
