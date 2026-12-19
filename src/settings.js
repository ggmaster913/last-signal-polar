export const settings = { sensitivity: 100, volume: 78, muted: false };
const key = "polar.preferences.v1";
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Number.isFinite(saved?.sensitivity))
    settings.sensitivity = Math.max(25, Math.min(200, saved.sensitivity));
  if (Number.isFinite(saved?.volume))
    settings.volume = Math.max(0, Math.min(100, saved.volume));
  settings.muted = saved?.muted === true;
} catch {}
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(settings));
  } catch {}
}
