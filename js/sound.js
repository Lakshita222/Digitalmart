/**
 * sound.js
 * --------
 * Plays a little "cha-ching" jingle on checkout using the Web Audio API.
 * No mp3/wav files are needed, so the project has zero external asset
 * dependencies and works completely offline.
 */

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  }
  // Browsers suspend audio until a user gesture — this call is always
  // triggered from a click, so resume is safe here.
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playNote(ctx, freq, startTime, duration, type = "triangle", gain = 0.18) {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;

  gainNode.gain.setValueAtTime(0, startTime);
  gainNode.gain.linearRampToValueAtTime(gain, startTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function playJingle() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    // A short ascending "cha-ching" style jingle: C5 - E5 - G5 - C6
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      playNote(ctx, freq, now + i * 0.09, 0.35, "triangle", 0.16);
    });
    // A bright top sparkle note
    playNote(ctx, 1568.0, now + 0.34, 0.5, "sine", 0.12);
  } catch (err) {
    // Autoplay / audio restrictions should never break the checkout flow
    console.warn("Audio unavailable:", err);
  }
}
