import { PageShell } from "~/components/ui/PageShell";
import { seo } from "~/lib/seo";
import { Divider } from "~/components/ui/Divider";
import { Hero } from "~/components/ui/home/Hero";
import { AboutSection } from "~/components/ui/home/AboutSection";
import { TechSection } from "~/components/ui/home/TechSection";
import { ProjectsSection } from "~/components/ui/home/ProjectsSection";
import { ContactSection } from "~/components/ui/home/ContactSection";
import { GitHubActivity } from "~/components/ui/home/GitHubActivity";

export const meta = () =>
  seo({
    title: "Adriane Frane — UI/UX Designer & Full-Stack Developer",
    description:
      "Portfolio of Adriane Frane, a UI/UX designer and full-stack developer from Bulacan, Philippines. Open to freelance work.",
    path: "/home",
  });

export default function Home() {
  return (
    <PageShell showSecondGlow>
      <Hero />
      <Divider />
      <AboutSection />
      <Divider />
      <TechSection />
      <Divider />
      <ProjectsSection />
      <Divider />
      <GitHubActivity />
      <Divider />
      <ContactSection />
    </PageShell>
  );
}