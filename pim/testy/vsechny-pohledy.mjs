// VŠECHNY POHLEDY — kouřový test aplikace i statického prohlížeče.
//
// Vznikl po chybě, kdy nový aspekt (Portfolio) shodil pohled Vše: kód řádku seznamu
// sahal na proměnnou, která v té funkci neexistovala, a dokud v bázi žádná entita
// s tím aspektem nebyla, nic se neprojevilo. Proto se tu nasypou entity se VŠEMI
// vestavěnými aspekty a projde se každý pohled z routeru a detail každé entity —
// v aplikaci i ve vygenerovaném prohlížeči. Selhání = výjimka nebo prázdný pohled.
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { novySoucet, ok, nadpis, otevriAplikaci, uzavri } from './lib.mjs';

const s = novySoucet('Všechny pohledy');
const { prohlizec, stranka } = await otevriAplikaci(s);

const posun = (dni) => { const d = new Date(); d.setDate(d.getDate() + dni); return d.toISOString().slice(0, 10); };

// Jedna entita na každý vestavěný aspekt + propojená síť kolem portfolia.
await stranka.evaluate(({ dnes, zitra, vcera }) => {
  const entity = [
    { id: 'pf', title: 'Portfolio Kouř', aspects: ['Portfolio'], attributes: { status: 'active', pf_od: vcera, mission: 'Poslání', owner: 'os', next_review: vcera, review_every: 'monthly', budget: 10 } },
    { id: 'os', title: 'Osoba Kouř', aspects: ['Person'], links: [{ to: 'pa', type: 'related' }] },
    { id: 'pa', title: 'Projekt Kouř', aspects: ['Project'], attributes: { status: 'active', project_start: vcera, deadline: zitra, budget: 5 }, links: [{ to: 'pf', type: 'partOf' }] },
    { id: 'pb', title: 'Podprojekt Kouř', aspects: ['Project'], attributes: { status: 'planned' }, links: [{ to: 'pa', type: 'partOf' }] },
    { id: 'ta', title: 'Úkol Kouř', aspects: ['Task'], attributes: { status: 'todo', deadline: dnes }, links: [{ to: 'pb', type: 'partOf' }], tags: ['kour'] },
    { id: 'ev', title: 'Schůzka Kouř', aspects: ['Event'], attributes: { start: zitra + 'T10:00', end: zitra + 'T11:00' }, links: [{ to: 'pa', type: 'partOf' }] },
    { id: 'go', title: 'Cíl Kouř', aspects: ['Goal'], links: [{ to: 'pf', type: 'partOf' }, { to: 'pa', type: 'related' }] },
    { id: 'rv', title: 'Revize Kouř', aspects: ['Note'], tags: ['revize-portfolia'], links: [{ to: 'pf', type: 'partOf' }], body: '# Revize\n\n- [[Projekt Kouř]]\n\n{{status:Portfolio Kouř}} {{status:Projekt Kouř}}' }
  ];
  const mapa = getActiveAspects();
  Object.keys(mapa).forEach((k, i) => {
    if (entity.some(e => (e.aspects || []).includes(k))) return;
    entity.push({ id: 'asp' + i, title: 'Aspekt ' + k, aspects: [k], body: 'Text [[Projekt Kouř]]', tags: ['kour'] });
  });
  db.entities = entity.map(e => newEntity(e));
  render();
}, { dnes: posun(0), zitra: posun(1), vcera: posun(-1) });
await stranka.waitForTimeout(400);

const POHLEDY = ['dashboard', 'inbox', 'all', 'tasks', 'calendar', 'search', 'tags', 'reminders', 'flags', 'trash',
  'timetracking', 'topics', 'tools', 'links', 'views', 'comments', 'templates', 'related', 'replace', 'data-io',
  'settings', 'portfolios', 'outline'];

async function projdi(str, pohledy, ids, nazev, chyby) {
  for (const v of pohledy) {
    const pred = chyby.length;
    const vysl = await str.evaluate((v) => {
      try {
        state.view = v; state.detailId = (v === 'outline') ? 'pf' : state.detailId;
        if (v === 'outline') state.outlineRoot = 'pf';
        render();
        const m = document.getElementById('main');
        return { delka: m ? m.innerText.trim().length : 0 };
      } catch (e) { return { chyba: e.message }; }
    }, v);
    await str.waitForTimeout(80);
    ok(s, !vysl.chyba && vysl.delka > 0 && chyby.length === pred, nazev + ': pohled ' + v, vysl.chyba || chyby.slice(pred));
  }
  // Pohled Vše musí opravdu ukázat řádky — „nic nezobrazuje" byla ta chyba.
  const radku = await str.evaluate(() => { state.view = 'all'; render(); return document.querySelectorAll('#main [data-entity], #main tr').length; });
  ok(s, radku >= ids.length, nazev + ': pohled Vše ukazuje entity (' + radku + ')');
  let spatne = [];
  for (const id of ids) {
    const pred = chyby.length;
    const vysl = await str.evaluate((id) => {
      try {
        state.view = 'detail'; state.detailId = id; state.detailMode = 'read'; render();
        return { delka: document.getElementById('main').innerText.trim().length };
      } catch (e) { return { chyba: e.message }; }
    }, id);
    if (vysl.chyba || !vysl.delka || chyby.length > pred) spatne.push(id + ': ' + (vysl.chyba || chyby.slice(pred).join(' | ') || 'prázdné'));
  }
  ok(s, spatne.length === 0, nazev + ': detail každé entity (' + ids.length + ')', spatne);
}

nadpis('Aplikace');
const ids = await stranka.evaluate(() => db.entities.map(e => e.id));
await projdi(stranka, POHLEDY, ids, 'aplikace', s.chyby);
// Editace portfolia i projektu (formulář s relací Vlastník a novými poli).
for (const id of ['pf', 'pa']) {
  const vysl = await stranka.evaluate((id) => {
    try { state.view = 'detail'; state.detailId = id; state.detailMode = 'edit'; render();
      return document.getElementById('main').innerText.length; } catch (e) { return 'CHYBA ' + e.message; }
  }, id);
  ok(s, typeof vysl === 'number' && vysl > 0, 'aplikace: editace ' + id, vysl);
  await stranka.evaluate(() => { state.detailMode = 'read'; render(); });
}
// Paleta a menu se staví nad stejnými daty.
ok(s, await stranka.evaluate(() => { try { return paletaSestavPrikazy().length > 0; } catch (e) { return e.message; } }) === true, 'aplikace: paleta příkazů');
ok(s, await stranka.evaluate(() => { try { buildMenuModel(); return true; } catch (e) { return e.message; } }) === true, 'aplikace: hlavní nabídka');

nadpis('Statický prohlížeč');
const html = await stranka.evaluate(() => buildStaticViewerHtml());
const soubor = path.join(tmpdir(), 'pim-test-vsechny-pohledy.html');
writeFileSync(soubor, html);
const chyby2 = [];
const s2 = await (await prohlizec.newContext()).newPage();
s2.on('pageerror', e => chyby2.push(e.message));
await s2.goto('file://' + soubor);
await s2.waitForTimeout(1500);
ok(s, chyby2.length === 0, 'prohlížeč: načtení bez chyby', chyby2);
await projdi(s2, ['all', 'tasks', 'calendar', 'search', 'tags', 'links', 'views', 'templates', 'inbox', 'outline'], ids, 'prohlížeč', chyby2);

await prohlizec.close();
process.exit(uzavri(s));
