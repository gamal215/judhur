# Data: reference list (قائمة المرجع)

`data-reference.json` and `src/reference.js` hold 270 people: 109 Muslim scholars (Egypt-linked or notable worldwide), 69 people of ancient Egypt, and 92 world scholars who died before 1961.

- **Source:** Wikidata (https://www.wikidata.org), queried through https://query.wikidata.org on 2026-12-01.
- **Licence:** CC0 1.0. Wikidata's own licensing page says all structured data is CC0: https://www.wikidata.org/wiki/Wikidata:Licensing
- **Per entry:** the Wikidata item (`id`, `url`), Arabic and English label, birth and death year, role (the Wikidata occupations, in Arabic), group, and an `approx` flag.
- **Years:** as Wikidata stores them. Negative means BCE. Entries marked `approx` are uncertain. Dates for ancient Egypt are scholarly estimates that differ between sources. For the earliest centuries, one year here may be a year off elsewhere.
- **How people were chosen:** by occupation (ulema, Islamic jurist, muhaddith, mufti, qari; philosopher, mathematician, astronomer, physician, historian, scientist; or Wikidata citizenship "ancient Egypt") and by the number of Wikipedia language editions, which is a popularity measure and biased toward Europe and the Middle East.
- **Removed by hand:** political, militant and mostly literary figures that matched the occupation filter, and living people. Some judgement calls remain (for example Marx, Engels and Gramsci appear as thinkers).
- **Removed by rule:** entries whose birth and death years imply an impossible lifespan (Galen, Khufu, Narmer, Sahure, Pepi I as stored on the retrieval date).
- **Not complete.** This is a starting reference, not a register. Check the Wikidata item before relying on any date.
