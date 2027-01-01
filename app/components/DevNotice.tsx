"use client";

import { useState } from "react";

export default function DevNotice() {
  const [open, setOpen] = useState(true);

  if (!open) return null;

  return (
    <div
      role="status"
      className="mx-6 mt-6 flex max-w-116 items-start gap-3 rounded-lg border border-dim/20 bg-bg/85 p-3 pr-2 text-sm backdrop-blur-md min-[512px]:mx-auto xl:fixed xl:right-6 xl:top-6 xl:z-50 xl:m-0 xl:max-w-xs"
    >
      <span
        aria-hidden="true"
        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-dim"
      />
      <p className="text-muted">
        This portfolio is still in development — some sections and content may change.
      </p>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Dismiss notice"
        className="tap-target shrink-0 rounded-full p-1 text-dim transition-colors hover:text-fg"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M5 5l10 10M15 5 5 15" />
        </svg>
      </button>
    </div>
  );
}
