import Link from "next/link";
import SectionBlock from "@/app/components/SectionBlock";
import ListItem from "@/app/components/ListItem";

type MiscItem = {
  title: string;
  subtitle?: string;
  description: string;
  href?: string;
};

export default function Misc({ items }: { items: MiscItem[] }) {
  return (
    <SectionBlock id="misc" label="misc">
      {items.map((item) =>
        item.href ? (
          <Link key={item.title} href={item.href} className="group block">
            <h3 className="font-medium text-fg transition-colors group-hover:text-muted">
              {item.title}
            </h3>
            {item.subtitle && (
              <p className="text-sm text-dim">{item.subtitle}</p>
            )}
            <p className="mt-1 text-muted">{item.description}</p>
          </Link>
        ) : (
          <ListItem
            key={item.title}
            title={item.title}
            subtitle={item.subtitle}
            description={item.description}
          />
        ),
      )}
    </SectionBlock>
  );
}
