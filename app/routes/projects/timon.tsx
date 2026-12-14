import { Link } from "react-router";
import { seo } from "~/lib/seo";
import { useSmoothNav } from "~/lib/smooth-nav";
import { PageShell } from "~/components/ui/PageShell";
import { Divider } from "~/components/ui/Divider";

export const meta = () =>
  seo({
    title: "Timon case study — Adriane Frane",
    description:
      "How I designed and built Timon, a personal command center that looks at my tasks and my calendar and tells me what to do next.",
    path: "/projects/timon",
  });

const FACTS = [
  { label: "Type", value: "Personal project" },
  { label: "Role", value: "Design and development" },
  { label: "When", value: "Aug to Dec 2026" },
  { label: "Built with", value: "React, TypeScript, Supabase" },
];

const serif = { fontFamily: "'Playfair Display', 'Didot', Georgia, serif", color: "var(--text-1)" };
const bodyColor = "color-mix(in srgb, var(--text-1) 80%, transparent)";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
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

function Shot({ src, alt, width, height, caption, className = "" }: {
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

export default function TimonCaseStudy() {
  const go = useSmoothNav();

  return (
    <PageShell showSecondGlow>
      <article className="pb-24 pt-36">
        <header className="enter enter-1 mx-auto max-w-2xl">
          <Link to="/projects" className="text-sm underline-offset-4 hover:underline" style={{ color: "var(--text-2)" }}>
            ← All projects
          </Link>
          <h1 className="mt-8 text-5xl font-bold tracking-tight md:text-7xl" style={serif}>
            Timon
          </h1>
          <p className="mt-5 text-xl leading-relaxed md:text-2xl" style={{ color: bodyColor }}>
            I had plenty of places to check and no clear place to start. So I built an app that answers one question: what
            should I do next?
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {FACTS.map((f) => (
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

        <Shot
          className="enter enter-2 mt-14"
          src="/case-studies/timon/focus.webp"
          width={1920}
          height={1200}
          alt="Timon's Focus screen. The Up next card suggests a 30 minute task because there is a meeting in 45 minutes. A side panel shows today's meetings and a suggested plan."
          caption="The Focus screen, shown with sample data. My real one has my actual inbox in it, so you don't get to see that."
        />

        <Section title="Too many tabs, not enough direction">
          <p>
            Email in one tab. Calendar in another. Tasks somewhere else. Each one is fine by itself, but none of them knows
            about the others. You can spend a whole morning checking things and still not know what to work on.
          </p>
          <p>
            <em>Timon</em> is the Filipino word for a boat&apos;s helm or rudder. That became the idea behind the whole app. It
            doesn&apos;t need to do the work for me. It just needs to keep me pointed the right way.
          </p>
        </Section>

        <Divider />

        <Section title="A to-do list doesn't know you have a meeting">
          <p>
            My first version sorted tasks by due date and priority. Sensible, but it had a blind spot. If the top task needs
            two hours and you have a call in 45 minutes, “start at the top” is bad advice.
          </p>
          <p>
            So I gave tasks a rough time estimate and connected Google Calendar. Now Timon picks the most urgent task that{" "}
            <strong style={{ color: "var(--text-1)" }}>fits the time you have</strong>. In the screenshot above, the homepage
            layout is just as urgent, but it needs two hours. Timon suggests sending the menu photos first, then tells you the
            layout can wait for the 11:30 gap.
          </p>
          <p>
            There&apos;s no AI making that call. It&apos;s a small set of rules, and the app shows its reason in plain
            words. If it suggests something odd, I can see why.
          </p>
        </Section>

        <div className="mx-auto grid max-w-4xl items-center gap-10 py-12 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-16">
          <Shot
            className="mx-auto w-full max-w-72"
            src="/case-studies/timon/focus-mobile.webp"
            width={780}
            height={1688}
            alt="Timon's Focus screen on a phone, with the suggested task first and the rest of the list below."
            caption="On a phone, the next task still comes first. Sample data again."
          />
          <div data-reveal>
            <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl" style={serif}>
              One thing at the top
            </h2>
            <div className="mt-6 space-y-5 text-base leading-[1.85]" style={{ color: bodyColor }}>
              <p>
                The Focus page could easily have become a dashboard full of charts. Instead, one task gets the biggest card and
                everything else stays quieter.
              </p>
              <p>
                Related emails sit right under the task, so you don&apos;t have to go looking for them. Mark it done or snooze it,
                and the next one moves up.
              </p>
              <p>
                If I&apos;d rather not open the app at all, Timon can email me a short morning brief with the day&apos;s meetings,
                what&apos;s due and who&apos;s waiting on me.
              </p>
            </div>
          </div>
        </div>

        <Divider />

        <Section title="It reads my inbox, so it had to be careful">
          <p>
            Connecting an app to your email is a big ask, even when you made the app. I kept its access as small as I could.
          </p>
          <ul className="list-disc space-y-3 pl-5">
            <li>It can read Gmail, but it can&apos;t delete or change anything there.</li>
            <li>Sending is a separate permission, used only for the morning brief I send to myself.</li>
            <li>Calendar events are loaded when needed and never saved to the database.</li>
            <li>The key that keeps Gmail connected is encrypted and never reaches the browser.</li>
          </ul>
          <p>
            Sign-ups are closed too, and not just by hiding the button. The database itself turns away any account I
            haven&apos;t approved. That&apos;s why the live link only shows you a login page.
          </p>
        </Section>

        <Divider />

        <Section title="The button I had to delete">
          <p>
            Early on, I added a “Reset demo data” button. It was handy for testing: one click and all the sample projects came
            back.
          </p>
          <p>
            Then Timon started holding real projects, and that same button could wipe all of them. So I removed it, along with
            the database function behind it. It was a good reminder that something helpful in a demo can be dangerous in a real
            product.
          </p>
        </Section>

        <Divider />

        <Section title="What's still missing">
          <p>
            Timon isn&apos;t finished. The Messages page is designed, but it isn&apos;t connected to Slack or any other chat app
            yet. Google also makes me reconnect my account every seven days, because the app is still in testing mode with
            them. For an app with one user, I can live with that.
          </p>
          <p>
            The biggest thing I took from it: showing people more information is easy. Helping them decide what to do with it is
            the real design work.
          </p>
        </Section>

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
              href="https://github.com/Adenggggg/Timon"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary px-6 py-3 text-sm"
            >
              See the code
            </a>
          </div>
        </footer>
      </article>
    </PageShell>
  );
}
