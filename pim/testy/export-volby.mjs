// Volby obsahu v exportu (JSON i ZIP balíček pro přenos mezi PIMy):
//   „Exportovat i s komentáři", „Exportovat sledování času"
//   a „Tagy v exportu" (výběr tagů, které entity v exportu ponesou) + shoda tagů
//   u exportu podle tagů (všechny / aspoň jeden) a souhrn „Do exportu půjde N entit".
//
// Jde se přes skutečný dialog (zaškrtávátka + Exportovat). Výstup se zachytí
// podvržením `downloadJsonExport`, kterou volá obsluha formuláře. Kontroluje se
// payload, že výchozí stav exportuje vše jako dřív, že se do `db` nesáhlo
// (kanárci) a že ořezaný balíček jde naimportovat.
import { novySoucet, ok, nadpis, otevriAplikaci, nasypej, uzavri } from './lib.mjs';

const s = novySoucet('Volby obsahu exportu');
const { prohlizec, stranka } = await otevriAplikaci(s);

const zaznam = { id: 'tt1', start: '2026-11-01T08:00:00.000Z', end: '2026-11-01T09:30:00.000Z', note: 'práce' };
await nasypej(stranka, [
  { id: 'a', title: 'Alfa', aspects: ['Note', 'TimeTracking'], tags: ['klient', 'interni', 'tajne'], body: 'KANAREK-A',
    comments: [{ id: 'k1', author: 'Já', content: 'KOMENTAR-A', created_at: '2026-11-01T10:00:00.000Z' }],
    attributes: { tt_entries: [zaznam], tt_running: null, poznamka: 'zustane' } },
  { id: 'b', title: 'Beta', aspects: ['Task'], tags: ['klient'], body: 'KANAREK-B',
    comments: [{ id: 'k2', author: 'Já', content: 'KOMENTAR-B', created_at: '2026-11-01T10:00:00.000Z' }] },
  { id: 'c', title: 'Gama', aspects: ['Note'], tags: ['jiny'], body: 'KANAREK-C' }
]);
const puvodniDb = await stranka.evaluate(() => JSON.stringify(db.entities));

// Otevře dialog, nastaví rozsah a zaškrtávátka, odešle a vrátí zachycený payload.
async function exportuj({ rozsah = 'full', tagy = [], komentare, cas, odskrtnout = [], shoda }) {
  await stranka.evaluate(() => {
    window.__zachyceno = null;
    window.downloadJsonExport = (scope, options) => { window.__zachyceno = buildJsonExport(scope, options); };
    openExportDialog();
    document.getElementById('export-dialog').showModal();
  });
  await stranka.waitForTimeout(200);
  await stranka.check('input[name="exp-scope"][value="' + rozsah + '"]');
  for (const t of tagy) await stranka.check('input[name="exp-tag"][value="' + t + '"]');
  const nastav = async (sel, v) => { if (v === true) await stranka.check(sel); else if (v === false) await stranka.uncheck(sel); };
  await nastav('#exp-with-comments', komentare);
  await nastav('#exp-with-timetracking', cas);
  if (shoda) await stranka.check('input[name="exp-shoda"][value="' + shoda + '"]');
  for (const t of odskrtnout) await stranka.uncheck('input[name="exp-ponechat-tag"][value="' + t + '"]');
  await stranka.click('#exp-go');
  await stranka.waitForTimeout(200);
  return await stranka.evaluate(() => window.__zachyceno);
}
const ent = (p, id) => p.db.entities.find(e => e.id === id);

nadpis('Dialog: zaškrtávátka');
await stranka.evaluate(() => { openExportDialog(); document.getElementById('export-dialog').showModal(); });
await stranka.waitForTimeout(200);
const vychozi = await stranka.evaluate(() => ['exp-with-comments', 'exp-with-timetracking']
  .map(id => { const el = document.getElementById(id); return el ? el.checked : null; }));
ok(s, vychozi.every(v => v === true), 'zaškrtávátka obsahu existují a výchozí je zapnuto (export jako dřív)', vychozi);
const tagyVystupu = await stranka.evaluate(() => [...document.querySelectorAll('input[name="exp-ponechat-tag"]')].map(c => c.value + ':' + c.checked));
ok(s, tagyVystupu.join(',') === 'interni:true,jiny:true,klient:true,tajne:true', '„Tagy v exportu" nabízí tagy celé množiny, česky seřazené, všechny zaškrtnuté', tagyVystupu);
ok(s, /Do exportu půjde 3 entit/.test(await stranka.textContent('#exp-souhrn')), 'souhrn říká, kolik entit do exportu půjde');
await stranka.check('input[name="exp-scope"][value="tags"]');
ok(s, /žádná entita/.test(await stranka.textContent('#exp-souhrn')), 'podle tagů bez zaškrtnutého tagu: souhrn upozorní, že nepůjde nic');
await stranka.check('input[name="exp-tag"][value="jiny"]');
const tagyJiny = await stranka.evaluate(() => [...document.querySelectorAll('input[name="exp-ponechat-tag"]')].map(c => c.value));
ok(s, tagyJiny.join(',') === 'jiny', '„Tagy v exportu" se zúží na tagy vybraných entit', tagyJiny);
await stranka.check('input[name="exp-tag"][value="klient"]');
ok(s, /žádná entita/.test(await stranka.textContent('#exp-souhrn')), 'shoda „všechny": klient+jiny nemá nikdo → souhrn to řekne předem');
await stranka.check('input[name="exp-shoda"][value="any"]');
ok(s, /Do exportu půjde 3 entit/.test(await stranka.textContent('#exp-souhrn')), 'shoda „aspoň jeden": 3 entity');
await stranka.check('input[name="exp-scope"][value="full"]');
await stranka.check('input[name="exp-format"][value="xlsx"]');
ok(s, !(await stranka.isVisible('#exp-with-comments')), 'u Excelu se volby balíčku neukazují');
await stranka.evaluate(() => document.getElementById('export-dialog').close());

nadpis('Výchozí stav: vše jako dřív');
const plny = await exportuj({});
ok(s, ent(plny, 'a').comments.length === 1 && ent(plny, 'b').comments.length === 1, 'komentáře v exportu jsou');
ok(s, ent(plny, 'a').attributes.tt_entries.length === 1 && ent(plny, 'a').aspects.includes('TimeTracking'), 'sledování času v exportu je');

nadpis('Bez komentářů');
const bezKom = await exportuj({ komentare: false });
ok(s, plny.db.entities.length === bezKom.db.entities.length, 'entit je stejně');
ok(s, bezKom.db.entities.every(e => Array.isArray(e.comments) && e.comments.length === 0), 'komentáře odebrané u všech entit');
ok(s, JSON.stringify(bezKom).indexOf('KOMENTAR-') < 0, 'text komentáře v payloadu nikde není');
ok(s, ent(bezKom, 'a').attributes.tt_entries.length === 1, 'sledování času zůstalo (jiná volba)');
ok(s, bezKom.options && bezKom.options.sKomentari === false, 'payload nese, co se exportovalo', bezKom.options);

nadpis('Bez sledování času');
const bezCasu = await exportuj({ cas: false });
const aBez = ent(bezCasu, 'a');
ok(s, !('tt_entries' in aBez.attributes) && !('tt_running' in aBez.attributes), 'pole tt_* odebraná', aBez.attributes);
ok(s, !aBez.aspects.includes('TimeTracking') && aBez.aspects.includes('Note'), 'aspekt Sledování času odebraný, ostatní zůstaly', aBez.aspects);
ok(s, aBez.attributes.poznamka === 'zustane' && aBez.body === 'KANAREK-A', 'ostatní atributy i tělo zůstaly');
ok(s, aBez.comments.length === 1, 'komentáře zůstaly (jiná volba)');

nadpis('Podle tagů: ostatní tagy');
const sTagy = await exportuj({ rozsah: 'tags', tagy: ['klient'] });
ok(s, sTagy.db.entities.map(e => e.id).sort().join(',') === 'a,b', 'vybrané jsou entity s tagem klient');
ok(s, ent(sTagy, 'a').tags.join(',') === 'klient,interni,tajne', 'výchozí: entity si nesou i ostatní tagy', ent(sTagy, 'a').tags);
ok(s, ['klient', 'interni', 'tajne'].every(t => sTagy.db.tags.includes(t)), 'a seznam tagů je obsahuje', sTagy.db.tags);
const jenVybrane = await exportuj({ rozsah: 'tags', tagy: ['klient'], odskrtnout: ['interni', 'tajne'] });
ok(s, jenVybrane.db.entities.map(e => e.id).sort().join(',') === 'a,b', 'odškrtnuté tagy neubírají entity');
ok(s, jenVybrane.db.entities.every(e => e.tags.join(',') === 'klient'), 'entity mají jen ponechané tagy', jenVybrane.db.entities.map(e => e.tags));
ok(s, jenVybrane.db.tags.join(',') === 'klient', 'a seznam tagů jen ponechané', jenVybrane.db.tags);
ok(s, JSON.stringify(jenVybrane).indexOf('tajne') < 0, 'odškrtnutý tag v payloadu nikde není');
const nektere = await exportuj({ rozsah: 'tags', tagy: ['klient'], odskrtnout: ['tajne'] });
ok(s, ent(nektere, 'a').tags.join(',') === 'klient,interni', 'jde ponechat i jen některé z ostatních tagů', ent(nektere, 'a').tags);
const plnyBezTagu = await exportuj({ odskrtnout: ['tajne', 'jiny'] });
ok(s, plnyBezTagu.db.entities.length === 3 && ent(plnyBezTagu, 'c').tags.length === 0 && ent(plnyBezTagu, 'a').tags.join(',') === 'klient,interni',
  'výběr tagů platí i u celé databáze', plnyBezTagu.db.entities.map(e => e.tags));
const kterykoli = await exportuj({ rozsah: 'tags', tagy: ['klient', 'jiny'], shoda: 'any' });
ok(s, kterykoli.db.entities.map(e => e.id).sort().join(',') === 'a,b,c', 'shoda „aspoň jeden" vybere entity s kterýmkoli tagem');
const vse = await exportuj({ rozsah: 'tags', tagy: ['klient'], odskrtnout: ['interni', 'tajne'], komentare: false, cas: false });
ok(s, vse.db.entities.every(e => e.comments.length === 0 && !e.aspects.includes('TimeTracking') && e.tags.join(',') === 'klient'),
  'všechny tři volby najednou');

nadpis('Kanárci: do dat se nesáhlo');
const poExportu = await stranka.evaluate(() => JSON.stringify(db.entities));
ok(s, poExportu === puvodniDb, 'db.entities je po všech exportech beze změny');

nadpis('Ořezaný balíček jde naimportovat');
const importLog = await stranka.evaluate(async (payload) => {
  db.entities = [];
  const log = await performImport(payload, 'skip', 'all');
  const a = findEntity('a');
  return { log, n: db.entities.length, tagy: a.tags, kom: a.comments.length, tt: !!(a.attributes || {}).tt_entries };
}, vse);
ok(s, importLog.n === 2 && importLog.tagy.join(',') === 'klient' && importLog.kom === 0 && !importLog.tt, 'import do čisté báze', importLog);

await prohlizec.close();
process.exit(uzavri(s));
