import { seo } from "~/lib/seo";
import { PageShell } from "~/components/ui/PageShell";
import { Divider } from "~/components/ui/Divider";
import { bodyColor, CaseStudyFooter, CaseStudyHeader, Section, serif, Shot } from "~/components/ui/CaseStudy";

export const meta = () =>
  seo({
    title: "Saving Tracker case study — Adriane Frane",
    description:
      "How I built a savings tracker for a group putting in ₱100 a week for a Christmas party, and what changed once real money was in it.",
    path: "/projects/saving-tracker",
  });

const FACTS = [
  { label: "Type", value: "App for a private group" },
  { label: "Role", value: "Solo design and development" },
  { label: "When", value: "Jul to Oct 2026" },
  { label: "Built with", value: "React Router, TypeScript, PostgreSQL" },
];

export default function SavingTrackerCaseStudy() {
  return (
    <PageShell showSecondGlow>
      <article className="pb-24 pt-36">
        <CaseStudyHeader
          title="Saving Tracker"
          intro="A group of friends, ₱100 a week each, and one Christmas party to pay for. I built the app that keeps track of who has paid."
          facts={FACTS}
        />

        <Shot
          className="enter enter-2 mt-14"
          src="/case-studies/saving-tracker/dashboard.webp"
          width={1920}
          height={1642}
          alt="The Saving Tracker dashboard in week 11 of 24. It shows ₱6,400 saved out of ₱14,400, a planned budget for food, venue and gifts, and a list of members marked paid, pending or three weeks behind."
          caption="The dashboard, with made-up names and amounts. The real one belongs to the group."
        />

        <Section title="₱100 is easy. Remembering who paid isn't.">
          <p>
            Saving ₱100 a week doesn&apos;t sound like something that needs an app. But multiply it by a whole group and 24
            weeks, and the questions pile up. Who has paid this week? Who missed the last one? How much do we have now?
          </p>
          <p>
            I wanted anyone in the group to open one page and get those answers without having to ask. So the dashboard
            starts with the total, then how far we are from the goal, then every member&apos;s status for the week.
          </p>
          <p>
            The app doesn&apos;t hold any money. Members scan a QR code and pay through GCash, Maya or their bank, and the
            payment gets marked in the tracker. When someone turns to “Paid”, they get a bit of confetti. It&apos;s a party
            fund, after all.
          </p>
        </Section>

        <Divider />

        <div className="mx-auto grid max-w-4xl items-center gap-10 py-12 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-16">
          <Shot
            className="mx-auto w-full max-w-72"
            src="/case-studies/saving-tracker/catch-up-mobile.webp"
            width={780}
            height={1688}
            alt="The Catch Up window on a phone. Three missed weeks are ticked at ₱100 each, with a total of ₱300 and a separate button to pay the full balance."
            caption="Three missed weeks, settled in one go. Sample data again."
          />
          <div data-reveal>
            <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl" style={serif}>
              People don&apos;t pay in neat weekly rows
            </h2>
            <div className="mt-6 space-y-5 text-base leading-[1.85]" style={{ color: bodyColor }}>
              <p>
                My first version had one “Mark Paid” button, and it only worked for the current week. That&apos;s fine if
                everyone pays on time, every time.
              </p>
              <p>
                It had no answer for someone who missed three weeks, or someone who wanted to pay ahead. So I added a Catch Up
                window. It lists the weeks you owe, already ticked, and adds up the total for you.
              </p>
              <p>
                I kept coming back to this one window. First it handled missed weeks, then paying
                in advance, then settling the whole balance at once.
              </p>
            </div>
          </div>
        </div>

        <Divider />

        <Section title="With shared money, “who did that?” matters">
          <p>
            At first there was no login. Anyone with the link could mark a payment. That was quick to build, but not something
            you want when the numbers stand for other people&apos;s money.
          </p>
          <p>Over one weekend in August, I added three things:</p>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              <strong style={{ color: "var(--text-1)" }}>A login without passwords.</strong> You type your email and get a
              link that works once and expires in 15 minutes. Only registered members can change anything.
            </li>
            <li>
              <strong style={{ color: "var(--text-1)" }}>An activity log.</strong> Every payment, reminder and settings change
              is saved with the name of the person who did it.
            </li>
            <li>
              <strong style={{ color: "var(--text-1)" }}>An undo button.</strong> Tapping the wrong name shouldn&apos;t be a
              big deal. The undo goes in the log too, so a payment never just disappears.
            </li>
          </ul>
        </Section>

        <Shot
          className="mx-auto max-w-4xl pb-12"
          src="/case-studies/saving-tracker/activity-log.webp"
          width={1920}
          height={900}
          alt="The activity log. Each line says who did something, what they did, and when, including a payment that was recorded and then undone a minute later."
          caption="A payment marked by mistake and undone a minute later. Both stay in the log. (Made-up names.)"
        />

        <Divider />

        <Section title="The week that started at 8 in the morning">
          <p>
            The app decides who&apos;s “pending” based on the current week, so it has to know when a new week begins. Mine was
            getting that wrong.
          </p>
          <p>
            I was asking the server for the date, and the server runs on UTC, eight hours behind the Philippines. At midnight
            here, the app still thought it was yesterday. On the first day of a new week, it would keep showing last week
            until 8 AM.
          </p>
          <p>
            The fix was only a few lines: work out the week in Philippine time, wherever the server is. It&apos;s a small bug,
            but if someone has paid and the app says they haven&apos;t, they stop trusting the app.
          </p>
        </Section>

        <Divider />

        <Section title="What's still missing">
          <p>
            Reminders go out by email and as phone or browser notifications, but someone still has to press the button. I&apos;d
            like them to send on their own. The app also can&apos;t confirm that a payment really arrived, so a person has to
            check that before marking it.
          </p>
          <p>
            And it&apos;s built for one group. The start date and the 24 weeks are written into the code, so a second group
            would need more than a new name.
          </p>
          <p>
            What I took from it: the total was the easy part. Most of the work was in the messy bits, like late payments,
            early payments and wrong taps. That&apos;s what makes it usable by real people.
          </p>
          <p>The party hasn&apos;t happened yet. The group is still saving, ₱100 at a time.</p>
        </Section>

        <CaseStudyFooter github="https://github.com/Adenggggg/Saving-Tracker" />
      </article>
    </PageShell>
  );
}
