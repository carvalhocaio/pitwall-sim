let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq: number, durationSec: number, delaySec = 0, gainVal = 0.05): void {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

export function playRadioChime(
  kind: "radio" | "sc" | "box" | "finish" | "lightOn" | "lightsOut",
): void {
  if (kind === "lightOn") {
    playTone(440, 0.08, 0, 0.045);
  } else if (kind === "lightsOut") {
    playTone(880, 0.09, 0, 0.06);
    playTone(1175, 0.16, 0.07, 0.06);
  } else if (kind === "sc") {
    playTone(880, 0.12, 0, 0.06);
    playTone(660, 0.16, 0.14, 0.06);
  } else if (kind === "box") {
    playTone(1046, 0.07, 0, 0.05);
    playTone(1318, 0.09, 0.08, 0.05);
  } else if (kind === "finish") {
    playTone(587, 0.11, 0, 0.05);
    playTone(784, 0.11, 0.12, 0.05);
    playTone(1046, 0.22, 0.24, 0.06);
  } else {
    playTone(960, 0.06, 0, 0.035);
    playTone(1180, 0.06, 0.07, 0.03);
  }
}
