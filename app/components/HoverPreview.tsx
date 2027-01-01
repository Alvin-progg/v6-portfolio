import Image from "next/image";

// Image that fades in beside a row on hover, alternating sides by index.
// The parent row must have `group relative`.
export default function HoverPreview({
  src,
  index,
}: {
  src: string;
  index: number;
}) {
  return (
    <div
      className={`pointer-events-none absolute top-1/2 hidden aspect-video w-56 -translate-y-1/2 overflow-hidden rounded lg:block ${
        index % 2 === 0 ? "-right-60" : "-left-60"
      }`}
    >
      <Image
        src={src}
        alt=""
        fill
        sizes="224px"
        className="scale-95 object-cover opacity-0 blur-[6px] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-hover:blur-[0px] group-focus-visible:scale-100 group-focus-visible:opacity-100 group-focus-visible:blur-[0px]"
      />
    </div>
  );
}
