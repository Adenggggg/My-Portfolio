import { SectionHeading } from "~/components/ui/SectionHeading";
import { ProjectCard } from "~/components/ui/ProjectCard";
import { FEATURED_PROJECTS } from "~/data/projects";
import { useSmoothNav } from "~/lib/smooth-nav";

export function ProjectsSection() {
  const go = useSmoothNav();

  return (
    <section className="py-24">
      <SectionHeading sub="03 — my work">Selected Projects.</SectionHeading>

      <div className="grid gap-4 md:grid-cols-2">
        {FEATURED_PROJECTS.map((project, i) => (
          <div key={project.title} data-reveal style={{ ["--d" as string]: `${(i % 2) * 100}ms` }}>
            <ProjectCard project={project} />
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <a href="/projects" onClick={go("/projects")} className="btn btn-secondary px-5 py-2.5 text-sm">
          Browse all projects
          <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>
      </div>
    </section>
  );
}
