// SPDX-License-Identifier: Apache-2.0
// © جمال أيمن (Gamal Ayman). Written with AI assistance. Prototype, not reviewed by a human expert.
// Hijri via the platform's Umm al-Qura calendar (Intl). Approximate: real dates in old records may differ by a day.
export const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
export function toHijri(y, m, d) {
  const parts = fmt.formatToParts(new Date(Date.UTC(y, m - 1, d, 12)));
  const g = t => +parts.find(p => p.type === t).value;
  return { y: g('year'), m: g('month'), d: g('day') };
}
export function fromHijri(hy, hm, hd) {
  // Gregorian year is roughly hy*0.97023+621.57; scan +-2 years day by day.
  const guess = Math.round(hy * 0.970229 + 621.5744);
  let t = Date.UTC(guess - 1, 0, 1, 12);
  const end = Date.UTC(guess + 2, 0, 1, 12);
  for (; t < end; t += 86400000) {
    const dt = new Date(t); const h = toHijri(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
    if (h.y === hy && h.m === hm && h.d === hd) return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }
  return null;
}
export function hijriLabel(h) { return `${h.d} ${HIJRI_MONTHS[h.m - 1]} ${h.y} هـ`; }
// "1995-03-14" -> {greg, hijri label}; "h:1415-11-13" parses a Hijri input.
export function parseDate(s) {
  s = String(s || '').trim(); if (!s) return null;
  let m = s.match(/^h:(\d{3,4})-(\d{1,2})-(\d{1,2})$/);
  if (m) { const g = fromHijri(+m[1], +m[2], +m[3]); if (!g) return null; return { iso: `${g.y}-${String(g.m).padStart(2, '0')}-${String(g.d).padStart(2, '0')}`, hijri: hijriLabel({ y: +m[1], m: +m[2], d: +m[3] }) }; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return { iso: s, hijri: hijriLabel(toHijri(+m[1], +m[2], +m[3])) };
  m = s.match(/^(\d{4})$/); if (m) return { iso: s, hijri: '' };
  return null;
}
