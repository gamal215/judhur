import test from 'node:test'; import assert from 'node:assert/strict';
import { parseNasab, splitParts, normalize, Tree } from '../src/nasab.js';
test('connectors', () => { const p = parseNasab('جمال بن أيمن بن محمد'); assert.equal(p.given, 'جمال'); assert.deepEqual(p.ancestors, ['أيمن', 'محمد']); assert.equal(p.notes.length, 0); });
test('female', () => { const p = parseNasab('فاطمة بنت أحمد بن علي'); assert.equal(p.female, true); assert.deepEqual(p.ancestors, ['أحمد', 'علي']); });
test('compound abd', () => assert.deepEqual(splitParts('عبد الله محمد عبد الرحمن'), ['عبد الله', 'محمد', 'عبد الرحمن']));
test('egyptian order warns', () => { const p = parseNasab('جمال أيمن محمد علي'); assert.equal(p.generations, 4); assert.ok(p.notes.length); });
test('kunya', () => { const p = parseNasab('أبو بكر محمد بن علي'); assert.equal(p.kunya, 'أبو بكر'); });
test('normalize', () => assert.equal(normalize('أَحْمَد'), 'احمد'));
test('proof chain gaps', () => {
  const t = new Tree(); const ids = t.addNasab('جمال أيمن محمد');
  t.addSource(ids[0], { type: 'certificate', ref: 'شهادة ميلاد' }); t.addSource(ids[1], { type: 'oral' });
  const r = t.proof(ids[0]); assert.equal(r.complete, false); assert.deepEqual(r.gaps, ['أيمن', 'محمد']);
  t.addSource(ids[1], { type: 'certificate' }); t.addSource(ids[2], { type: 'certificate' });
  assert.equal(t.proof(ids[0]).complete, true);
  assert.throws(() => t.addSource(ids[0], { type: 'x' }));
});
test('gedcom', () => { const t = new Tree(); t.addNasab('جمال بن أيمن'); const g = t.toGEDCOM(); assert.match(g, /0 HEAD/); assert.match(g, /1 FAMC/); assert.match(g, /1 CHIL @I1@/); assert.match(g, /0 TRLR/); });
import { parseGEDCOM } from '../src/nasab.js';
import { toHijri, fromHijri, parseDate } from '../src/hijri.js';
test('gedcom round trip', () => {
  const t = new Tree(); const ids = t.addNasab('جمال أيمن محمد', { born: '1995', place: 'الجيزة', notes: 'سطر 1\nسطر 2' });
  t.addSource(ids[1], { type: 'certificate', ref: 'سجل 12' });
  const u = parseGEDCOM(t.toGEDCOM()); assert.equal(u.people.size, 3);
  const a = u.people.get('I1'); assert.equal(a.born, '1995'); assert.equal(a.place, 'الجيزة'); assert.ok(a.notes.includes('سطر 1'));
  assert.equal(u.chain('I1').length, 3); assert.equal(u.people.get('I2').sources[0].type, 'certificate'); assert.equal(u.people.get('I2').sources[0].ref, 'سجل 12');
  assert.equal(parseGEDCOM(JSON.stringify ? t.toGEDCOM() : '').proof('I1').rows.length, 3);
});
test('json round trip', () => { const t = new Tree(); t.addNasab('أ ب'); assert.equal(Tree.fromJSON(JSON.parse(JSON.stringify(t.toJSON()))).chain('I1').length, 2); });
test('hijri known date', () => { const h = toHijri(2026, 12, 1); assert.equal(h.y, 1448); assert.deepEqual(fromHijri(h.y, h.m, h.d), { y: 2026, m: 12, d: 1 }); });
test('parseDate', () => { assert.ok(parseDate('1995-03-14').hijri.endsWith('هـ')); const a = parseDate('h:1415-11-13'); assert.match(a.iso, /^1995/); assert.equal(parseDate('xx'), null); });
import { REFERENCE, searchReference, yearLabel, lifeLabel } from '../src/reference.js';
test('reference data integrity', () => {
  assert.ok(REFERENCE.entries.length > 250); assert.match(REFERENCE.meta.licence, /CC0/);
  const ids = new Set();
  for (const e of REFERENCE.entries) {
    assert.match(e.id, /^Q\d+$/); assert.ok(!ids.has(e.id)); ids.add(e.id); assert.ok(e.ar);
    assert.equal(e.url, 'https://www.wikidata.org/wiki/' + e.id); assert.ok(['islamic', 'ancient', 'world'].includes(e.group));
    if (e.born !== null && e.died !== null) assert.ok(e.died >= e.born && e.died - e.born < 125, e.id);
    assert.ok(e.born !== null || e.died !== null || e.fl !== null, e.id);
    if (e.group === 'ancient') assert.equal(e.approx, true);
    if (e.group === 'world') assert.ok(e.died !== null && e.died <= 1960, e.id);
  }
});
test('reference search', () => {
  assert.ok(searchReference('الشافعي').some(e => e.id === 'Q294281'));
  assert.ok(searchReference('إمحوتب', { group: 'ancient' }).some(e => e.id === 'Q131171'));
  assert.ok(searchReference('', { egyptOnly: true }).every(e => e.egypt));
  assert.ok(searchReference('Aristotle', { group: 'world' }).length === 1);
});
test('labels', () => { assert.equal(yearLabel(-2700), '2700 ق.م'); assert.equal(lifeLabel({ born: -2800, died: -2700, approx: true }), '≈ 2800 ق.م - 2700 ق.م'); assert.equal(lifeLabel({ born: null, died: null, fl: -1409, approx: true }), '≈ ازدهر 1409 ق.م'); });
test('mother side and gedcom round trip', () => {
  const t = new Tree(); const ids = t.addNasab('سامي بن خالد بن حسن', { motherName: 'منى بنت علي' });
  assert.equal(t.people.get(ids[0]).mother !== null, true); assert.equal(t.maternalChain(ids[0]).length, 1);
  assert.match(t.report(ids[0]), /جهة الأم/);
  const g = t.toGEDCOM(); assert.match(g, /1 WIFE/); const u = parseGEDCOM(g);
  assert.equal(u.people.get('I1').mother, 'I4'); assert.equal(u.people.get('I1').father, 'I2'); assert.equal(u.people.get('I2').father, 'I3'); assert.equal(u.people.get('I4').sex, 'F');
});
test('old json without mother still loads', () => { const t = Tree.fromJSON({ n: 1, people: [{ id: 'I1', name: 'أ', sex: 'M', sources: [] }] }); assert.equal(t.chain('I1').length, 1); });
test('english report and labels', () => {
  const t = new Tree(); const ids = t.addNasab('سامي بن خالد'); t.addSource(ids[0], { type: 'certificate' });
  assert.match(t.report(ids[0], 'en'), /Official certificate/); assert.match(t.report(ids[0], 'en'), /not legal proof/);
  assert.equal(yearLabel(-2700, 'en'), '2700 BCE'); assert.equal(lifeLabel({ born: 1900, died: 1970, approx: false }, 'en'), '1900 CE - 1970 CE');
});
