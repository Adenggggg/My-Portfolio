import { seo } from "~/lib/seo";
import { EARNED, UPCOMING, type EarnedCertificate, type PlannedCertificate } from "~/data/certificates";
import { PageShell } from "~/components/ui/PageShell";

export const meta = () =>
  seo({
    title: "Certificates — Adriane Frane",
    description:
      "Adriane Frane is moving into data engineering and analytics. See the certificates in progress and the ones already earned.",
    path: "/certificates",
  });

function formatMonth(yearMonth: string) {
  return new Date(`${yearMonth}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function EarnedCard({ certificate: c }: { certificate: EarnedCertificate }) {
  return (
    <article
      className="flex h-full flex-col overflow-hidden rounded-2xl"
      style={{ border: "1px solid var(--border-col)", background: "var(--bg-card)", boxShadow: "var(--shadow-card)" }}
    >
      {c.image && (
        <img
          src={c.image.src}
          alt={`${c.title} certificate`}
          width={c.image.width}
          height={c.image.height}
          loading="lazy"
          className="h-auto w-full"
          style={{ borderBottom: "1px solid var(--border-col)" }}
        />
      )}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-semibold leading-snug" style={{ color: "var(--text-1)" }}>
          {c.title}
        </h3>
        <p className="mt-1 text-sm" style={{ color: "var(--text-2)" }}>
          {c.issuer}
        </p>
        <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
          {c.covers}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
          <p className="text-sm" style={{ color: "var(--text-3)" }}>
            Earned <time dateTime={c.earnedOn}>{formatMonth(c.earnedOn)}</time>
          </p>
          <a
            href={c.credentialUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`View credential: ${c.title}`}
            className="btn btn-secondary px-4 py-2 text-xs"
          >
            View credential
          </a>
        </div>
      </div>
    </article>
  );
}

function PlanRow({ certificate: c, step }: { certificate: PlannedCertificate; step: number }) {
  const studying = c.status === "studying";

  return (
    <li
      data-reveal
      className="grid grid-cols-[2rem_1fr] gap-x-4 py-7 sm:grid-cols-[3rem_1fr_auto] sm:gap-x-6"
      style={{ borderTop: "1px solid var(--border-col)" }}
    >
      <span
        aria-hidden
        className="text-2xl font-bold lining-nums leading-none"
        style={{ fontFamily: "'Playfair Display', Georgia, serif", color: "var(--text-3)" }}
      >
        {step}
      </span>
      <div>
        <h3 className="text-lg font-semibold leading-snug" style={{ color: "var(--text-1)" }}>
          <a href={c.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
            {c.title}
          </a>
        </h3>
        <p className="mt-1 text-sm" style={{ color: "var(--text-3)" }}>
          {c.issuer}
        </p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
          {c.covers}
        </p>
      </div>
      <p
        className="col-start-2 mt-4 flex items-center gap-2 text-sm sm:col-start-3 sm:mt-0.5 sm:self-start"
        style={{ color: studying ? "var(--text-1)" : "var(--text-3)" }}
      >
        <span
          aria-hidden
          className={`h-2 w-2 rounded-full ${studying ? "bg-emerald-400" : ""}`}
          style={studying ? undefined : { border: "1px solid var(--text-3)" }}
        />
        {studying ? "Studying now" : "Planned"}
      </p>
    </li>
  );
}

export default function Certificates() {
  return (
    <PageShell showSecondGlow>
      <div className="pb-24 pt-36">
        <header className="enter enter-1 max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl" style={{ color: "var(--text-1)" }}>
            Certificates
          </h1>
          <p className="mt-5 text-lg leading-relaxed" style={{ color: "var(--text-2)" }}>
            I already build apps that store data. Now I want to get better at moving it, cleaning it and making sense of it,
            so I&apos;m working toward data engineering and analytics. This page keeps track of how that&apos;s going.
          </p>
        </header>

        <section className="enter enter-2 mt-16" aria-labelledby="earned">
          <h2 id="earned" className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-1)" }}>
            Earned
          </h2>
          {EARNED.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {EARNED.map((c) => (
                <EarnedCard key={c.title} certificate={c} />
              ))}
            </div>
          ) : (
            <p
              className="mt-6 rounded-2xl px-6 py-8 text-sm leading-relaxed"
              style={{ border: "1px dashed var(--border-hov)", color: "var(--text-2)" }}
            >
              None yet. I&apos;m just getting started, and the first one will go here.
            </p>
          )}
        </section>

        {UPCOMING.length > 0 && (
          <section className="mt-16" aria-labelledby="plan">
            <h2 id="plan" className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-1)" }}>
              Study plan
            </h2>
            <p className="mb-6 mt-2 text-sm" style={{ color: "var(--text-2)" }}>
              The basics first, then SQL and Python, then reports and pipelines.
            </p>
            <ol style={{ borderBottom: "1px solid var(--border-col)" }}>
              {UPCOMING.map((c, i) => (
                <PlanRow key={c.title} certificate={c} step={i + 1} />
              ))}
            </ol>
          </section>
        )}
      </div>
    </PageShell>
  );
}
