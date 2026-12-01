# جذور (Judhur)

An offline, single-page organiser for family lineage with Arabic names. You type a name with its nasab, record how strong the evidence is for each generation, and get a proof-chain report and a GEDCOM file. No server, no account, no upload: the data stays in your browser.

**Version 0.2.0.** Written by Gamal Ayman with AI assistance. Tested with the automated tests in the repository. No independent human review yet.

## ماذا يفعل؟ (Arabic summary)

- يفهم الاسم بالنسب: بن / ابن / بنت، وعبد الله وأبو بكر كوحدة، والكنية، ولقب العائلة. ولو الاسم بالترتيب المصري (جمال أيمن محمد علي) بينبّه إنه يحتاج مراجعة.
- كل شخص له مستوى دليل: شهادة رسمية، سجل منشور، وثيقة عائلية، رواية شفهية، أو بدون مصدر.
- تقرير سلسلة الإثبات: أي جيل ناقص شهادة رسمية.
- تواريخ ميلادية وهجرية (تقويم أم القرى، تقريبي للتواريخ القديمة).
- استيراد وتصدير GEDCOM، وملاحظات لكل شخص.
- مرجع من ويكي داتا (CC0) لعلماء مسلمين ومصر القديمة وعلماء العالم، مع الرابط والتاريخ التقريبي لكل اسم.

## What it does

- **Reads Arabic names:** connectors (بن، ابن، بنت), compounds kept whole (عبد الله، أبو بكر), kunya, family name. Names in the Egyptian order without connectors are parsed by position and flagged for review.
- **Evidence level per person:** official certificate, published register, family document, oral account, or none.
- **Proof-chain report:** lists each generation with its best evidence and names the ones that still lack an official certificate.
- **Dates:** Gregorian or Hijri (`h:1415-11-13`), shown both ways. Hijri uses the browser's Umm al-Qura calendar, so old dates can differ by a day.
- **GEDCOM 5.5.1** export and import. Import keeps name, sex, birth date and place, notes, evidence level and the father link. Other tags are ignored.
- **Mother's side:** an optional mother name per person, a separate section in the report, and HUSB/WIFE/CHIL families in GEDCOM.
- **Arabic and English interface:** a toggle in the page header. The reference roles stay in Arabic, and the name parser is still built for Arabic names.
- **Notes** per person. Data is saved in the browser (localStorage) and can be wiped from the page.
- **Reference list** of 270 people with Wikidata CC0 data. See [DATA.md](DATA.md).

## What it does not do

1. **It is not legal proof.** It organises what you have. Any country that grants citizenship by descent asks for the original certificates, one per generation. A tool or a DNA test does not replace them.
2. **Mostly the paternal line.** One mother name per person is kept. Spouses and siblings are not modelled yet.
3. **The name parser is built for Arabic names.** Other naming systems are not handled, even though the interface can be switched to English.
4. **The reference list is partial** and biased toward Europe and the Middle East. See DATA.md.
5. **No DNA, no record search, no online lookup.** Nothing leaves your device.
6. **Not tested across browsers.** Checked in headless Chrome on a phone-sized window.

## Use

Open `index.html` in a browser. It works offline.

To rebuild `index.html` after editing `src/` or `ui.html`:

```
node build.mjs
```

To run the tests (tested on Node 22, no dependencies):

```
node --test
```

The code is in `src/`: `nasab.js` (parsing, tree, proof chain, GEDCOM), `hijri.js` (dates), `reference.js` (the data).

## Licence

Apache-2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE). © جمال أيمن (Gamal Ayman). The reference data is CC0 from Wikidata. To cite, see [CITATION.cff](CITATION.cff).
