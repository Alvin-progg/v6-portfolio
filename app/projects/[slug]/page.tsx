import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Column from "@/app/components/Column";
import ListItem from "@/app/components/ListItem";
import SectionBlock from "@/app/components/SectionBlock";
import projects from "@/app/data/projects.json";

type Project = {
  slug: string;
  title: string;
  type?: string;
  awards?: string[];
  description: string;
  overview: string[];
  features: string[];
  highlights: string[];
  builtWith: { group: string; items: string[] }[];
};

const allProjects: Project[] = projects;

export function generateStaticParams() {
  return allProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = allProjects.find((p) => p.slug === slug);
  if (!project) return {};
  return { title: project.title, description: project.description };
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-muted">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = allProjects.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <Column>
      <article>
        <Link
          href="/#projects"
          className="tap-target text-sm text-dim transition-colors hover:text-fg"
        >
          ← projects
        </Link>

        <header className="mt-8 flex flex-col gap-3">
          <h1 className="text-2xl font-semibold leading-tight text-fg">
            {project.title}
          </h1>
          <p className="text-muted">{project.description}</p>
          {project.type && <p className="text-sm text-dim">{project.type}</p>}
          {project.awards?.map((award) => (
            <p key={award} className="text-sm text-dim">
              {award}
            </p>
          ))}
        </header>

        <SectionBlock label="overview">
          {project.overview.map((paragraph) => (
            <p key={paragraph} className="text-muted">
              {paragraph}
            </p>
          ))}
        </SectionBlock>

        <SectionBlock label="features">
          <BulletList items={project.features} />
        </SectionBlock>

        <SectionBlock label="highlights">
          <BulletList items={project.highlights} />
        </SectionBlock>

        <SectionBlock label="built with">
          {project.builtWith.map(({ group, items }) => (
            <ListItem
              key={group}
              title={group}
              description={items.join(" · ")}
            />
          ))}
        </SectionBlock>
      </article>
    </Column>
  );
}
