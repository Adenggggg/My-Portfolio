import { seo } from "~/lib/seo";
import { PROJECTS } from "~/data/projects";
import { ProjectCard } from "~/components/ui/ProjectCard";

export const meta = () =>
  seo({
    title: "Projects — Adriane Frane",
    description:
      "Web apps designed and built by Adriane Frane with React, TypeScript and more, with live sites and source code.",
    path: "/projects",
  });

export default function Projects() {
  return (
    <div
      className="relative min-h-screen overflow-hidden transition-colors duration-300"
      style={{ background: "var(--bg-base)", color: "var(--text-1)" }}
    >
      <div
        aria-hidden
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
        }}
      />

      <div
        aria-hidden
        className="drift fixed left-0 top-0 pointer-events-none z-0"
        style={{
          width: "600px",
          height: "500px",
          background:
            "radial-gradient(ellipse at 0% 0%, var(--glow-a), transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-36 md:px-8">
        <div className="enter enter-1 mb-14">
          <p
            className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em]"
            style={{ color: "var(--text-3)" }}
          >
            Portfolio — Work &amp; Builds
          </p>
          <h1
            className="text-4xl font-bold tracking-tight md:text-5xl"
            style={{ color: "var(--text-1)" }}
          >
            Projects
          </h1>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-px w-8" style={{ background: "var(--border-hov)" }} />
            <p className="text-sm" style={{ color: "var(--text-3)" }}>
              Web apps, UI designs, and client builds.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, i) => (
            <div key={project.title} data-reveal style={{ ["--d" as string]: `${(i % 3) * 100}ms` }}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}