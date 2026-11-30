import { useEffect, useState } from "react";

export type SoundKind = "tick" | "pop" | "chime" | "boing";

const STORAGE_KEY = "sound";
const CHANGE_EVENT = "sound-change";

let ctx: AudioContext | null = null;

function audio(create: boolean) {
  if (typeof window === "undefined") return null;
  if (!ctx && create) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx?.state === "suspended" && create) void ctx.resume();
  return ctx;
}

export function isMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? "off" : "on");
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** A single enveloped oscillator note. */
function tone(
  ac: AudioContext,
  { type = "sine", from, to = from, start = 0, duration, volume }: {
    type?: OscillatorType; from: number; to?: number; start?: number; duration: number; volume: number;
  }
) {
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export function playSound(kind: SoundKind, { fromGesture = true } = {}) {
  if (isMuted()) return;
  const ac = audio(fromGesture);
  if (!ac || ac.state !== "running" && !fromGesture) return;

  switch (kind) {
    case "tick": // soft click for regular buttons & links
      tone(ac, { type: "triangle", from: 1800, to: 1100, duration: 0.045, volume: 0.05 });
      break;
    case "pop": // rounder pop for primary buttons
      tone(ac, { type: "sine", from: 720, to: 320, duration: 0.09, volume: 0.09 });
      tone(ac, { type: "triangle", from: 1500, to: 900, duration: 0.03, volume: 0.03 });
      break;
    case "chime": // little success arpeggio (Konami code)
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(ac, { type: "triangle", from: f, start: i * 0.08, duration: 0.35, volume: 0.06 })
      );
      break;
    case "boing": // Adeng jumping out
      tone(ac, { type: "sine", from: 180, to: 620, duration: 0.18, volume: 0.08 });
      tone(ac, { type: "sine", from: 620, to: 420, start: 0.16, duration: 0.14, volume: 0.05 });
      break;
  }
}

/** React hook for the mute toggle. */
export function useSoundEnabled() {
  const [enabled, setEnabled] = useState(true);
  useEffect(() => {
    const sync = () => setEnabled(!isMuted());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return [enabled, (on: boolean) => setMuted(!on)] as const;
}

/** Site-wide click sounds: primary buttons "pop", everything else clickable "ticks". */
export function useClickSounds() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(
        "button, a[href], [role='button'], [role='tab'], summary"
      ) as HTMLElement | null;
      if (!el || el.closest("[data-no-sound]") || (el as HTMLButtonElement).disabled) return;
      playSound(el.classList.contains("btn-primary") ? "pop" : "tick");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
}
