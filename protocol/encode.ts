import { MORSE_MAP, normalizeMessage } from "./morse";
import type { EncodeResult, Signal, TimedSignal } from "./types";

export type EncodeTimings = {
  dotMs: number;
  dashMs: number;
  letterGapMs: number;
  wordGapMs: number;
};

export const DEFAULT_TIMINGS: EncodeTimings = {
  dotMs: 200,
  dashMs: 500,
  letterGapMs: 300,
  wordGapMs: 700,
};

export function encodeToTimedSignals(
  message: string,
  timings: EncodeTimings = DEFAULT_TIMINGS
): EncodeResult {
  const normalized = normalizeMessage(message);
  const signals: TimedSignal[] = [];

  for (const ch of normalized) {
    const code = MORSE_MAP[ch];
    if (!code) continue;

    // IMPORTANT: treat space as a word gap (avoid your current “space becomes dash” pitfall)
    if (ch === " ") {
      signals.push({ s: "SPACE", ms: timings.wordGapMs });
      continue;
    }

    for (const bit of code) {
      const s: Signal = bit === "•" ? "DOT" : "DASH";
      signals.push({ s, ms: s === "DOT" ? timings.dotMs : timings.dashMs });
    }

    signals.push({ s: "SPACE", ms: timings.letterGapMs });
  }

  return { message, signals };
}