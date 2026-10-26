// utils/cookie-name.ts
export function generateCookieName(): string {
  // prefijo tipo YouTube
  const prefixes = ['SID', 'YSC', 'UID', 'PREF', 'LIVE', 'VID', 'HSID'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];

  // parte aleatoria
  const randomPart = Math.random().toString(36).substring(2, 10).toUpperCase();

  return `${prefix}_${randomPart}`;
}
