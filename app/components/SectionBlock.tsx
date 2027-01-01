import type { ReactNode } from "react";
import Link from "next/link";

type SectionBlockProps = {
  /** Anchor target for FloatingDock. */
  id?: string;
  /** Lowercase section label, e.g. "projects" (kept lowercase by design). */
  label: string;
  /** Optional right-aligned "view all" link target. */
  viewAllHref?: string;
  /** Optional back-arrow link shown before the label. */
  backHref?: string;
  /** Override spacing above the content list (defaults to mt-6). */
  contentClassName?: string;
  children: ReactNode;
};

export default function SectionBlock({
  id,
  label,
  viewAllHref,
  backHref,
  contentClassName = "mt-6",
  children,
}: SectionBlockProps) {
  return (
    <section id={id} className="mt-16 scroll-mt-16">
      <div className="flex items-baseline justify-between">
        <div className="flex items-center gap-4">
          {backHref && (
            <Link
              href={backHref}
              aria-label="Back"
              className="tap-target -ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-dim transition-colors hover:bg-fg/10 hover:text-fg"
            >
              ←
            </Link>
          )}
          <h2 className="font-semibold text-fg">{label}</h2>
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="tap-target text-sm text-muted transition-colors hover:text-fg"
          >
            view all
          </Link>
        )}
      </div>
      <div className={`${contentClassName} space-y-6`}>{children}</div>
    </section>
  );
}
