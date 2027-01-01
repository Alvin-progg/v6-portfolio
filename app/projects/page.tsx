import type { Metadata } from "next";
import Column from "@/app/components/Column";
import Projects from "@/app/components/sections/Projects";
import projects from "@/app/data/projects.json";

export const metadata: Metadata = {
  title: "Projects — Alvin Aloya",
  description: "Web apps, AI tools, and data projects.",
};

export default function ProjectsIndexPage() {
  return (
    <Column>
      <Projects
        projects={projects}
        backHref="/#projects"
        contentClassName="mt-20"
      />
    </Column>
  );
}
