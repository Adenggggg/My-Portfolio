import { Logo } from "~/components/ui/Logo";
import { PageShell } from "~/components/ui/PageShell";

type ErrorPageProps = {
  notFound: boolean;
  /** Error message, passed in development only. */
  detail?: string;
};

// Plain links on purpose: a full page load also recovers from a crashed app.
export function ErrorPage({ notFound, detail }: ErrorPageProps) {
  const title = notFound ? "Page not found" : "Something went wrong";

  return (
    <PageShell showSecondGlow>
      <title>{`${title} — Adriane Frane`}</title>
      <meta name="robots" content="noindex" />

      <main className="flex min-h-svh flex-col items-center justify-center py-16 text-center">
        <a href="/home" aria-label="Go to the home page">
          <Logo className="h-20 w-20" />
        </a>
        <h1
          className="mt-8 text-4xl font-bold tracking-tight md:text-6xl"
          style={{ fontFamily: "'Playfair Display', 'Didot', Georgia, serif" }}
        >
          {title}
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed" style={{ color: "var(--text-2)" }}>
          {notFound
            ? "The link may be old, or there might be a typo in the address. My work is still right here, though."
            : "That one's on me, not you. Try loading the page again, or head back home."}
        </p>
        {detail && (
          <pre className="mt-6 max-w-full overflow-x-auto rounded-xl p-4 text-left text-xs" style={{ background: "var(--bg-card2)" }}>
            {detail}
          </pre>
        )}
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a href="/home" className="btn btn-primary px-6 py-3 text-sm">
            Back to home
          </a>
          {notFound ? (
            <a href="/projects" className="btn btn-secondary px-6 py-3 text-sm">
              See my projects
            </a>
          ) : (
            <button type="button" onClick={() => window.location.reload()} className="btn btn-secondary px-6 py-3 text-sm">
              Try again
            </button>
          )}
        </div>
      </main>
    </PageShell>
  );
}
