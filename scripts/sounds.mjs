// Synthesises the two UI sounds (soft tick + ambient pad) as small mono WAV files.
import { writeFileSync } from "node:fs";
function wav(samples, rate) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write("WAVE", 8);
  b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => b.writeInt16LE(Math.max(-1, Math.min(1, s)) * 32767, 44 + i * 2));
  return b;
}
const r1 = 44100, tick = [];
for (let i = 0; i < r1 * 0.09; i++) { const t = i / r1; tick.push(Math.sin(2 * Math.PI * 2100 * t) * Math.exp(-t * 70) * 0.5 + Math.sin(2 * Math.PI * 3150 * t) * Math.exp(-t * 110) * 0.2); }
writeFileSync("public/sounds/tick.wav", wav(tick, r1));
const r2 = 16000, len = 16, pad = [];
const notes = [130.81, 196.0, 246.94, 329.63, 392.0].map((f) => Math.round(f * 16) / 16); // C3 G3 B3 E4 G4, a soft maj7 colour
for (let i = 0; i < r2 * len; i++) {
  const t = i / r2; let s = 0;
  notes.forEach((f, k) => { const lfo = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t / len) * (k % 2 ? 1 : 2) + k); s += Math.sin(2 * Math.PI * f * t) * lfo * 0.12; });
  pad.push(s);
}
writeFileSync("public/sounds/ambient.wav", wav(pad, r2));
