import SectionBlock from "@/app/components/SectionBlock";

type Quote = {
  name: string;
  role: string;
  /** Short paraphrase shown by default; rendered without quotation marks. */
  summary: string;
  /** Full testimonial, verbatim. */
  quote: string;
};

export default function Testimonials({ quotes }: { quotes: Quote[] }) {
  return (
    <SectionBlock label="testimonials">
      {quotes.map((item, i) => (
        // Focusable so keyboard and large touch screens can reveal the quote.
        <div
          key={item.name}
          tabIndex={0}
          className="group relative rounded outline-offset-4 outline-dim focus-visible:outline-1"
        >
          <h3 className="font-medium text-fg">{item.name}</h3>
          <p className="text-sm text-dim">{item.role}</p>
          <p className="mt-1 text-muted">{item.summary}</p>
          <details className="mt-2 text-sm text-muted lg:hidden">
            <summary className="cursor-pointer text-dim transition-colors hover:text-fg">
              read full testimonial
            </summary>
            <p className="mt-2 -indent-[0.4em] leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
          </details>
          {/* Widens with the side margin, stopping short of the playground label. */}
          <div
            className={`pointer-events-none absolute top-1/2 hidden w-[clamp(14rem,calc(50vw-24rem),20rem)] -translate-y-1/2 lg:block ${
              i % 2 === 0 ? "left-full ml-6 xl:ml-10" : "right-full mr-6 xl:mr-10"
            }`}
          >
            <p className="scale-95 -indent-[0.4em] text-sm leading-relaxed text-fg opacity-0 blur-[6px] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-hover:blur-[0px] group-focus:scale-100 group-focus:opacity-100 group-focus:blur-[0px]">
              &ldquo;{item.quote}&rdquo;
            </p>
          </div>
        </div>
      ))}
    </SectionBlock>
  );
}
