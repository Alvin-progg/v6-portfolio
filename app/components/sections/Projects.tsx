import Link from "next/link";
import SectionBlock from "@/app/components/SectionBlock";

type Project = {
  slug: string;
  title: string;
  description: string;
  type?: string;
  awards?: string[];
};

type ProjectsProps = {
  projects: Project[];
  /** Cap visible projects; set on the landing page to show "view all". */
  limit?: number;
  /** Show a back arrow before the label on the projects index page. */
  backHref?: string;
  /** Override spacing above the project list. */
  contentClassName?: string;
};

export default function Projects({
  projects,
  limit,
  backHref,
  contentClassName,
}: ProjectsProps) {
  const visible = limit ? projects.slice(0, limit) : projects;

  return (
    <div id="projects">
      <SectionBlock
        label="projects"
        viewAllHref={limit ? "/projects" : undefined}
        backHref={backHref}
        contentClassName={contentClassName}
      >
        {visible.map((project) => (
          <Link
            key={project.slug}
            href={`/projects/${project.slug}`}
            className="group block"
          >
            <h3 className="font-medium text-fg transition-colors group-hover:text-muted">
              {project.title}
            </h3>
            <p className="mt-1 text-muted">{project.description}</p>
            {project.type && (
              <p className="mt-1 text-sm text-dim">{project.type}</p>
            )}
            {project.awards?.map((award) => (
              <p key={award} className="mt-1 text-sm text-dim">
                {award}
              </p>
            ))}
          </Link>
        ))}
      </SectionBlock>
    </div>
  );
}
