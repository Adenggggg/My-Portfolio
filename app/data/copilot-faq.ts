import { EARNED, UPCOMING } from "~/data/certificates";
import { PROJECTS } from "~/data/projects";
import { TECH_STACK } from "~/data/tech-stack";

export type Faq = {
  id: string;
  keywords: string[];
  answer: string;
  action?: { label: string; to: string };
};

const EMAIL = "franeadriane10@gmail.com";
const yearsActive = Math.max(0, new Date().getFullYear() - 2021);
const techNames = TECH_STACK.filter((t) => !t.learning).map((t) => t.name);
const learningNames = TECH_STACK.filter((t) => t.learning).map((t) => t.name);

const projectFaqs: Faq[] = PROJECTS.map((p) => ({
  id: `project-${p.title.toLowerCase().replace(/\s+/g, "-")}`,
  keywords: [p.title.toLowerCase(), ...p.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3)],
  answer:
    `**${p.title}** — ${p.category}\n${p.description}\n\n` +
    `Built with ${p.tags.join(", ")}.\n${p.caseStudy ? `- [Read the case study](${p.caseStudy})\n` : ""}- [Live site](${p.link})\n- [Source code](${p.github})`,
}));

export const FAQS: Faq[] = [
  {
    id: "about",
    keywords: ["who is", "what does", "tell me about adriane", "introduce", "background", "bio"],
    answer:
      "**Adriane Frane** is a UI/UX designer and full-stack developer from Bulacan, Philippines.\n\n" +
      "Adriane builds products that are not just functional but visually intentional — from the first Figma frame to the final deploy. On the side: video editing and drawing.",
  },
  {
    id: "adeng",
    keywords: ["adeng", "your name", "nickname", "who are you", "are you ai", "are you a bot"],
    answer:
      "I'm **Adeng** — that's Adriane's nickname, and also me! 👋\n\nI'm the little guy hiding in the corner of this site. I answer from Adriane's FAQ, so I'm not a real AI — but I try my best.",
  },
  {
    id: "services",
    keywords: ["services", "offer", "do you do", "can you do", "help with", "help me", "what can", "specialize", "hire", "website", "landing page"],
    answer:
      "Adriane can help with:\n" +
      "- **UI/UX design** — wireframes, flows and polished UI in Figma\n" +
      "- **Full-stack web apps** — React, TypeScript, Node, databases\n" +
      "- **Video editing** — commercials, travel highlights, cinematic edits\n" +
      "- **Illustration & graphics** — portraits, digital art, posters, infographics",
    action: { label: "Start a project", to: "/home#contact" },
  },
  {
    id: "availability",
    keywords: ["available", "availability", "freelance", "open to", "taking", "collaborat", "accepting"],
    answer: "Yes! Adriane is currently **open to freelance projects** and interesting collaborations. 🙌",
    action: { label: "Send a message", to: "/home#contact" },
  },
  {
    id: "stack",
    keywords: ["stack", "tech", "skills", "technolog", "languages", "tools", "framework", "strongest"],
    answer:
      "Most of Adriane's projects are built with **React + TypeScript**, backed by Node and SQL databases.\n\n" +
      `Full toolbox: ${techNames.join(", ")}.` +
      (learningNames.length > 0 ? `\n\nLearning: ${learningNames.join(", ")}.` : ""),
  },
  {
    id: "creative-tools",
    keywords: ["design tools", "editing software", "edit with", "software", "editing tools", "creative tools"],
    answer:
      "- **Design:** Figma, Photoshop, Illustrator\n" +
      "- **Video:** Premiere Pro, CapCut\n\n" +
      "For code, ask me about Adriane's tech stack.",
  },
  {
    id: "projects",
    keywords: ["projects", "project", "built", "apps", "portfolio", "made"],
    answer:
      "Here's what Adriane has built:\n" +
      PROJECTS.map((p) => `- **${p.title}** — ${p.category}`).join("\n") +
      "\n\nAsk me about any of them by name, or see them all on the [Projects page](/projects).",
  },
  ...projectFaqs,
  {
    id: "videos",
    keywords: ["video", "edit", "film", "cinematic", "commercial", "premiere", "capcut", "drone", "travel"],
    answer:
      "Adriane edits commercial ads, travel highlights and cinematic pieces — like **Bukid**, **Bec and Geri's**, **Rizal**, **VinciPH** and **Zambales**.\n\nWatch them on the [Videos page](/videos).",
  },
  {
    id: "designs",
    keywords: ["design", "art", "figma", "draw", "illustrat", "portrait", "poster", "infographic", "sketch", "graphic", "for design", "photoshop", "illustrator"],
    answer:
      "Adriane designs interfaces in Figma — you can explore the live design files on the Designs page — and also draws graphite portraits, digital art, posters and infographics.\n\nSee them on the [Designs page](/designs).",
  },
  {
    id: "certificates",
    keywords: ["certificate", "certification", "certified", "certs", "credential", "data engineer", "data analyst", "data engineering", "data analytics", "studying", "learning"],
    answer:
      "Adriane is working toward **data engineering and analytics**.\n\n" +
      (EARNED.length > 0 ? `Earned so far:\n${EARNED.map((c) => `- **${c.title}**`).join("\n")}\n\n` : "") +
      (UPCOMING.length > 0
        ? `On the study plan:\n${UPCOMING.map((c) => `- **${c.title}**${c.status === "studying" ? " (studying now)" : ""}`).join("\n")}\n\n`
        : "") +
      "Follow along on the [Certificates page](/certificates).",
  },
  {
    id: "contact",
    keywords: ["contact", "email", "reach", "message", "talk", "linkedin", "instagram", "facebook", "tiktok", "social", "get in touch"],
    answer:
      `The fastest way is the contact form, or email **${EMAIL}**.\n\n` +
      "- [LinkedIn](https://linkedin.com/in/frane-adriane)\n" +
      "- [GitHub](https://github.com/Adenggggg)\n" +
      "- [Instagram](https://instagram.com/_freyn.alvr)",
    action: { label: "Open contact form", to: "/home#contact" },
  },
  {
    id: "github",
    keywords: ["github", "repo", "source", "code", "open source"],
    answer: "All of Adriane's public code lives on [GitHub @Adenggggg](https://github.com/Adenggggg).",
  },
  {
    id: "location",
    keywords: ["where", "location", "based", "from", "philippines", "bulacan", "timezone", "time zone", "country"],
    answer: "Adriane is based in **Bulacan, Philippines** (GMT+8).",
  },
  {
    id: "experience",
    keywords: ["experience", "years", "how long", "since", "started"],
    answer: `Adriane has been designing and building since **2021** — that's ${yearsActive} years and counting.`,
  },
  {
    id: "pricing",
    keywords: ["price", "pricing", "rate", "cost", "budget", "charge", "fee", "quote", "how much"],
    answer:
      "It depends on the scope and timeline. Send the details through the contact form and Adriane will reply with a quote.",
    action: { label: "Ask for a quote", to: "/home#contact" },
  },
  {
    id: "response",
    keywords: ["reply", "response", "respond", "how fast", "how soon", "get back"],
    answer: "Adriane usually replies **within 24 hours**.",
  },
  {
    id: "secret",
    keywords: ["secret", "easter", "egg", "hidden", "cheat", "fun"],
    answer:
      "Okay, but you didn't hear it from me 🤫\n" +
      "- Press **↑ ↑ ↓ ↓ ← → ← → B A** anywhere\n" +
      "- Type the word **hire** (outside a text box)\n" +
      "- Poke the avatar on the home page… a lot",
  },
  {
    id: "greeting",
    keywords: ["hi", "hello", "hey", "yo", "sup", "good morning", "good evening", "kumusta"],
    answer: "Hey there! 👋 I'm Adeng. Ask me about Adriane's projects, skills, services, or how to get in touch.",
  },
  {
    id: "thanks",
    keywords: ["thanks", "thank you", "ty", "salamat", "cool", "nice", "awesome"],
    answer: "Anytime! 😄 If you'd like to work with Adriane, the contact form is the quickest way.",
    action: { label: "Open contact form", to: "/home#contact" },
  },
];

export const FALLBACK_ANSWER =
  "Hmm, that one's not in my notes yet 😅 Try asking about Adriane's **projects**, **tech stack**, **services**, **availability**, or **how to get in touch** — or email " +
  `**${EMAIL}** for anything else.`;

export const HELP_ANSWER =
  "**Tips**\n" +
  "- Ask in plain words, like *\"What does Adriane do?\"* or *\"Tell me about Timon\"*\n" +
  "- Click a suggestion under **Try asking**\n" +
  "- Tap **☰ All questions** (or type **/faq**) to see everything I know\n" +
  "- **/clear** starts over · **Esc** closes me";

const PAGE_QUESTIONS: Record<string, string[]> = {
  "/home": [
    "What does Adriane do?",
    "Is Adriane available for freelance?",
    "What's Adriane's tech stack?",
    "How can I contact Adriane?",
    "Tell me a secret",
  ],
  "/projects": [
    "What projects has Adriane built?",
    ...PROJECTS.slice(-2).reverse().map((p) => `Tell me about ${p.title}`),
    "What's Adriane's tech stack?",
    "Where's Adriane's GitHub?",
  ],
  "/videos": [
    "Does Adriane edit videos?",
    "What editing software does Adriane use?",
    "How much does a video edit cost?",
    "How can I contact Adriane?",
  ],
  "/designs": [
    "Can I see Adriane's art?",
    "What design tools does Adriane use?",
    "What services does Adriane offer?",
    "How can I contact Adriane?",
  ],
  "/certificates": [
    "What certificates is Adriane working on?",
    "What's Adriane's tech stack?",
    "What projects has Adriane built?",
    "How can I contact Adriane?",
  ],
};

export function questionsFor(pathname: string) {
  return PAGE_QUESTIONS[pathname] ?? PAGE_QUESTIONS["/home"];
}

const STOP = new Set(["what", "is", "the", "a", "an", "to", "of", "me", "about", "can", "how", "do", "does", "his", "her", "their", "i", "and"]);

export function findAnswer(question: string): Faq | null {
  const q = ` ${question.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ")} `;
  const words = new Set(q.trim().split(" ").filter((w) => !STOP.has(w)));
  let best: Faq | null = null;
  let bestScore = 0;

  for (const faq of FAQS) {
    let score = 0;
    for (const kw of faq.keywords) {
      if (kw.includes(" ")) {
        if (q.includes(` ${kw}`)) score += 3;
      } else if (words.has(kw)) {
        score += kw.length > 2 ? 2 : 1;
      } else if (kw.length > 4 && [...words].some((w) => w.startsWith(kw))) {
        score += 1;
      }
    }
    if (faq.id.startsWith("project-") && score > 0) score += 2;
    if (score > bestScore) {
      best = faq;
      bestScore = score;
    }
  }
  return best;
}
