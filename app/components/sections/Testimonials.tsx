"use client";

import { useId, useRef } from "react";
import SectionBlock from "@/app/components/SectionBlock";

type Quote = {
  name: string;
  role: string;
  /** Short paraphrase shown by default; rendered without quotation marks. */
  summary: string;
  /** Full testimonial, verbatim. */
  quote: string;
};

function Testimonial({ item, side }: { item: Quote; side: "left" | "right" }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <div className="group relative rounded outline-offset-4 outline-dim has-[h3_:focus-visible]:outline-1">
      <h3 className="font-medium text-fg transition-colors group-hover:text-muted">
        {/* ::after stretches the button over the whole entry. */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => dialogRef.current?.showModal()}
          className="cursor-pointer text-left outline-none after:absolute after:inset-0"
        >
          {item.name}
        </button>
      </h3>
      <p className="text-sm text-dim">{item.role}</p>
      <p className="mt-1 text-muted">{item.summary}</p>
      {/* Widens with the side margin, stopping short of the playground label. */}
      <div
        className={`pointer-events-none absolute top-1/2 hidden w-[clamp(14rem,calc(50vw-24rem),20rem)] -translate-y-1/2 lg:block ${
          side === "right" ? "left-full ml-6 xl:ml-10" : "right-full mr-6 xl:mr-10"
        }`}
      >
        <p className="scale-95 -indent-[0.4em] text-sm leading-relaxed text-fg opacity-0 blur-[6px] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-hover:blur-[0px] group-has-[h3_:focus-visible]:scale-100 group-has-[h3_:focus-visible]:opacity-100 group-has-[h3_:focus-visible]:blur-[0px]">
          &ldquo;{item.quote}&rdquo;
        </p>
      </div>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        // The dialog has no padding of its own, so it is only the target on a backdrop click.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto max-h-[calc(100dvh-3rem)] w-[calc(100%-3rem)] max-w-116 overflow-y-auto overscroll-contain rounded-lg border border-dim/20 bg-bg text-fg backdrop:bg-black/60"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 id={titleId} className="font-medium">
                {item.name}
              </h3>
              <p className="text-sm text-dim">{item.role}</p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close testimonial"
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
          <p className="mt-4 text-muted">&ldquo;{item.quote}&rdquo;</p>
        </div>
      </dialog>
    </div>
  );
}

export default function Testimonials({ quotes }: { quotes: Quote[] }) {
  return (
    <SectionBlock id="testimonials" label="testimonials">
      {quotes.map((item, i) => (
        <Testimonial
          key={item.name}
          item={item}
          side={i % 2 === 0 ? "right" : "left"}
        />
      ))}
    </SectionBlock>
  );
}
