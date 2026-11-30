import { Fragment, useEffect, useRef, useState } from "react";
import {
  FALLBACK_ANSWER,
  HELP_ANSWER,
  findAnswer,
  questionsFor,
  type Faq,
} from "~/data/copilot-faq";
import { useLocation } from "react-router";
import { useSmoothNav } from "~/lib/smooth-nav";
import { playSound } from "~/lib/sound";

type Message = {
  id: number;
  from: "user" | "bot";
  text: string;
  action?: Faq["action"];
  /** Clickable follow-up questions (used by "All questions") */
  questions?: string[];
};

const ASCII_TITLE = ` █████╗ ██████╗ ███████╗███╗   ██╗ ██████╗
██╔══██╗██╔══██╗██╔════╝████╗  ██║██╔════╝
███████║██║  ██║█████╗  ██╔██╗ ██║██║  ███╗
██╔══██║██║  ██║██╔══╝  ██║╚██╗██║██║   ██║
██║  ██║██████╔╝███████╗██║ ╚████║╚██████╔╝
╚═╝  ╚═╝╚═════╝ ╚══════╝╚═╝  ╚═══╝ ╚═════╝`;

const ALL_QUESTIONS = "All questions";

const SECRET_PROMPT = "Want me to tell you a secret?";

// What Adeng shouts when he jumps out (one per page visit)
const POP_LINES = ["Boo! 👀", "Surprise! Need a hand?", "Psst… want to know a secret?", "Hey! Ask me anything 👋"];

/** Renders **bold**, *italic*, [links](url), "- " bullets and newlines. */
function RichText({ text, onInternalLink }: { text: string; onInternalLink: (to: string) => (e: React.MouseEvent) => void }) {
  const renderInline = (line: string) =>
    line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
      if (part.startsWith("**")) return <strong key={i} style={{ color: "var(--text-1)" }}>{part.slice(2, -2)}</strong>;
      if (part.startsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        const [, label, href] = link;
        const internal = href.startsWith("/");
        return (
          <a
            key={i}
            href={href}
            target={internal ? undefined : "_blank"}
            rel={internal ? undefined : "noreferrer"}
            onClick={internal ? onInternalLink(href) : undefined}
            className="underline decoration-1 underline-offset-2 transition-colors"
            style={{ color: "var(--brand)" }}
          >
            {label}
          </a>
        );
      }
      return <Fragment key={i}>{part}</Fragment>;
    });

  return (
    <div className="space-y-1">
      {text.split("\n").map((line, i) =>
        line.startsWith("- ") ? (
          <div key={i} className="flex gap-2 pl-1">
            <span style={{ color: "var(--brand)" }}>›</span>
            <span>{renderInline(line.slice(2))}</span>
          </div>
        ) : line === "" ? (
          <div key={i} className="h-1.5" />
        ) : (
          <p key={i}>{renderInline(line)}</p>
        )
      )}
    </div>
  );
}

export function Copilot() {
  const [open, setOpen] = useState(false);
  const [popped, setPopped] = useState(false); // Adeng is out of hiding (stays out until the page changes)
  const [bubble, setBubble] = useState(false);
  const [popLine, setPopLine] = useState(POP_LINES[0]);
  const pops = useRef(0);
  const { pathname } = useLocation();
  const questions = questionsFor(pathname);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const nextId = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const go = useSmoothNav();

  // Each page: start hidden, then suddenly jump out once and stay until the visitor leaves the page
  useEffect(() => {
    setPopped(false);
    setBubble(false);
    const timers = [
      window.setTimeout(() => {
        setPopLine(POP_LINES[pops.current++ % POP_LINES.length]);
        setPopped(true);
        setBubble(true);
        playSound("boing", { fromGesture: false });
      }, pops.current === 0 ? 4000 : 2500),
    ];
    return () => timers.forEach(clearTimeout);
  }, [pathname]);

  // The speech bubble only lingers for a few seconds after each appearance
  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => setBubble(false), 5000);
    return () => clearTimeout(t);
  }, [bubble]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const askedQuestions = new Set(messages.filter((m) => m.from === "user").map((m) => m.text));

  const push = (m: Omit<Message, "id">) => setMessages((ms) => [...ms, { ...m, id: nextId.current++ }]);

  const ask = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setInput("");

    if (text === "/clear") {
      setMessages([]);
      return;
    }
    if (text === ALL_QUESTIONS || text === "/faq") {
      push({ from: "user", text: "Show me all the questions" });
      push({ from: "bot", text: "Here's everything you can ask me — tap one:", questions });
      return;
    }
    push({ from: "user", text });

    const faq = text === "/help" ? null : findAnswer(text);
    const answer = text === "/help" ? HELP_ANSWER : faq?.answer ?? FALLBACK_ANSWER;
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      push({ from: "bot", text: answer, action: faq?.action });
    }, 450 + Math.min(900, answer.length * 4));
  };

  const followLink = (to: string) => (e: React.MouseEvent) => {
    setOpen(false);
    go(to)(e);
  };

  return (
    <>
      {/* ── Adeng (hidden, then jumps out and stays) ── */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => setBubble(true)}
        onMouseLeave={() => setBubble(false)}
        onFocus={() => setBubble(true)}
        onBlur={() => setBubble(false)}
        tabIndex={popped && !open ? 0 : -1}
        aria-hidden={!popped || open}
        aria-label="Open Adeng CoPilot"
        className={`fixed bottom-0 right-3 z-[55] w-20 md:right-6 md:w-24 ${
          popped && !open
            ? "translate-y-[10%] transition-transform duration-500 ease-[cubic-bezier(.34,1.9,.64,1)]"
            : "pointer-events-none translate-y-[110%] transition-transform duration-300 ease-in"
        }`}
      >
        {/* Speech bubble */}
        <span
          className={`pointer-events-none absolute bottom-[78%] right-[70%] whitespace-nowrap rounded-2xl rounded-br-sm px-3 py-2 text-xs font-semibold shadow-lg transition-all duration-300 ${
            bubble && popped && !open ? "translate-y-0 scale-100 opacity-100 delay-200" : "translate-y-2 scale-90 opacity-0"
          }`}
          style={{ border: "1px solid var(--border-hov)", background: "var(--bg-card)", color: "var(--text-1)" }}
        >
          {popLine}
        </span>
        <img
          key={popped && !open ? `up-${pathname}` : "down"}
          src="/copilot/adeng.webp"
          alt=""
          width={96}
          height={142}
          draggable={false}
          className={`w-full select-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:-translate-y-1 ${
            popped && !open ? "adeng-jump" : ""
          }`}
        />
      </button>

      {/* ── Chat panel ── */}
      {open && (
        <div
          role="dialog"
          aria-label="Adeng CoPilot"
          className="fixed bottom-3 right-3 z-[58] flex h-[min(640px,calc(100dvh-5rem))] w-[min(400px,calc(100vw-1.5rem))] origin-bottom-right flex-col overflow-hidden rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-300 md:bottom-6 md:right-6"
          style={{ border: "1px solid var(--border-hov)", background: "var(--bg-card)", color: "var(--text-2)" }}
        >
          {/* Header */}
          <div className="flex items-center gap-2.5 px-4 py-3" style={{ borderBottom: "1px solid var(--border-col)" }}>
            <span className="text-lg leading-none" style={{ color: "var(--brand)" }}>✻</span>
            <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
              Adeng CoPilot
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover-text-1"
              style={{ color: "var(--text-3)" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Scrollable body */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-4 pt-3 text-sm leading-relaxed">
            <div className="flex flex-col items-center">
              <img src="/copilot/adeng.webp" alt="" className="h-14 w-auto drop-shadow-md" />
              <pre
                aria-label="Adeng"
                className="adeng-title text-gradient mt-3 text-[7.5px] leading-[1.05]"
                style={{ fontFamily: "Consolas, 'Cascadia Mono', Menlo, 'DejaVu Sans Mono', monospace" }}
              >
                {ASCII_TITLE}
              </pre>
              <button
                type="button"
                onClick={() => ask("Tell me a secret")}
                className="relative mt-3 rounded-2xl px-4 py-2 text-sm font-semibold transition-transform hover:-translate-y-0.5"
                style={{
                  border: "1px solid color-mix(in srgb, var(--brand) 55%, transparent)",
                  background: "color-mix(in srgb, var(--brand) 12%, var(--bg-card))",
                  color: "var(--text-1)",
                }}
              >
                <span
                  aria-hidden
                  className="absolute -top-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45"
                  style={{
                    borderLeft: "1px solid color-mix(in srgb, var(--brand) 55%, transparent)",
                    borderTop: "1px solid color-mix(in srgb, var(--brand) 55%, transparent)",
                    background: "color-mix(in srgb, var(--brand) 12%, var(--bg-card))",
                  }}
                />
                {SECRET_PROMPT}
              </button>
            </div>

            {/* Intro */}
            <div
              className="mt-4 rounded-xl p-4"
              style={{ border: "1px solid color-mix(in srgb, var(--brand) 45%, transparent)" }}
            >
              <p className="font-semibold" style={{ color: "var(--text-1)" }}>
                <span style={{ color: "var(--brand)" }}>✻</span> Hi, I&apos;m Adeng, Adriane&apos;s sidekick.
              </p>
              <p className="mt-1.5">
                Ask me about Adriane&apos;s projects, skills, services, or how to get in touch. I answer from a list
                of FAQs, so I might not know everything — for anything important, email Adriane.
              </p>
              <p className="mt-3 font-mono text-xs" style={{ color: "var(--text-3)" }}>
                /help for tips · /clear to start over
              </p>
            </div>

            {/* Suggestions (until the conversation starts) */}
            {messages.length === 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-1)" }}>
                  Try asking
                </p>
                <ul className="mt-2">
                  {questions.slice(0, 4).map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onClick={() => ask(s)}
                        className="group/s flex w-full items-center gap-2 rounded-lg py-2 text-left font-mono text-[13px] transition-colors hover-text-1"
                        style={{ color: "var(--text-2)" }}
                      >
                        <span className="transition-transform group-hover/s:translate-x-0.5" style={{ color: "var(--brand)" }}>
                          &gt;
                        </span>
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Conversation */}
            <div className="mt-4 flex flex-col gap-3">
              {messages.map((m) =>
                m.from === "user" ? (
                  <div
                    key={m.id}
                    className="ml-8 self-end whitespace-pre-wrap rounded-2xl rounded-br-sm px-3.5 py-2 animate-in fade-in slide-in-from-bottom-1 duration-200"
                    style={{ background: "var(--btn-bg)", color: "var(--btn-text)" }}
                  >
                    {m.text}
                  </div>
                ) : (
                  <div key={m.id} className="mr-4 flex gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300">
                    <span className="mt-0.5 shrink-0" style={{ color: "var(--brand)" }}>✻</span>
                    <div className="min-w-0">
                      <RichText text={m.text} onInternalLink={followLink} />
                      {m.questions && (
                        <ul className="mt-2">
                          {m.questions.map((q) => (
                            <li key={q}>
                              <button
                                type="button"
                                onClick={() => ask(q)}
                                className="group/q flex w-full items-center gap-2 rounded-lg py-1.5 text-left font-mono text-[12.5px] transition-colors hover-text-1"
                                style={{ color: "var(--text-2)" }}
                              >
                                <span className="transition-transform group-hover/q:translate-x-0.5" style={{ color: "var(--brand)" }}>
                                  &gt;
                                </span>
                                {q}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      {m.action && (
                        <a
                          href={m.action.to}
                          onClick={followLink(m.action.to)}
                          className="btn btn-secondary mt-3 px-3.5 py-1.5 text-xs"
                        >
                          {m.action.label}
                          <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 8h10M9 4l4 4-4 4" />
                          </svg>
                        </a>
                      )}
                    </div>
                  </div>
                )
              )}
              {typing && (
                <div className="flex items-center gap-2" aria-label="Adeng is typing">
                  <span style={{ color: "var(--brand)" }}>✻</span>
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 animate-bounce rounded-full"
                        style={{ background: "var(--text-3)", animationDelay: `${i * 120}ms` }}
                      />
                    ))}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Input */}
          <div className="px-3 pb-2 pt-1">
            {/* Quick questions — keep the other FAQs one tap away once the chat has started */}
            {messages.length > 0 && (
              <div className="chip-row -mx-3 mb-2 flex gap-2 overflow-x-auto px-3 pb-1 pt-1">
                {[ALL_QUESTIONS, ...questions.filter((q) => !askedQuestions.has(q))].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => ask(q)}
                    disabled={typing}
                    className="shrink-0 rounded-full px-3 py-1.5 text-xs transition-all hover:-translate-y-px disabled:opacity-50"
                    style={
                      q === ALL_QUESTIONS
                        ? { border: "1px solid var(--btn-bg)", background: "var(--btn-bg)", color: "var(--btn-text)" }
                        : { border: "1px solid var(--border-col)", background: "var(--bg-card2)", color: "var(--text-2)" }
                    }
                  >
                    {q === ALL_QUESTIONS ? "☰ All questions" : q}
                  </button>
                ))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="field rounded-xl px-3 pb-2 pt-2.5"
              style={{ border: "1px solid var(--border-col)", background: "var(--bg-card2)" }}
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                placeholder="Ask Adeng anything about Adriane…"
                aria-label="Message Adeng"
                className="max-h-24 w-full resize-none bg-transparent text-sm focus:outline-none"
                style={{ color: "var(--text-1)", fieldSizing: "content" } as React.CSSProperties}
              />
              <div className="mt-1 flex items-center gap-2 font-mono text-[11px]" style={{ color: "var(--text-3)" }}>
                <span>⏎ send · ⇧⏎ new line</span>
                <span className="ml-auto">faq-mode</span>
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Send"
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-all disabled:opacity-40"
                  style={{ background: "var(--btn-bg)", color: "var(--btn-text)" }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                </button>
              </div>
            </form>
            <p className="mt-2 px-1 text-[11px]" style={{ color: "var(--text-4)" }}>
              Adeng answers from Adriane&apos;s FAQ, so it might not know everything.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
