import type { ReactNode } from "react";
import Link from "next/link";

type SectionBlockProps = {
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
  label,
  viewAllHref,
  backHref,
  contentClassName = "mt-6",
  children,
}: SectionBlockProps) {
  return (
    <section className="mt-16">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          {backHref && (
            <Link
              href={backHref}
              className="text-sm text-dim transition-colors hover:text-fg"
            >
              ←
            </Link>
          )}
          <h2 className="font-semibold text-fg">{label}</h2>
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-sm text-muted transition-colors hover:text-fg"
          >
            view all
          </Link>
        )}
      </div>
      <div className={`${contentClassName} space-y-5`}>{children}</div>
    </section>
  );
}
