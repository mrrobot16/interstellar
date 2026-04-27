import type { EncodeResult, Signal } from "../protocol/types";

const hand = document.getElementById("hand") as HTMLDivElement;
const form = document.getElementById("form") as HTMLFormElement;
const msgInput = document.getElementById("msg") as HTMLInputElement;

const messageOut = document.getElementById("messageOut")!;
const signalOut = document.getElementById("signalOut")!;
const streamOut = document.getElementById("streamOut")!;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let playing = false;

function symbolFor(s: Signal) {
  return s === "DOT" ? "•" : s === "DASH" ? "—" : " ";
}

function tickFor(signal: Signal) {
  const base = signal === "DOT" ? 10 : signal === "DASH" ? 18 : 6;
  const jitter = (Math.random() - 0.5) * 2;
  const deg = base + jitter;

  hand.animate(
    [
      { transform: `translate(-50%, -92%) rotate(0deg)` },
      { transform: `translate(-50%, -92%) rotate(${deg}deg)` },
      { transform: `translate(-50%, -92%) rotate(0deg)` },
    ],
    { duration: 140, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

async function encodeViaApi(message: string): Promise<EncodeResult> {
  const res = await fetch(`/api/encode?msg=${encodeURIComponent(message)}`);
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as EncodeResult;
}

async function play(encoded: EncodeResult) {
  playing = true;
  messageOut.textContent = encoded.message;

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

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  playing = false;

  const message = msgInput.value.trim() || "5.22, 0.18, 9.81";
  const encoded = await encodeViaApi(message);
  play(encoded);
});

(async () => {
  const encoded = await encodeViaApi("5.22, 0.18, 9.81");
  play(encoded);
})();