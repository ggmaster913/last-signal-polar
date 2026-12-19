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
  serial = 0;
export function stopVoice() {
  serial++;
  if (player) {
    player.pause();
    player.currentTime = 0;
  }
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
export function speak(id, line, error) {
  stopVoice();
  if (settings.muted) return;
  const token = serial;
  try {
    prepare();
    player.volume = settings.volume / 100;
    const file = files["./tapes/" + id + "-" + line + ".mp3"];
    if (!file) {
      player.removeAttribute("src");
      return;
    }
    player.src = file;
    player.play().catch(() => {
      if (token === serial) error();
    });
  } catch {
    error();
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
    duration: player?.duration || 0,
    position: player?.currentTime || 0,
    ended: !player?.src || !!player.ended,
  };
}
export function pauseVoice() {
  player?.pause();
}
export function resumeVoice() {
  if (player?.src && !settings.muted) {
    player.volume = settings.volume / 100;
    player.play().catch(() => {});
  }
}
