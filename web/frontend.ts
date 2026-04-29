/// <reference lib="dom" />
import type { EncodeResult, Signal } from "../protocol/types";

const hourHand = document.getElementById("hourHand") as HTMLDivElement;
const minuteHand = document.getElementById("minuteHand") as HTMLDivElement;
const secondHand = document.getElementById("secondHand") as HTMLDivElement;
const secondsHandBar = secondHand.querySelector(".hand__bar") as HTMLDivElement;
const hourNumerals = document.getElementById("hourNumerals") as HTMLDivElement;

const messageOut = document.getElementById("messageOut")!;
const signalOut = document.getElementById("signalOut")!;
const streamOut = document.getElementById("streamOut")!;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let playing = false;

const HARDCODED_MESSAGE =
  "Here is the missing variable for the gravity equation. Use this to save humanity.";

function setHandRotation(el: HTMLElement, degrees: number) {
  el.style.transform = `translate(-50%, -100%) rotate(${degrees}deg)`;
}

function updateClockHands(now = new Date()) {
  const ms = now.getMilliseconds();
  const s = now.getSeconds() + ms / 1000;
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  // 0deg points to 12 o'clock.
  // Seconds hand is hijacked for signaling, so it stays fixed between 6 and 7.
  // (6 = 180deg, 7 = 210deg) -> park at 195deg.
  setHandRotation(secondHand, 195);
  setHandRotation(minuteHand, m * 6);
  setHandRotation(hourHand, h * 30);
}

function startClockLoop() {
  const loop = () => {
    updateClockHands();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function buildNumerals() {
  hourNumerals.replaceChildren();
  for (let i = 1; i <= 12; i++) {
    const n = document.createElement("div");
    n.className = "hourNumeral";
    n.textContent = String(i);
    // i=12 should be at 0deg (12 o'clock)
    n.style.setProperty("--i", String(i % 12));
    hourNumerals.appendChild(n);
  }
}

function symbolFor(s: Signal) {
  return s === "DOT" ? "•" : s === "DASH" ? "—" : " ";
}

function tickFor(signal: Signal) {
  const base = signal === "DOT" ? 10 : signal === "DASH" ? 18 : 6;
  const jitter = (Math.random() - 0.5) * 2;
  const deg = base + jitter;

  // The seconds hand is the signaling hand.
  // We animate the inner bar so the outer hand can keep real-time rotation.
  secondsHandBar.animate(
    [
      { transform: `rotate(0deg)` },
      { transform: `rotate(${deg}deg)` },
      { transform: `rotate(0deg)` },
    ],
    { duration: 140, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

async function encodeViaApi(message: string): Promise<EncodeResult> {
  console.log("Encoding message:", message);
  const res = await fetch(`/api/encode?msg=${encodeURIComponent(message)}`);
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as EncodeResult;
}

async function play(encoded: EncodeResult) {
  playing = true;

  // reset the stream display for this broadcast
  streamOut.textContent =
  "--- TESSERACT ACTIVE ---\n" +
  "Broadcasting Quantum Data to Murph's Room...\n\n";

  while (playing) {
    for (const { s, ms } of encoded.signals) {
      const sym = symbolFor(s);

      signalOut.textContent = sym;
      streamOut.textContent += sym;   // <- this is the “whole sequence” stream
      tickFor(s);

      // optional: keep the newest output in view if using <pre>
      // streamOut.scrollTop = streamOut.scrollHeight;

      await sleep(ms);
      if (!playing) return;
    }

    // like index.ts
    streamOut.textContent += "  [SIGNAL REPEAT]  ";
    signalOut.textContent = "[repeat]";
    await sleep(600);
  }
}

(async () => {
  buildNumerals();
  startClockLoop();
  messageOut.textContent = HARDCODED_MESSAGE;
  const encoded = await encodeViaApi(HARDCODED_MESSAGE);
  play(encoded);
})();