// Small helpers: escaping, local dates, templates, links.

export const pad = (n) => String(n).padStart(2, '0');

/* ---------- HTML ---------- */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

/* ---------- Dates (always local time, never toISOString for dates) ---------- */

export function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDateKey(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysKey(key, days) {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export const todayKey = () => toDateKey(new Date());
export const tomorrowKey = () => addDaysKey(todayKey(), 1);

export function nowTime() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const fmtLong = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtFull = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });

export const formatDateLong = (key) => fmtLong.format(parseDateKey(key));
export const formatDateFull = (key) => fmtFull.format(parseDateKey(key));
export const formatDateShort = (key) => fmtShort.format(parseDateKey(key));

export function dayLabel(key) {
  if (key === todayKey()) return 'Heute';
  if (key === tomorrowKey()) return 'Morgen';
  return formatDateShort(key);
}

export function timeAgo(isoString) {
  const then = new Date(isoString);
  const mins = Math.round((Date.now() - then.getTime()) / 60000);
  if (mins < 1) return 'gerade eben';
  if (mins < 60) return `vor ${mins} Min.`;
  const hours = Math.round(mins / 60);
  if (hours < 24 && toDateKey(then) === todayKey()) return `vor ${hours} Std.`;
  if (toDateKey(then) === addDaysKey(todayKey(), -1)) return `gestern, ${pad(then.getHours())}:${pad(then.getMinutes())}`;
  return formatDateShort(toDateKey(then));
}

/* ---------- Templates ---------- */

export function fillTemplate(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key] ?? '') : match
  );
}

/* ---------- Phone & links ---------- */

// German number to international digits for wa.me:
// "0176 123 45" -> "4917612345", "+49 176 ..." -> "49176...", "0049 ..." -> "49...", "+49 (0)221 ..." -> "49221..."
export function normalizePhoneDE(phone) {
  let s = String(phone ?? '').replace(/[^\d+]/g, '');
  if (!s) return '';
  if (s.startsWith('+')) s = s.slice(1);
  else if (s.startsWith('00')) s = s.slice(2);
  else if (s.startsWith('0')) s = '49' + s.slice(1);
  else if (!s.startsWith('49')) s = '49' + s;
  s = s.replace(/\+/g, '');
  if (s.startsWith('490')) s = '49' + s.slice(3); // "+49 (0)..."
  return s;
}

export function waLink(phone, text) {
  const number = normalizePhoneDE(phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function telHref(phone) {
  return 'tel:' + String(phone ?? '').replace(/[^\d+]/g, '');
}

export function mapsLink(address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function uid() {
  if (globalThis.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function debounce(fn, ms) {
  let t;
  const wrapped = (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
  wrapped.flush = (...args) => {
    clearTimeout(t);
    fn(...args);
  };
  return wrapped;
}
