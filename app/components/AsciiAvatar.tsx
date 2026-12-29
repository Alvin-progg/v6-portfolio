"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const CHARS = " .:-=+*#%@";
const COLS = 32;
const ROWS = 19;
const SIZE = 300;

export default function AsciiAvatar() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new window.Image();
    img.src = "/pfp.jpg";

    img.onload = () => {
      const sample = document.createElement("canvas");
      sample.width = COLS;
      sample.height = ROWS;
      const sctx = sample.getContext("2d");
      if (!sctx) return;
      sctx.drawImage(img, 0, 0, COLS, ROWS);
      const data = sctx.getImageData(0, 0, COLS, ROWS).data;

      ctx.clearRect(0, 0, SIZE, SIZE);
      const cellW = SIZE / COLS;
      const cellH = SIZE / ROWS;
      ctx.font = `600 ${cellH}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const i = (row * COLS + col) * 4;
          const l =
            (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) /
            255;
          const char = CHARS[Math.round(l * (CHARS.length - 1))];
          if (char === " ") continue;
          const gray = Math.round(125 + l * 125);
          ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
          ctx.fillText(
            char,
            col * cellW + cellW / 2,
            row * cellH + cellH / 2,
          );
        }
      }
    };

    return () => {
      img.onload = null;
    };
  }, []);

  return (
    <div className="group relative h-[50px] w-[50px] shrink-0 overflow-hidden rounded-full">
      <Image
        src="/pfp.jpg"
        alt="Alvin Aloya"
        width={50}
        height={50}
        className="object-cover hover:color-gray-400/10 group-hover:grayscale "
      />
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
      />
    </div>
  );
}
