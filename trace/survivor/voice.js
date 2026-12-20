import { settings } from "../../src/settings.js";
const files = import.meta.glob("./tapes/*.mp3", {
  query: "?url",
  import: "default",
  eager: true,
});
let player,
  context,
  analyser,
  values,
  active = false,
  serial = 0;
export function stopVoice() {
  active = false;
  pauseVoice();
}
export function prepare() {
  if (!context && window.AudioContext) {
    context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 512;
    values = new Uint8Array(analyser.fftSize);
    player = new Audio();
    context
      .createMediaElementSource(player)
      .connect(analyser)
      .connect(context.destination);
  }
  if (context?.state === "suspended") context.resume().catch(() => {});
}
function startVoice() {
  const token = ++serial;
  player.volume = settings.volume / 100;
  player.play().catch(() => {
    // Pausing during initial buffering also rejects play(). It must not
    // invalidate this line on resume, or a different line already playing.
    if (token === serial) active = false;
  });
}
export function speak(id, line) {
  stopVoice();
  const file = files["./tapes/" + id + "-" + line + ".mp3"];
  if (settings.muted || !file) return;
  try {
    prepare();
    player.src = file;
    active = true;
    startVoice();
  } catch {
    active = false;
  }
}
export function amplitude() {
  if (!player || player.paused || player.ended) return 0;
  analyser.getByteTimeDomainData(values);
  let energy = 0;
  for (const x of values) energy += (x - 128) ** 2;
  return Math.min(1, Math.sqrt(energy / values.length) / 12);
}
export function voiceState() {
  return {
    duration: active && Number.isFinite(player.duration) ? player.duration : 0,
    position: active ? player.currentTime : 0,
    ended: !active || player.ended || !!player.error,
  };
}
export function pauseVoice() {
  serial++;
  player?.pause();
}
export function resumeVoice() {
  if (settings.muted) stopVoice();
  else if (!voiceState().ended) startVoice();
}
