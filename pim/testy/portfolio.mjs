// PORTFOLIO — detail, přehled, rychlé přidání, pořadí, revize a statický prohlížeč.
// Zařazení do portfolia je obyčejná vazba partOf; hlídá se hlavně, že se počty
// a signály počítají správně a že revize i pořadí mění jen to, co mají.
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { novySoucet, ok, nadpis, otevriAplikaci, nasypej, otevriDetail, uzavri } from './lib.mjs';

const s = novySoucet('Portfolio');
const { prohlizec, stranka } = await otevriAplikaci(s);

const posun = (dni) => { const d = new Date(); d.setDate(d.getDate() + dni); return d.toISOString().slice(0, 10); };
const STARE = new Date(Date.now() - 40 * 86400000).toISOString();

await nasypej(stranka, [
  { id: 'pf', title: 'Klient Alfa', aspects: ['Portfolio'],
    attributes: { mission: 'Kanarek-POSLANI', status: 'active', owner: 'os', review_every: 'monthly', next_review: posun(-3), budget: 100 } },
  { id: 'os', title: 'Jana Nováková', aspects: ['Person'] },
  { id: 'pa', title: 'Projekt Web', aspects: ['Project'], attributes: { status: 'active', deadline: posun(30), budget: 60 },
    links: [{ to: 'pf', type: 'partOf' }, { to: 'cil', type: 'related' }] },
  { id: 'pb', title: 'Projekt Tichý', aspects: ['Project'], attributes: { status: 'active', budget: 70 },
    links: [{ to: 'pf', type: 'partOf' }], updated_at: STARE, created_at: STARE },
  { id: 'pc', title: 'Projekt Plán', aspects: ['Project'], attributes: { status: 'planned' }, links: [{ to: 'pf', type: 'partOf' }] },
  { id: 'pd', title: 'Projekt Hotový', aspects: ['Project'], attributes: { status: 'done' }, links: [{ to: 'pf', type: 'partOf' }] },
  { id: 'sub', title: 'Podprojekt Web', aspects: ['Project'], links: [{ to: 'pa', type: 'partOf' }] },
  { id: 'sub2', title: 'Podpodprojekt Web', aspects: ['Project'], attributes: { status: 'paused' }, links: [{ to: 'sub', type: 'partOf' }] },
  { id: 't1', title: 'Úkol hotový', aspects: ['Task'], attributes: { status: 'done' }, links: [{ to: 'pa', type: 'partOf' }] },
  { id: 't2', title: 'Úkol pozdě', aspects: ['Task'], attributes: { status: 'todo', deadline: posun(-2) }, links: [{ to: 'sub', type: 'partOf' }] },
  { id: 't3', title: 'Úkol zítra', aspects: ['Task'], attributes: { status: 'todo', deadline: posun(1) }, links: [{ to: 'pa', type: 'partOf' }] },
  { id: 'cil', title: 'Cíl Růst', aspects: ['Goal'], links: [{ to: 'pf', type: 'partOf' }] },
  { id: 'cil2', title: 'Cíl Osamělý', aspects: ['Goal'], links: [{ to: 'pf', type: 'partOf' }] },
  { id: 'doc', title: 'Smlouva', aspects: ['Document'], links: [{ to: 'pf', type: 'partOf' }] },
  { id: 'jiny', title: 'Projekt Mimo', aspects: ['Project'] },
  { id: 'kan', title: 'KANÁREK', aspects: ['Note'], links: [{ to: 'jiny', type: 'partOf' }] }
]);
await stranka.evaluate(() => { findEntity('pb').updated_at = new Date(Date.now() - 40 * 86400000).toISOString(); });

nadpis('Detail portfolia');
await otevriDetail(stranka, 'pf');
const text = await stranka.evaluate(() => (document.querySelector('.pf-dashboard') || {}).textContent || '');
const celyDetail = await stranka.evaluate(() => document.getElementById('main').textContent);
ok(s, celyDetail.includes('Kanarek-POSLANI') && celyDetail.split('Kanarek-POSLANI').length === 2, 'poslání je v detailu právě jednou');
ok(s, celyDetail.includes('Jana Nováková'), 'vlastník je v detailu');
const zdravi = await stranka.evaluate(() => Object.fromEntries([...document.querySelectorAll('.pf-zdravi li')]
  .map(li => [li.querySelector('.pf-zdravi-popis').textContent, li.querySelector('.pf-zdravi-cislo').textContent])));
ok(s, zdravi['Běží'] === '3' && zdravi['Plánované'] === '1' && zdravi['Pozastavené'] === '1' && zdravi['Hotové'] === '1',
  'pruh zdraví počítá projekty podle stavu, i podprojekty', zdravi);
ok(s, zdravi['Otevřené úkoly'] === '2' && zdravi['Úkoly po termínu'] === '1', 'a úkoly i z podprojektu', zdravi);
const karty = await stranka.evaluate(() => [...document.querySelectorAll('.pf-karty .pf-karta-nazev')].map(h => h.textContent.trim()));
const kartyText = karty.join('|');
ok(s, kartyText.includes('Projekt Web') && kartyText.includes('Podprojekt Web') && kartyText.includes('Podpodprojekt Web') &&
  !kartyText.includes('Projekt Hotový'), 'karty: projekty i podprojekty (i o úroveň hlouběji), hotový ne', karty);
const kartaDle = (nazev) => stranka.evaluate((nazev) => [...document.querySelectorAll('.pf-karty .pf-karta')]
  .find(k => k.querySelector('.pf-karta-nazev').textContent.trim().replace(/^\W+/, '').startsWith(nazev)).textContent, nazev);
const karta = await kartaDle('Projekt Web');
ok(s, karta.includes('1 podprojekt') && karta.includes('1 z 2 úkolů hotovo'), 'karta projektu počítá jen vlastní úkoly, podprojekt zvlášť', karta);
ok(s, /Další krok:[^A-Za-z]*Úkol zítra/.test(karta), 'další krok je vlastní úkol s nejbližším termínem', karta);
const kartaSub = await kartaDle('Podprojekt Web');
ok(s, kartaSub.includes('Podprojekt: Projekt Web') && /Další krok:[^A-Za-z]*Úkol pozdě/.test(kartaSub) && kartaSub.includes('0 z 1 úkolů'),
  'karta podprojektu: nadřazený projekt, vlastní úkol a další krok', kartaSub);
const signaly = await stranka.evaluate(() => [...document.querySelectorAll('.pf-signaly li')].map(li => li.textContent));
ok(s, signaly.some(x => x.includes('Projekt Tichý') && x.includes('nemá další krok')), 'signál: projekt bez dalšího kroku', signaly);
ok(s, signaly.some(x => x.includes('Podprojekt Web') && x.includes('1 úkol po termínu')), 'signál: úkol po termínu u podprojektu', signaly);
ok(s, signaly.some(x => x.includes('Projekt Tichý') && x.includes('ticho')), 'signál: dlouhé ticho', signaly);
ok(s, signaly.some(x => x.includes('Cíl Osamělý')), 'signál: cíl bez projektu', signaly);
ok(s, !signaly.some(x => x.includes('Cíl Růst')), 'cíl propojený vazbou s projektem signál nemá', signaly);
ok(s, signaly.some(x => x.includes('revize portfolia')), 'signál: prošlá revize', signaly);
ok(s, text.includes('(překročeno)'), 'rozpočet projektů nad rozpočtem portfolia je vidět');
ok(s, text.includes('Smlouva') && text.includes('Podklady (1)'), 'podklady: dokument v portfoliu');
ok(s, await stranka.evaluate(() => !!document.querySelector('.pf-osa')), 'časová osa se vykreslila');
ok(s, await stranka.evaluate(() => [...document.querySelectorAll('.pf-dashboard a[data-entity]')].every(a => a.getAttribute('href'))),
  'položky jsou odkazy s href');

nadpis('Drobečky v detailu projektu');
await otevriDetail(stranka, 'sub');
const drob = await stranka.evaluate(() => { const n = document.querySelector('.pf-drobecky'); return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; });
ok(s, drob.includes('Klient Alfa › Projekt Web › Podprojekt Web'), 'podprojekt ukazuje cestu přes nadřazený projekt', drob);
await otevriDetail(stranka, 'pf');
const nabidka = await stranka.evaluate(() => [...document.querySelectorAll('#pf-existujici option')].map(o => o.value));
ok(s, !nabidka.includes('sub') && !nabidka.includes('sub2') && nabidka.includes('jiny'), 'zařadit existující nenabízí podprojekty, které už v portfoliu jsou', nabidka);
await stranka.evaluate(() => openQuickTask());
await stranka.waitForTimeout(200);
const vSkupine = await stranka.evaluate(() => [...document.querySelectorAll('#qt-project optgroup')]
  .find(g => g.label.includes('Klient Alfa')).querySelectorAll('option').length);
ok(s, vSkupine === 6, 'rychlý úkol: podprojekty jsou ve skupině portfolia', vSkupine);
await stranka.evaluate(() => document.getElementById('dialog-quick-task').close());

nadpis('Rychlé přidání a zařazení existujícího projektu');
await otevriDetail(stranka, 'pf');
await stranka.fill('#pf-nova-nazev', 'Nový A\nNový B');
await stranka.click('#pf-nova-pridat');
await stranka.waitForTimeout(400);
const nove = await stranka.evaluate(() => db.entities.filter(e => /^Nový [AB]$/.test(e.title))
  .map(e => e.aspects.join() + ':' + e.links.map(l => l.type + '>' + l.to).join()));
ok(s, nove.length === 2 && nove.every(x => x === 'Project:partOf>pf'), 'víc řádků = víc projektů v portfoliu', nove);
await stranka.selectOption('#pf-existujici', 'jiny');
await stranka.click('#pf-existujici-pridat');
await stranka.waitForTimeout(400);
ok(s, await stranka.evaluate(() => findEntity('jiny').links.some(l => l.type === 'partOf' && l.to === 'pf')), 'existující projekt zařazen');
ok(s, await stranka.evaluate(() => findEntity('kan').links.map(l => l.type + '>' + l.to).join() === 'partOf>jiny'), 'kanárek beze změny');

nadpis('Pořadí projektů');
const poradi = () => stranka.evaluate(() => [...document.querySelectorAll('.pf-karty')][0].querySelectorAll('.pf-karta-nazev').length &&
  [...[...document.querySelectorAll('.pf-karty')][0].querySelectorAll('.pf-karta-nazev')].map(h => h.textContent.trim().split(' ')[0] + ' ' + h.textContent.trim().split(' ')[1]));
const pred = await poradi();
await stranka.evaluate(() => document.querySelector('button[data-pf-projekt="pb"][data-pf-posun="-1"]').click());
await stranka.waitForTimeout(400);
const po = await poradi();
ok(s, pred.indexOf('Projekt Tichý') - 1 === po.indexOf('Projekt Tichý'), 'projekt se posunul o místo výš', { pred, po });
ok(s, await stranka.evaluate(() => Array.isArray(findEntity('pf').portfolioPoradi)), 'pořadí je uložené v portfoliu');

nadpis('Revize');
await stranka.click('#pf-revize');
await stranka.waitForTimeout(300);
ok(s, await stranka.evaluate(() => document.getElementById('pf-revize-dialog').open), 'průvodce revizí se otevřel');
await stranka.selectOption('select[data-pf-rev-projekt="pb"]', 'paused');
await stranka.fill('input[data-pf-rev-poznamka="pb"]', 'Kanarek-DUVOD');
await stranka.click('#pf-rev-ulozit');
await stranka.waitForTimeout(400);
const rev = await stranka.evaluate(() => {
  const r = db.entities.find(e => (e.tags || []).includes('revize-portfolia'));
  return { stav: findEntity('pb').attributes.status, stavWeb: findEntity('pa').attributes.status,
    telo: r && r.body, vazba: r && r.links.some(l => l.type === 'partOf' && l.to === 'pf'),
    pristi: findEntity('pf').attributes.next_review };
});
ok(s, rev.stav === 'paused' && rev.stavWeb === 'active', 'revize změnila jen zvolený projekt', rev);
ok(s, rev.telo && rev.telo.includes('Kanarek-DUVOD') && rev.vazba, 'zápis revize je poznámka v portfoliu', rev);
ok(s, rev.pristi && rev.pristi > posun(20), 'příští revize se posunula podle rytmu', rev.pristi);
ok(s, await stranka.evaluate(() => document.querySelector('.pf-dashboard').textContent.includes('Historie revizí (1)')), 'historie revizí v detailu');

nadpis('Přehled, paleta a rychlý úkol');
await stranka.evaluate(() => setView('portfolios'));
await stranka.waitForTimeout(400);
ok(s, await stranka.evaluate(() => !document.getElementById('nav-portfolios').hidden), 'karta Portfolia v navigaci je vidět');
ok(s, await stranka.evaluate(() => !!document.querySelector('.pf-prehled a[href][data-entity="pf"]')), 'přehled nabízí portfolio jako odkaz');
ok(s, await stranka.evaluate(() => paletaSestavPrikazy().some(p => p.id === 'portfolio:pf')), 'paleta nabízí portfolio');
await stranka.evaluate(() => openQuickTask());
await stranka.waitForTimeout(200);
const skupiny = await stranka.evaluate(() => [...document.querySelectorAll('#qt-project optgroup')].map(g => g.label));
ok(s, skupiny[0] === '🗂️ Klient Alfa',
  'rychlý úkol seskupuje projekty podle portfolia', skupiny);
await stranka.evaluate(() => document.getElementById('dialog-quick-task').close());

nadpis('Převod polí start/end z první verze');
const prevod = await stranka.evaluate(() => {
  const d = { entities: [
    { id: 'm1', aspects: ['Project'], attributes: { start: '2026-11-01' } },
    { id: 'm2', aspects: ['Portfolio'], attributes: { start: '2026-01-01', end: '2026-12-31' } },
    { id: 'm3', aspects: ['Project', 'Event'], attributes: { start: '2026-11-01T10:00' } },
    { id: 'm4', aspects: ['Project'], attributes: { start: '2026-11-01' }, customFields: [{ key: 'start', type: 'date' }] }
  ] };
  const n = prevedPoleProjektuAPortfolia(d);
  return { n, a: d.entities.map(e => JSON.stringify(e.attributes)) };
});
ok(s, prevod.n === 3 && prevod.a[0] === '{"project_start":"2026-11-01"}' && prevod.a[1] === '{"pf_od":"2026-01-01","pf_do":"2026-12-31"}',
  'projekt i portfolio dostanou hodnoty pod novými klíči', prevod);
ok(s, prevod.a[2].includes('"start":"2026-11-01T10:00"') && prevod.a[3].includes('"start"'),
  'událost a vlastní pole start zůstanou nedotčené', prevod);

nadpis('Statický prohlížeč');
const html = await stranka.evaluate(() => buildStaticViewerHtml());
const soubor = path.join(tmpdir(), 'pim-test-portfolio.html');
writeFileSync(soubor, html);
const chyby = [];
const s2 = await (await prohlizec.newContext()).newPage();
s2.on('pageerror', e => chyby.push(e.message));
await s2.goto('file://' + soubor);
await s2.waitForTimeout(1500);
await s2.evaluate(() => { state.view = 'detail'; state.detailId = 'pf'; render(); });
await s2.waitForTimeout(600);
const vText = await s2.evaluate(() => document.getElementById('main').textContent + ((document.querySelector('.pf-dashboard') || {}).textContent ? '' : 'BEZ-DASHBOARDU'));
ok(s, vText.includes('Kanarek-POSLANI') && vText.includes('Projekt Web') && !vText.includes('BEZ-DASHBOARDU'), 'prohlížeč ukazuje detail portfolia');
ok(s, await s2.evaluate(() => !document.getElementById('pf-revize') && !document.getElementById('pf-nova-nazev')), 'bez editačních prvků');
await s2.evaluate(() => { state.view = 'detail'; state.detailId = 'sub'; render(); });
await s2.waitForTimeout(500);
ok(s, await s2.evaluate(() => !!document.querySelector('.pf-drobecky')), 'drobečky i v prohlížeči');
ok(s, chyby.length === 0, 'prohlížeč nevyhodil chybu', chyby);

await prohlizec.close();
process.exit(uzavri(s));
