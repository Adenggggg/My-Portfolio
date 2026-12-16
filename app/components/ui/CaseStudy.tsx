import { Link } from "react-router";
import { useSmoothNav } from "~/lib/smooth-nav";

export const serif = { fontFamily: "'Playfair Display', 'Didot', Georgia, serif", color: "var(--text-1)" };
export const bodyColor = "color-mix(in srgb, var(--text-1) 80%, transparent)";

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section data-reveal className="mx-auto max-w-2xl py-12">
      <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl" style={serif}>
        {title}
      </h2>
      <div className="mt-6 space-y-5 text-base leading-[1.85]" style={{ color: bodyColor }}>
        {children}
      </div>
    </section>
  );
}

export function Shot({ src, alt, width, height, caption, className = "" }: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  className?: string;
}) {
  return (
    <figure data-reveal className={className}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="h-auto w-full rounded-2xl"
        style={{ border: "1px solid var(--border-col)", boxShadow: "var(--shadow-card)" }}
      />
      <figcaption className="mt-3 text-center text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
        {caption}
      </figcaption>
    </figure>
  );
}

export function CaseStudyHeader({ title, intro, facts }: {
  title: string;
  intro: string;
  facts: { label: string; value: string }[];
}) {
  return (
    <header className="enter enter-1 mx-auto max-w-2xl">
      <Link to="/projects" className="text-sm underline-offset-4 hover:underline" style={{ color: "var(--text-2)" }}>
        ← All projects
      </Link>
      <h1 className="mt-8 text-5xl font-bold tracking-tight md:text-7xl" style={serif}>
        {title}
      </h1>
      <p className="mt-5 text-xl leading-relaxed md:text-2xl" style={{ color: bodyColor }}>
        {intro}
      </p>

      <dl className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="text-xs" style={{ color: "var(--text-2)" }}>
              {f.label}
            </dt>
            <dd className="mt-1 text-sm font-medium" style={{ color: "var(--text-1)" }}>
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

export function CaseStudyFooter({ github }: { github: string }) {
  const go = useSmoothNav();

  return (
    <footer
      data-reveal
      className="mx-auto mt-8 max-w-2xl rounded-2xl p-8 text-center"
      style={{ border: "1px solid var(--border-col)", background: "var(--bg-card)" }}
    >
      <h2 className="text-2xl font-bold" style={serif}>
        Have something like this in mind?
      </h2>
      <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
        Tell me what&apos;s slowing you down, and we can work out what to build.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href="/home#contact" onClick={go("/home#contact")} className="btn btn-primary px-6 py-3 text-sm">
          Send me a message
        </a>
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary px-6 py-3 text-sm"
        >
          See the code
        </a>
      </div>
    </footer>
  );
}
