// SPDX-License-Identifier: Apache-2.0
// © جمال أيمن (Gamal Ayman). Written with AI assistance. Prototype, not reviewed by a human expert.
const DIAC = /[\u064B-\u065F\u0670\u0640]/g;
export function normalize(s) {
  return String(s || '').replace(DIAC, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
}
const SON = new Set(['ابن', 'بن', 'ابني']);
const DAUGHTER = new Set(['بنت', 'ابنه', 'ابنت']);
const KUNYA = new Set(['ابو', 'ام']);
const GOD = new Set(['الله', 'الرحمن', 'الرحيم', 'العزيز', 'الحميد', 'الكريم', 'الغني', 'الرازق', 'الحكيم', 'الستار', 'الغفار', 'الجبار', 'الوهاب', 'اللطيف', 'السلام', 'الحق', 'المعين', 'الرءوف', 'الرؤوف', 'القادر', 'المجيد', 'الباسط', 'الفتاح', 'الواحد', 'الصمد', 'النبي', 'الرسول']);
// Splits one full name into parts, keeping compounds together: عبد الله, ابو بكر, محمد علي (when joined by connector only).
export function splitParts(text) {
  const raw = String(text || '').trim().split(/\s+/).filter(Boolean);
  const parts = []; let i = 0;
  while (i < raw.length) {
    const n = normalize(raw[i]);
    if (n === 'عبد' && i + 1 < raw.length && (GOD.has(normalize(raw[i + 1]).replace(/^ال/, 'ال')) || normalize(raw[i + 1]).startsWith('ال'))) {
      parts.push(raw[i] + ' ' + raw[i + 1]); i += 2; continue;
    }
    if (KUNYA.has(n) && i + 1 < raw.length) { parts.push(raw[i] + ' ' + raw[i + 1]); i += 2; continue; }
    parts.push(raw[i]); i++;
  }
  return parts;
}
// parseNasab("جمال أيمن محمد علي") or "جمال بن أيمن بن محمد". Female: "فاطمة بنت أحمد بن علي".
export function parseNasab(text) {
  const parts = splitParts(text);
  const given = []; const chain = []; let female = false; let sawConn = false; let kunya = null; let family = null;
  const names = [];
  for (const p of parts) {
    const n = normalize(p);
    if (SON.has(n)) { sawConn = true; continue; }
    if (DAUGHTER.has(n)) { sawConn = true; if (names.length === 1) female = true; continue; }
    if (KUNYA.has(n.split(' ')[0]) && n.includes(' ')) { if (!kunya) kunya = p; continue; }
    names.push(p);
  }
  let notes = [];
  if (names.length && /^ال/.test(normalize(names[names.length - 1])) && names.length > 3 && !sawConn) {
    family = names.pop(); notes.push('آخر كلمة بـ"ال" اعتُبرت لقب عائلة');
  }
  if (!names.length) return { given: '', ancestors: [], kunya, family, female, generations: 0, notes: ['اسم فاضي'] };
  if (!sawConn && names.length > 1) notes.push('الاسم مكتوب بالترتيب المصري: الاسم ثم اسم الأب ثم الجد. راجعه.');
  return { given: names[0], ancestors: names.slice(1), kunya, family, female, generations: names.length, notes };
}
// Evidence strength, strongest first. Only "certificate" counts as documentary proof.
export const EVIDENCE = { certificate: 3, register: 2, family: 1, oral: 0 };
export const EVIDENCE_EN = { certificate: 'Official certificate', register: 'Published register', family: 'Family document', oral: 'Oral account' };
export const EVIDENCE_AR = { certificate: 'شهادة رسمية', register: 'سجل/قيد منشور', family: 'وثيقة عائلية', oral: 'رواية شفهية' };
export class Tree {
  constructor() { this.people = new Map(); this.n = 0; }
  add({ name, sex = 'M', born = '', place = '', father = null, mother = null, sources = [], notes = '' }) {
    const id = 'I' + (++this.n);
    this.people.set(id, { id, name, sex, born, place, father, mother, sources, notes });
    return id;
  }
  // Builds a person plus their paternal ancestors from a nasab string. Returns ids, youngest first.
  // meta.motherName: optional. The mother is added as a person (sex F), linked to the first person returned.
  addNasab(text, meta = {}) {
    const { motherName, ...rest } = meta;
    const p = parseNasab(text);
    const names = [p.given, ...p.ancestors];
    const ids = names.map((nm, i) => this.add({ name: nm, sex: i === 0 && p.female ? 'F' : 'M', ...(i === 0 ? rest : {}) }));
    ids.forEach((id, i) => { if (ids[i + 1]) this.people.get(id).father = ids[i + 1]; });
    if (motherName && String(motherName).trim()) { const mid = this.add({ name: String(motherName).trim(), sex: 'F' }); this.people.get(ids[0]).mother = mid; }
    return ids;
  }
  addSource(id, src) {
    if (!EVIDENCE.hasOwnProperty(src.type)) throw new Error('نوع مصدر غير معروف: ' + src.type);
    this.people.get(id).sources.push({ ...src });
  }
  chain(id) { const out = []; let cur = this.people.get(id); while (cur) { out.push(cur); cur = cur.father ? this.people.get(cur.father) : null; } return out; }
  // Mother's side: the mother, then her own father line.
  maternalChain(id) { const p = this.people.get(id); return p && p.mother ? this.chain(p.mother) : []; }
  // Proof-chain report: for each generation, the strongest evidence. A claim holds only if every link has a certificate.
  proof(id) {
    const rows = this.chain(id).map((p, i) => {
      const best = p.sources.reduce((a, s) => (a === null || EVIDENCE[s.type] > EVIDENCE[a.type] ? s : a), null);
      return { generation: i, name: p.name, born: p.born, place: p.place, level: best ? best.type : 'none', ref: best ? best.ref || '' : '' };
    });
    const gaps = rows.filter(r => r.level !== 'certificate');
    return { rows, complete: gaps.length === 0, gaps: gaps.map(g => g.name) };
  }
  report(id, lang = 'ar') {
    const en = lang === 'en'; const EV = en ? EVIDENCE_EN : EVIDENCE_AR; const NO = en ? 'No source' : 'بدون مصدر';
    const best = p => p.sources.reduce((a, s) => (a === null || EVIDENCE[s.type] > EVIDENCE[a.type] ? s : a), null);
    const r = this.proof(id);
    const lines = r.rows.map(x => `${x.generation}. ${x.name}${x.born ? ' (' + x.born + ')' : ''}: ${x.level === 'none' ? NO : EV[x.level]}${x.ref ? ' - ' + x.ref : ''}`);
    lines.push(r.complete ? (en ? 'The chain is complete: an official certificate for every generation.' : 'السلسلة كاملة بشهادات رسمية لكل جيل.') : (en ? 'Missing an official certificate for: ' : 'ناقص شهادة رسمية لـ: ') + r.gaps.join(en ? ', ' : '، '));
    const mc = this.maternalChain(id);
    if (mc.length) {
      lines.push(en ? "Mother's side:" : 'جهة الأم:');
      mc.forEach((p, i) => { const b = best(p); lines.push(`${i}. ${p.name}: ${b ? EV[b.type] : NO}`); });
    }
    lines.push(en ? 'Note: this organises your data. It is not legal proof. What a country accepts is the original certificates.' : 'تنبيه: ده تنظيم لبياناتك، مش دليل قانوني. اللي بيقبله أي بلد هو الشهادات الأصلية.');
    return lines.join('\n');
  }
  toGEDCOM() {
    const out = ['0 HEAD', '1 SOUR judhur', '1 GEDC', '2 VERS 5.5.1', '2 FORM LINEAGE-LINKED', '1 CHAR UTF-8'];
    const fams = new Map(); let f = 0; // key "father|mother" -> family id
    const key = p => (p.father || '') + '|' + (p.mother || '');
    for (const p of this.people.values()) if ((p.father || p.mother) && !fams.has(key(p))) fams.set(key(p), 'F' + (++f));
    const spouseOf = new Map(); // person id -> family ids as parent
    for (const k of fams.keys()) { const [fa, mo] = k.split('|'); for (const x of [fa, mo]) if (x) { if (!spouseOf.has(x)) spouseOf.set(x, []); spouseOf.get(x).push(fams.get(k)); } }
    for (const p of this.people.values()) {
      out.push(`0 @${p.id}@ INDI`, `1 NAME ${p.name} //`, `1 SEX ${p.sex}`);
      if (p.born || p.place) { out.push('1 BIRT'); if (p.born) out.push(`2 DATE ${p.born}`); if (p.place) out.push(`2 PLAC ${p.place}`); }
      p.sources.forEach(s => out.push(`1 NOTE ${EVIDENCE_AR[s.type]}${s.ref ? ': ' + s.ref : ''}`));
      if (p.notes) out.push(`1 NOTE ${String(p.notes).replace(/\s*\n\s*/g, ' ')}`);
      if (p.father || p.mother) out.push(`1 FAMC @${fams.get(key(p))}@`);
      (spouseOf.get(p.id) || []).forEach(fid => out.push(`1 FAMS @${fid}@`));
    }
    for (const [k, famId] of fams) {
      const [fa, mo] = k.split('|');
      out.push(`0 @${famId}@ FAM`); if (fa) out.push(`1 HUSB @${fa}@`); if (mo) out.push(`1 WIFE @${mo}@`);
      for (const p of this.people.values()) if (key(p) === k) out.push(`1 CHIL @${p.id}@`);
    }
    out.push('0 TRLR');
    return out.join('\n') + '\n';
  }
  toJSON() { return { n: this.n, people: [...this.people.values()] }; }
  static fromJSON(o) { const t = new Tree(); t.n = o.n || 0; (o.people || []).forEach(p => t.people.set(p.id, { notes: '', sources: [], ...p })); return t; }
  // Roots = people with no father recorded; useful for listing lines.
  children(id) { return [...this.people.values()].filter(p => p.father === id); }
}
// Reads GEDCOM 5.5.x text. Only INDI name/sex/birth/notes and father links are kept; other tags are ignored.
export function parseGEDCOM(text) {
  const t = new Tree(); const lines = String(text).replace(/^\uFEFF/, '').split(/\r?\n/);
  const indi = new Map(); const fams = new Map(); let cur = null, sub = null;
  for (const raw of lines) {
    const m = raw.match(/^(\d+)\s+(?:(@[^@]+@)\s+)?(\S+)\s?(.*)$/); if (!m) continue;
    const [, lvl, xref, tag, val] = m;
    if (lvl === '0') { sub = null; cur = null;
      if (tag === 'INDI') { cur = { kind: 'I', x: xref, name: '', sex: 'M', born: '', place: '', notes: [], sources: [], famc: null }; indi.set(xref, cur); }
      else if (tag === 'FAM') { cur = { kind: 'F', husb: null, wife: null, chil: [] }; fams.set(xref, cur); }
      continue; }
    if (!cur) continue;
    if (lvl === '1') { sub = tag;
      if (cur.kind === 'I') {
        if (tag === 'NAME') cur.name = val.replace(/\//g, '').replace(/\s+/g, ' ').trim();
        else if (tag === 'SEX') cur.sex = val.trim() === 'F' ? 'F' : 'M';
        else if (tag === 'FAMC' && !cur.famc) cur.famc = val.trim();
        else if (tag === 'NOTE') { const k = Object.entries(EVIDENCE_AR).find(([, ar]) => val.startsWith(ar)); if (k) cur.sources.push({ type: k[0], ref: val.slice(k[1].length).replace(/^:\s*/, '') }); else cur.notes.push(val); }
      } else { if (tag === 'HUSB') cur.husb = val.trim(); else if (tag === 'WIFE') cur.wife = val.trim(); else if (tag === 'CHIL') cur.chil.push(val.trim()); }
    } else if (lvl === '2' && cur.kind === 'I' && sub === 'BIRT') { if (tag === 'DATE') cur.born = val.trim(); if (tag === 'PLAC') cur.place = val.trim(); }
  }
  const map = new Map();
  for (const [x, p] of indi) map.set(x, t.add({ name: p.name || '(بدون اسم)', sex: p.sex, born: p.born, place: p.place, sources: p.sources, notes: p.notes.join('\n') }));
  for (const [x, p] of indi) { const f = p.famc && fams.get(p.famc); if (f && f.husb && map.has(f.husb)) t.people.get(map.get(x)).father = map.get(f.husb); if (f && f.wife && map.has(f.wife)) t.people.get(map.get(x)).mother = map.get(f.wife); }
  return t;
}
