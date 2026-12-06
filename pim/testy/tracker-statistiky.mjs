// Tracker: podrobné statistiky z historie v detailu (období, tempo, trend, cíl,
// rekordy, aktivita, prognóza). Ověřuje výpočet na známé řadě a že se do dat nesahá.
import { novySoucet, ok, nadpis, otevriAplikaci, uzavri } from './lib.mjs';

const soucet = novySoucet('Tracker: statistiky');
const { prohlizec, stranka } = await otevriAplikaci(soucet);

// Váha: 400 dní, každý den −0,05 kg z 100 kg → dnes 80 kg; cíl 75 kg.
await stranka.evaluate(() => {
  const DEN = 86400000, nyni = Date.now();
  const hist = [{ ts: new Date(nyni - 400 * DEN).toISOString(), oldValue: null, newValue: 100, delta: 0, note: 'start' }];
  let v = 100;
  for (let d = 399; d >= 0; d--) {
    const nova = Math.round((v - 0.05) * 1000) / 1000;
    hist.push({ ts: new Date(nyni - d * DEN).toISOString(), oldValue: v, newValue: nova, delta: nova - v, note: d === 10 ? 'svátky' : '' });
    v = nova;
  }
  db.entities = [
    newEntity({ id: 'w', title: 'Váha', aspects: ['Tracker'],
      attributes: { tracker_value: v, tracker_unit: 'kg', tracker_target: 75, tracker_initial: 100, tracker_history: hist } }),
    newEntity({ id: 'k', title: 'Kávy', aspects: ['Tracker'],
      attributes: { tracker_value: 3, tracker_history: [{ ts: nowIso(), oldValue: null, newValue: 3, delta: 0 }] } })
  ];
  window.__kopie = JSON.stringify(db.entities.map(e => e.attributes));
  setView('detail', { detailId: 'w', detailMode: 'read' });
});
await stranka.waitForTimeout(400);

nadpis('Výpočet');
const a = await stranka.evaluate(() => {
  const x = trackerAnalyza(findEntity('w'));
  return {
    obdobi: x.obdobi.map(o => ({ n: o.dni, z: Math.round(o.zmena * 100) / 100, p: o.pct, t: o.tendence.text, pocet: o.pocet })),
    celkem: Math.round(x.celkem.zmena * 100) / 100, pctCelkem: x.celkem.pct,
    tyden: x.tempo.radky.find(r => r.nazev === 'týden').hodnota,
    trend: x.trendy[0].stabilita, r2: x.trendy[0].regrese.r2,
    serie: x.serie.aktualni.pocet,
    cil: x.cilInfo, prognoza: x.prognoza.radky[0].hodnota,
    srovnani: x.srovnani.map(s => s.nazev), shrnuti: x.shrnuti
  };
});
ok(soucet, a.obdobi.map(o => o.n).join(',') === '7,14,30,91,182,365', 'všech šest období', a.obdobi.map(o => o.n));
const t7 = a.obdobi[0];
ok(soucet, t7.z === -0.35 && t7.pocet === 7, '7 dní: −0,35 kg, 7 změn', t7);
ok(soucet, Math.abs(t7.p - (-0.35 / 80.35 * 100)) < 0.01, '7 dní: procento proti stavu na začátku období', t7.p);
ok(soucet, a.celkem === -20 && Math.abs(a.pctCelkem + 20) < 1e-9, 'celé sledování −20 kg (−20 %)', a);
ok(soucet, Math.abs(a.tyden + 0.35) < 0.001, 'průměrné tempo −0,35 kg za týden', a.tyden);
ok(soucet, a.obdobi[5].t.includes('klesá'), 'tendence za rok klesá', a.obdobi[5].t);
ok(soucet, a.r2 > 0.99 && a.trend === 'pravidelný', 'pravidelný trend (R² ≈ 1)', a.r2);
ok(soucet, a.serie === 400, 'aktuální série 400 poklesů', a.serie);
ok(soucet, !a.cil.splneno && Math.abs(a.cil.zbyva + 5) < 1e-9, 'do cíle zbývá −5 kg', a.cil.zbyva);
ok(soucet, Math.abs(a.cil.ujetoPct - 80) < 1e-6, 'ujeto 80 % cesty', a.cil.ujetoPct);
const eta = a.cil.odhady[0];
ok(soucet, eta.dni && Math.abs(eta.dni - 100) < 1, 'odhad cíle za ~100 dní', eta);
ok(soucet, Math.abs(a.prognoza - (80 - 0.05 * 30.44)) < 0.01, 'prognóza za měsíc ≈ 78,48', a.prognoza);
ok(soucet, a.srovnani.length === 3, 'srovnání 7/30/91 dní (na rok proti roku je historie krátká)', a.srovnani);
ok(soucet, /klesla o 1\.5 kg \(−1\.8 %\)/.test(a.shrnuti[0]) && /cíle kolem/.test(a.shrnuti.join(' ')), 'shrnutí', a.shrnuti);

nadpis('Zobrazení');
const dom = await stranka.evaluate(() => {
  const s = document.querySelector('section.tracker-analyza');
  return {
    je: !!s,
    sekce: Array.from(s.querySelectorAll('details.tracker-analyza-sekce')).map(d => d.id.replace('tracker-sekce-', '') + (d.open ? '+' : '')),
    radku: s.querySelectorAll('#tracker-sekce-obdobi tbody tr').length,
    text: s.textContent
  };
});
ok(soucet, dom.je, 'sekce Statistiky je v detailu');
ok(soucet, dom.sekce.join(',') === 'obdobi+,tempo,cil+,rekordy,zmeny,aktivita,prognoza', 'sekce a výchozí rozbalení', dom.sekce);
ok(soucet, dom.radku === 7, 'tabulka období má 6 období + celé sledování', dom.radku);
ok(soucet, dom.text.includes('Největší jednorázový pokles: −0.05 kg'), 'rekord poklesu s jednotkou', dom.text.match(/Největší jednorázový pokles[^\n]{0,60}/));
ok(soucet, !/NaN|undefined|Infinity/.test(dom.text), 'nikde NaN / undefined / Infinity');

nadpis('Rozbalení přežije změnu hodnoty');
await stranka.click('#tracker-sekce-rekordy > summary');
await stranka.click('button[data-tracker-delta="1"]');
const otevrene = await stranka.evaluate(() => document.getElementById('tracker-sekce-rekordy').open);
ok(soucet, otevrene, 'Rekordy zůstaly rozbalené');
await stranka.click('#tracker-zahodit-btn');

nadpis('Málo dat a edit mód');
await stranka.evaluate(() => setView('detail', { detailId: 'k', detailMode: 'read' }));
await stranka.waitForTimeout(200);
ok(soucet, !(await stranka.$('section.tracker-analyza')), 'jen startovní záznam → statistiky se neukazují');
await stranka.evaluate(() => setView('detail', { detailId: 'w', detailMode: 'edit' }));
await stranka.waitForTimeout(300);
ok(soucet, !(await stranka.$('section.tracker-analyza')), 'v editaci se statistiky neukazují');
await stranka.evaluate(() => setView('detail', { detailId: 'w', detailMode: 'read' }));

nadpis('Krajní případy');
const kraj = await stranka.evaluate(() => {
  const DEN = 86400000, nyni = Date.now();
  const e = newEntity({ id: 'z', title: 'Zůstatek', aspects: ['Tracker'], attributes: { tracker_value: 0, tracker_target: 0, tracker_history: [
    { ts: new Date(nyni - 3 * DEN).toISOString(), oldValue: null, newValue: 0, delta: 0 },
    { ts: new Date(nyni - 2 * DEN).toISOString(), oldValue: 0, newValue: -5, delta: -5 },
    { ts: new Date(nyni - DEN).toISOString(), oldValue: -5, newValue: 0, delta: 5, note: 'výplata' }
  ] } });
  const html = trackerAnalyzaHtml(e);
  return { html: html.replace(/<[^>]+>/g, ' '), splneno: trackerAnalyza(e).cilInfo.splneno };
});
ok(soucet, !/NaN|undefined|Infinity/.test(kraj.html), 'nulové hodnoty a cíl 0 bez NaN', kraj.html.slice(0, 300));
ok(soucet, /nárůst: \+5 .*výplata/.test(kraj.html), 'rekord nese poznámku', kraj.html.match(/nárůst[^\n]{0,80}/));
ok(soucet, kraj.splneno, 'cíl 0 při hodnotě 0 je splněný');

nadpis('Data');
const beze = await stranka.evaluate(() => window.__kopie === JSON.stringify(db.entities.map(e => e.attributes)));
ok(soucet, beze, 'výpočet ani zobrazení nic nezapsaly do dat (kanárek na obě entity)');

await prohlizec.close();
process.exit(uzavri(soucet));
