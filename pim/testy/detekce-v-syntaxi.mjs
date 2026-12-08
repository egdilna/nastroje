// Detekce jmen při ukončení editace nesmí nabízet wiki odkaz uvnitř syntaxe.
//
// Dřív se z {{status:Projekt X}} po potvrzení stalo {{status:[[Projekt X]]}}
// a chip se rozbil. Dvě příčiny: kontrola „jsem uvnitř {{…}}" koukala jen
// 30 znaků zpátky a stačilo jiné }} před tím, a „Ano, nahradit" nahrazovalo
// PRVNÍ výskyt jména v textu, ne ten nabídnutý — a první byl často v chipu.
import { novySoucet, ok, nadpis, otevriAplikaci, uzavri } from './lib.mjs';

const soucet = novySoucet('Detekce jmen mimo syntaxi');
const { prohlizec, stranka } = await otevriAplikaci(soucet);

const proved = (telo, odpoved) => stranka.evaluate(async ({ telo, odpoved }) => {
  const log = [];
  const orig = window.showDetectDialog;
  window.showDetectDialog = function (e, m, dal) {
    log.push(m.matchText);
    orig(e, m, dal);
    const d = document.getElementById('detect-dialog');
    d.querySelector(odpoved === 'ano' ? '#det-yes' : '#det-skip').click();
  };
  try { localStorage.removeItem('pim_detect_ignored_v1'); } catch (e) {}
  db.entities.length = 0;
  db.entities.push(newEntity({ id: 'p', title: 'Projekt X', aspects: ['Project'] }));
  db.entities.push(newEntity({ id: 'o', title: 'Jan Novák', aspects: ['Person'] }));
  db.entities.push(newEntity({ id: 'z', title: 'Zápis', aspects: ['Note'], body: '' }));
  db.entities.push(newEntity({ id: 'kanarek', title: 'Kanárek', aspects: ['Note'], body: '{{status:Projekt X}} Projekt X' }));
  state._sessionSkippedNames = null;
  setView('detail', { detailId: 'z', detailMode: 'edit' });
  await new Promise(z => setTimeout(z, 700));
  const ta = document.getElementById('d-body');
  ta.value = telo;
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await new Promise(z => setTimeout(z, 900));
  window.showDetectDialog = orig;
  return { nabidky: log, telo: findEntity('z').body, kanarek: findEntity('kanarek').body };
}, { telo, odpoved });

nadpis('Uvnitř syntaxe se nic nenabízí');
const vse = [
  '{{status:Projekt X}}',
  '{{include:Projekt X}}',
  '{{include:Projekt X|alias}}',
  '{{database:Projekt X?columns=a,b&filter=x}}',
  '{{databasetext:Projekt X}}',
  '[[Projekt X]]',
  '[[id:p|Projekt X]]',
  '((Projekt X))',
  '`Projekt X`',
  '```\nProjekt X\n```',
  '~~~private\nProjekt X\n~~~',
  '[Projekt X](https://example.com)',
  '<https://example.com/Projekt X>',
  'https://example.com/Projekt-X',
  '{{status:Jan Novák}} a {{status:Projekt X}}',
  '{{status:Projekt X}} a hned {{include:Projekt X}} a {{status:Projekt X}}',
  '{{database:Tabulka?filter=vlastnik=Projekt X&sort=nazev&columns=nazev,stav,vlastnik}}'
];
for (const t of vse) {
  const r = await proved(t, 'ano');
  ok(soucet, r.nabidky.length === 0, 'nic nenabídne: ' + JSON.stringify(t), r.nabidky);
  ok(soucet, r.telo === t, 'text beze změny: ' + JSON.stringify(t), r.telo);
}

nadpis('Nahrazuje se nabídnutý výskyt, ne první v textu');
const r1 = await proved('{{status:Projekt X}} — tady Projekt X.', 'ano');
ok(soucet, r1.nabidky.join('|') === 'Projekt X', 'nabídne jen výskyt mimo chip', r1.nabidky);
ok(soucet, r1.telo === '{{status:Projekt X}} — tady [[Projekt X]].', 'chip zůstal celý, odkaz vznikl v textu', r1.telo);

const r2 = await proved('Projekt X, {{status:Projekt X}}, Jan Novák a zase Projekt X.', 'ano');
ok(soucet, r2.nabidky.join('|') === 'Projekt X|Jan Novák|Projekt X', 'nabídne tři výskyty mimo chip, v pořadí textu', r2.nabidky);
ok(soucet, r2.telo === '[[Projekt X]], {{status:Projekt X}}, [[Jan Novák]] a zase [[Projekt X]].',
  'po posunu pozic se trefí každý výskyt', r2.telo);

const r3 = await proved('Text s Projekt X a [odkaz](https://x.cz) a Jan Novák.', 'ne');
ok(soucet, r3.telo === 'Text s Projekt X a [odkaz](https://x.cz) a Jan Novák.', 'Přeskočit nemění nic', r3.telo);

ok(soucet, r2.kanarek === '{{status:Projekt X}} Projekt X', 'jiná entita se nezměnila (kanárek)', r2.kanarek);

await prohlizec.close();
process.exit(uzavri(soucet));
