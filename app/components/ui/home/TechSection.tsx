import { Link } from "react-router";
import { LEARNING_STACK } from "~/data/tech-stack";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { TechCarousel } from "~/components/ui/home/TechCarousel";
import { TechPill } from "~/components/ui/home/TechPill";

export function TechSection() {
  return (
    <section className="py-24">
      <SectionHeading sub="02 — tools of the trade">Technologies I use.</SectionHeading>
      <TechCarousel />

      {LEARNING_STACK.length > 0 && (
        <div data-reveal className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h3 className="text-lg font-semibold" style={{ color: "var(--text-1)" }}>
              Learning next
            </h3>
            <Link
              to="/certificates"
              className="text-sm underline-offset-4 hover:underline"
              style={{ color: "var(--text-2)" }}
            >
              See my study plan
            </Link>
          </div>
          <ul className="mt-5 flex flex-wrap gap-3">
            {LEARNING_STACK.map((t) => (
              <li key={t.name}>
                <TechPill name={t.name} icon={t.icon} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
