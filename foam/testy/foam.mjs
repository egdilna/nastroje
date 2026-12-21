// Testy aplikace Foam proti simulovanému GitHubu (Git Data API v paměti).
//   node foam/testy/foam.mjs
// Aplikace se načte tak, jak ji dostane uživatel, a volá skutečné adresy
// api.github.com – odpovídá jim simulace přes Playwright `route`.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const ZDE = path.dirname(fileURLToPath(import.meta.url));
const APLIKACE = 'file://' + path.resolve(ZDE, '..', 'index.html');
let proslo = 0, selhalo = 0; const chyby = [];
function ok(podminka, popis, detail) {
  if (podminka) { proslo++; console.log('  ✓ ' + popis); }
  else { selhalo++; console.log('  ✗ SELHALO: ' + popis); if (detail !== undefined) console.log('      ' + JSON.stringify(detail).slice(0, 400)); }
}
const nadpis = t => console.log('\n— ' + t);

// ---------- simulovaný git ----------
const bloby = new Map();            // sha → text
const commity = new Map();          // sha → { strom: Map(cesta → blobSha), rodic, zprava, datum }
let hlava = null;
const sha = t => crypto.createHash('sha1').update(t).digest('hex');
function blob(text) { const s = sha('blob' + text); bloby.set(s, text); return s; }
function commit(strom, zprava) {
  const s = sha('c' + Math.random() + zprava);
  commity.set(s, { strom, rodic: hlava, zprava, datum: new Date().toISOString() });
  hlava = s;
  return s;
}
function zapisVen(soubory, zprava) { // cizí zápis (jako z VS Code)
  const strom = new Map(commity.get(hlava).strom);
  for (const [c, t] of Object.entries(soubory)) { if (t === null) strom.delete(c); else strom.set(c, blob(t)); }
  commit(strom, zprava || 'cizí');
}
const text = c => { const b = commity.get(hlava).strom.get(c); return b ? bloby.get(b) : null; };
const stromy = new Map(); // sha stromu → Map
function stromSha(m) { const s = sha('t' + JSON.stringify(Array.from(m.entries()).sort())); stromy.set(s, m); return s; }

commit(new Map(), 'init');
zapisVen({
  'README.md': '# Repo\n',
  'poznamky/index.md': '# Rozcestník\n\nViz [[alfa]] a [[beta#Cíle]]. Chybí [[neexistujici]].\n\n![[beta#Cíle]]\n\n```foam-query\nfilter:\n  jexl: "resource.properties.stav == \'aktivni\'"\nselect: [title, properties.stav]\nformat: table\n```\n\nText s {++vložením++} a {>>komentářem<<} #rozcestnik\n',
  'poznamky/projekty/alfa.md': '---\ntitle: Projekt Alfa\nstav: aktivni\ntermin: 2026-12-31\ntags: [projekt, prace/eg]\ncreated: 2026-01-01 10:00\nupdated: 2026-01-02 10:00\n---\n# Projekt Alfa\n\nOdkaz na [[beta]].\n\n- [ ] první úkol\n- [x] hotový úkol\n',
  'poznamky/projekty/beta.md': '# Beta\n\n## Cíle\n\nCílem je KANAR-B.\n\n## Jiné\n\nNic. Zmínka o Projekt Alfa bez odkazu.\n',
  'poznamky/journal/2026-12-14.md': '# 2026-12-14\n\nVčera.\n',
  'poznamky/.foam/templates/daily-note.md': '---\nfoam_template:\n  name: Denní\n---\n# ${FOAM_DATE_YEAR}-${FOAM_DATE_MONTH}-${FOAM_DATE_DATE}\n\nPředchozí: $FOAM_PREVIOUS_DAILY_NOTE\n',
  'poznamky/.foam/templates/schuzka.md': '---\nfoam_template:\n  name: Schůzka\n  description: Zápis\n---\n# $FOAM_TITLE\n\n## Účastníci\n',
  'poznamky/.foam/queries/aktivni.yaml': 'name: Aktivní projekty\nfilter: "#projekt"\n',
  'poznamky/.vscode/settings.json': '{\n  // komentář\n  "foam.openDailyNote.directory": "journal",\n}\n',
  'mimo/jine.md': '# Mimo složku\n'
}, 'data');

const volani = [];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS' };
const json = (route, status, body) => route.fulfill({ status, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
async function obsluha(route) {
  const req = route.request();
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
  const url = new URL(req.url());
  const p = decodeURIComponent(url.pathname).replace(/^\/repos\/o\/r/, '');
  volani.push(req.method() + ' ' + p);
  const zapis = req.method() !== 'GET';
  if (zapis && req.headers()['authorization'] !== 'Bearer tok') return json(route, 401, { message: 'Bad credentials' });
  const telo = () => JSON.parse(req.postData() || '{}');
  let m;
  if (p === '/git/ref/heads/main') return json(route, 200, { object: { sha: hlava } });
  if ((m = p.match(/^\/git\/commits\/(\w+)$/)) && req.method() === 'GET') {
    const c = commity.get(m[1]); if (!c) return json(route, 404, {});
    return json(route, 200, { sha: m[1], tree: { sha: stromSha(c.strom) } });
  }
  if ((m = p.match(/^\/git\/trees\/(\w+)$/)) && req.method() === 'GET') {
    const t = stromy.get(m[1]);
    return json(route, 200, { truncated: false, tree: Array.from(t.entries()).map(([path, s]) => ({ path, sha: s, type: 'blob', mode: '100644' })) });
  }
  if ((m = p.match(/^\/git\/blobs\/(\w+)$/))) return json(route, 200, { content: Buffer.from(bloby.get(m[1]) || '', 'utf8').toString('base64'), encoding: 'base64' });
  if (p === '/git/blobs' && req.method() === 'POST') { const b = telo(); return json(route, 201, { sha: blob(Buffer.from(b.content, 'base64').toString('utf8')) }); }
  if (p === '/git/trees' && req.method() === 'POST') {
    const b = telo(); const zaklad = new Map(stromy.get(b.base_tree));
    b.tree.forEach(e => { if (e.sha === null) zaklad.delete(e.path); else zaklad.set(e.path, e.sha); });
    return json(route, 201, { sha: stromSha(zaklad) });
  }
  if (p === '/git/commits' && req.method() === 'POST') {
    const b = telo(); const s = sha('c' + Math.random());
    commity.set(s, { strom: stromy.get(b.tree), rodic: b.parents[0], zprava: b.message, datum: new Date().toISOString(), cekajici: true });
    return json(route, 201, { sha: s });
  }
  if (p === '/git/refs/heads/main' && req.method() === 'PATCH') {
    const b = telo(); const c = commity.get(b.sha);
    if (c.rodic !== hlava && !b.force) return json(route, 422, { message: 'Update is not a fast forward' });
    hlava = b.sha; return json(route, 200, { object: { sha: hlava } });
  }
  if (p === '/commits') {
    const cesta = url.searchParams.get('path'); const out = []; let c = hlava, pred = null;
    while (c) { const x = commity.get(c); const b = x.strom.get(cesta); if (b && b !== pred) out.push({ sha: c, commit: { message: x.zprava, author: { name: 'T', date: x.datum } } }); pred = b; c = x.rodic; }
    return json(route, 200, out);
  }
  if ((m = p.match(/^\/contents\/(.+)$/))) {
    const c = commity.get(url.searchParams.get('ref')); const b = c && c.strom.get(m[1]);
    if (!b) return json(route, 404, {});
    return json(route, 200, { sha: b, content: Buffer.from(bloby.get(b), 'utf8').toString('base64') });
  }
  return json(route, 404, { message: 'nic ' + p });
}

const prohlizec = await chromium.launch();
const kontext = await prohlizec.newContext({ viewport: { width: 1280, height: 1000 } });
await kontext.route(/^https:\/\/api\.github\.com\//, obsluha);
async function stranka(hash = '') {
  const st = await kontext.newPage();
  st.on('pageerror', e => chyby.push(e.message));
  st.on('dialog', d => d.accept());
  await st.goto(APLIKACE + hash);
  await st.evaluate(() => {
    localStorage.setItem('foamweb_nastaveni', JSON.stringify({ owner: 'o', repo: 'r', vetev: 'main', slozka: 'poznamky', autoUlozit: false }));
    localStorage.setItem('pim_gh_token', 'tok');
  });
  await st.reload();
  await st.waitForFunction(() => typeof S !== 'undefined' && S.nacteno, null, { timeout: 10000 }).catch(() => {});
  await st.waitForTimeout(300);
  return st;
}
const h1 = st => st.evaluate(() => document.querySelector('#obsah h1').textContent);

let st = await stranka();
nadpis('Načtení');
ok(await st.evaluate(() => S.nacteno && S.poznamky.size === 4), 'načteny 4 poznámky ze složky (ne šablony, ne mimo složku)', await st.evaluate(() => Array.from(S.poznamky.keys())));
ok(await st.evaluate(() => S.vscode['foam.openDailyNote.directory'] === 'journal'), 'settings.json s komentářem a koncovou čárkou přečten');
ok(/poznamky/.test(await h1(st)) || /r/.test(await h1(st)), 'úvodní H1 je název repozitáře', await h1(st));

nadpis('Strom v bočním panelu a šipky');
const prvni = await st.evaluate(() => { const a = document.querySelector('#panel [data-polozka][tabindex="0"]'); a.focus(); return a.textContent; });
ok(/journal/.test(prvni), 'tabovatelná je první položka (složka journal)', prvni);
ok(await st.evaluate(() => document.querySelectorAll('#panel [data-polozka][tabindex="0"]').length === 1), 'roving tabindex: jen jedna položka je v pořadí Tab');
await st.keyboard.press('ArrowLeft');
ok(await st.evaluate(() => document.activeElement.getAttribute('aria-expanded') === 'false' && document.activeElement.nextElementSibling.hidden), 'šipka doleva sbalí složku');
await st.keyboard.press('ArrowRight');
ok(await st.evaluate(() => document.activeElement.getAttribute('aria-expanded') === 'true'), 'šipka doprava rozbalí');
await st.keyboard.press('ArrowRight');
ok(await st.evaluate(() => document.activeElement.textContent === '2026-12-14'), 'druhá šipka doprava vstoupí do složky');
await st.keyboard.press('ArrowLeft');
ok(await st.evaluate(() => /journal/.test(document.activeElement.textContent)), 'šipka doleva z položky skočí na nadřazenou složku');
await st.keyboard.press('ArrowDown'); await st.keyboard.press('ArrowDown');
ok(await st.evaluate(() => /projekty/.test(document.activeElement.textContent)), 'šipka dolů prochází viditelné položky');
await st.keyboard.press('r');
ok(await st.evaluate(() => document.activeElement.textContent === 'Rozcestník'), 'psaní písmen skočí na položku (r → Rozcestník)');
ok(await st.evaluate(() => document.activeElement.tagName === 'A' && document.activeElement.getAttribute('href').startsWith('#n=')), 'poznámky jsou odkazy');
await st.keyboard.press('Enter');
await st.waitForTimeout(300);
ok(await h1(st) === 'Rozcestník', 'Enter otevře poznámku, H1 = název poznámky');
ok(await st.evaluate(() => document.activeElement.tagName === 'H1'), 'fokus přejde na H1');
ok(await st.evaluate(() => document.querySelector('#panel a[aria-current="page"]').textContent === 'Rozcestník'), 'otevřená poznámka má ve stromu aria-current');

nadpis('Vykreslení poznámky');
const r = await st.evaluate(() => ({
  odkazy: Array.from(document.querySelectorAll('#telo-poznamky a.wikiodkaz')).map(a => a.textContent + '|' + a.className),
  vlozeni: (document.querySelector('#telo-poznamky section.vlozeni') || {}).textContent || '',
  dotaz: (document.querySelector('#telo-poznamky section.dotaz table') || {}).textContent || '',
  kritika: !!document.querySelector('ins.cm-vlozeni') && !!document.querySelector('span.cm-komentar'),
  stitek: !!document.querySelector('#telo-poznamky a.stitek[href="#t=rozcestnik"]'),
  h1Pocet: document.querySelectorAll('#obsah h1').length
}));
ok(r.odkazy.some(x => x.startsWith('alfa|')) && r.odkazy.some(x => /zastupny/.test(x)), 'wikiodkazy: existující i zástupný', r.odkazy);
ok(/KANAR-B/.test(r.vlozeni) && /Vloženo z/.test(r.vlozeni), 'vložení sekce ![[beta#Cíle]]', r.vlozeni);
ok(/Projekt Alfa/.test(r.dotaz) && /aktivni/.test(r.dotaz), 'foam-query s jexl nad vlastnostmi', r.dotaz);
ok(r.kritika && r.stitek, 'CriticMarkup a štítek v textu');
ok(r.h1Pocet === 1, 'jen jeden H1 (první nadpis textu se neopakuje)');

await st.evaluate(() => { location.hash = '#n=' + encodeURIComponent('projekty/alfa.md'); });
await st.waitForTimeout(300);
const vl = await st.evaluate(() => Array.from(document.querySelectorAll('table.vlastnosti th')).map(t => t.textContent));
ok(await h1(st) === 'Projekt Alfa', 'H1 z title ve front matter');
ok(vl.includes('Štítky') && vl.includes('stav') && vl.includes('termin') && !vl.includes('title'), 'tabulka vlastností: štítky a vlastní vlastnosti, bez title', vl);
const zp = await st.evaluate(() => document.querySelector('section.propojeni').textContent);
ok(/Zpětné odkazy \(1\)/.test(zp) && /Rozcestník/.test(zp), 'zpětné odkazy', zp.slice(0, 200));
ok(/Nepropojené zmínky \(1\)/.test(zp) && /Beta/.test(zp), 'nepropojená zmínka v Beta', zp);

nadpis('Odškrtnutí úkolu v náhledu');
await st.click('#telo-poznamky input[type="checkbox"]:not([checked])');
await st.waitForTimeout(200);
ok(await st.evaluate(() => S.soubory.get('projekty/alfa.md').text.includes('- [x] první úkol')), 'odškrtnutí se zapsalo do textu');
ok(await st.evaluate(() => document.activeElement.type === 'checkbox'), 'fokus zůstal na zaškrtávacím poli');

nadpis('Úprava a uložení (jeden commit, poslední verze)');
await st.keyboard.press('Shift+Tab'); // pryč z pole
await st.evaluate(() => document.querySelector('#obsah h1').focus());
await st.keyboard.press('e');
await st.waitForTimeout(200);
ok(await st.evaluate(() => document.activeElement.id === 'editor'), 'klávesa E otevře editor s fokusem');
await st.evaluate(() => { const ta = document.getElementById('editor'); ta.setSelectionRange(ta.value.indexOf('Odkaz'), ta.value.indexOf('Odkaz') + 5); });
await st.keyboard.press('Control+b');
ok(await st.evaluate(() => document.getElementById('editor').value.includes('**Odkaz**')), 'Ctrl+B obalí výběr');
await st.evaluate(() => { const ta = document.getElementById('editor'); const i = ta.value.indexOf('beta]]'); ta.setSelectionRange(i + 8, i + 8); });
await st.keyboard.type(' a [[');
await st.waitForTimeout(200);
ok(await st.evaluate(() => document.getElementById('dialog').open), 'napsané [[ otevře výběr poznámky');
await st.keyboard.type('2026');
await st.keyboard.press('Enter');
await st.waitForTimeout(200);
ok(await st.evaluate(() => document.getElementById('editor').value.includes('a [[2026-12-14]]')), 'výběr doplní odkaz', await st.evaluate(() => document.getElementById('editor').value));
await st.keyboard.press('Escape');
await st.waitForTimeout(200);
ok(await h1(st) === 'Projekt Alfa' && await st.evaluate(() => /neuloženo/.test(document.querySelector('.cesta-poznamky').textContent)), 'Escape vrátí čtení, poznámka je neuložená');
ok(await st.evaluate(() => /^updated: 2\d{3}-/m.test(S.soubory.get('projekty/alfa.md').text) && !S.soubory.get('projekty/alfa.md').text.includes('updated: 2026-01-02')), 'datum updated se aktualizovalo');
const pred = commity.size;
await st.keyboard.press('Control+s');
await st.waitForTimeout(800);
ok(commity.size === pred + 1, 'Ctrl+S = jeden commit', commity.size - pred);
ok(/\*\*Odkaz\*\*/.test(text('poznamky/projekty/alfa.md')) && /- \[x\] první úkol/.test(text('poznamky/projekty/alfa.md')), 'v repozitáři je poslední verze se všemi změnami');
ok(text('poznamky/index.md').includes('{++vložením++}'), 'ostatní soubory beze změny');

nadpis('Spor: soubor změněn jinde i tady');
zapisVen({ 'poznamky/projekty/beta.md': '# Beta\n\nCIZÍ ZMĚNA\n' });
await st.evaluate(() => { const f = S.soubory.get('projekty/beta.md'); zmenText('projekty/beta.md', f.text + '\nMOJE ZMĚNA\n'); });
await st.evaluate(() => ulozZmeny());
await st.waitForTimeout(500);
ok(text('poznamky/projekty/beta.md') === '# Beta\n\nCIZÍ ZMĚNA\n', 'cizí změna se nepřepsala');
ok(await st.evaluate(() => S.spory.has('projekty/beta.md') && S.soubory.get('projekty/beta.md').text.includes('MOJE ZMĚNA')), 'spor ohlášen, moje změna zůstala');
await st.evaluate(() => { location.hash = '#n=' + encodeURIComponent('projekty/beta.md'); });
await st.waitForTimeout(300);
ok(await st.$('#spor-prevzit') !== null && await st.$('#spor-prepsat') !== null, 'poznámka nabízí převzít / přepsat');
await st.click('#spor-prepsat'); await st.waitForTimeout(100); await st.click('#potvrd-ano'); await st.waitForTimeout(800);
ok(text('poznamky/projekty/beta.md').includes('MOJE ZMĚNA'), 'přepsání zapsalo mou verzi');

nadpis('Přejmenování opraví odkazy');
await st.evaluate(() => { location.hash = '#n=' + encodeURIComponent('projekty/alfa.md'); });
await st.waitForTimeout(300);
await st.evaluate(() => prejmenujPoznamku('projekty/alfa.md', 'archiv/gama.md', {}));
await st.evaluate(() => ulozZmeny({ zprava: 'přejmenování' }));
await st.waitForTimeout(800);
ok(text('poznamky/projekty/alfa.md') === null && /Projekt Alfa/.test(text('poznamky/archiv/gama.md') || ''), 'soubor přesunut');
ok(text('poznamky/index.md').includes('Viz [[gama]]'), 'odkaz v Rozcestníku opraven', text('poznamky/index.md').slice(0, 80));

nadpis('Nová poznámka ze šablony, denní poznámka, zástupná');
await st.evaluate(() => dialogNovaPoznamka());
await st.fill('#nova-nazev', 'Porada SFDI');
await st.selectOption('#nova-sablona', { label: 'Schůzka – Zápis' });
await st.click('#f-nova button[type="submit"]');
await st.waitForTimeout(300);
const nova = await st.evaluate(() => { const k = Array.from(S.soubory.keys()).find(k => /(^|\/)Porada SFDI\.md$/.test(k)); return k ? S.soubory.get(k) : null; });
ok(nova && /# Porada SFDI/.test(nova.text) && /## Účastníci/.test(nova.text) && !/foam_template/.test(nova.text) && /created: /.test(nova.text), 'šablona: proměnné, bez foam_template, s created', nova && nova.text);
await st.keyboard.press('Escape');
await st.evaluate(() => denniPoznamka());
await st.waitForTimeout(300);
const denni = await st.evaluate(() => { const k = Array.from(S.soubory.keys()).find(k => k.startsWith('journal/') && k !== 'journal/2026-12-14.md'); return k ? S.soubory.get(k).text : null; });
ok(denni && /Předchozí: \[\[2026-12-14\]\]/.test(denni), 'denní poznámka ze šablony s odkazem na předchozí', denni);
ok(await st.evaluate(() => indexOdkazu().zastupne.has('neexistujici')), 'zástupná poznámka v panelu');

nadpis('Typy poznámek (karta v Nastavení)');
await st.keyboard.press('Escape').catch(() => {});
await st.evaluate(() => { if (document.getElementById('dialog').open) zavriDialog(); dialogNastaveni('typy'); });
await st.waitForTimeout(200);
ok(await st.evaluate(() => document.getElementById('tab-typy').getAttribute('aria-selected') === 'true' && !document.getElementById('karta-typy').hidden && document.getElementById('karta-pripojeni').hidden), 'otevře se karta Typy poznámek');
ok(await st.evaluate(() => document.activeElement.id === 'tab-typy'), 'fokus na kartě');
await st.keyboard.press('ArrowLeft');
ok(await st.evaluate(() => document.activeElement.id === 'tab-pripojeni' && !document.getElementById('karta-pripojeni').hidden), 'šipka přepíná karty');
await st.keyboard.press('ArrowRight');
await st.click('#typ-novy');
await st.fill('#typ-nazev', 'Úkol');
await st.dispatchEvent('#typ-nazev', 'input');
ok(await st.evaluate(() => document.getElementById('typ-id').value === 'ukol'), 'hodnota type se předvyplní z názvu');
await st.click('#typ-pridat');
await st.fill('#v-nazev-0', 'Stav'); await st.dispatchEvent('#v-nazev-0', 'input');
await st.selectOption('#v-druh-0', 'vyber');
ok(await st.evaluate(() => !document.querySelector('#v-hodnoty-0').closest('[data-jen-vyber]').hidden), 'u výběru se ukáže pole hodnot');
await st.fill('#v-hodnoty-0', 'aktivni\nsplneno'); await st.dispatchEvent('#v-hodnoty-0', 'input');
await st.fill('#v-vychozi-0', 'aktivni'); await st.dispatchEvent('#v-vychozi-0', 'input');
await st.click('#typ-pridat');
await st.fill('#v-nazev-1', 'Termín'); await st.dispatchEvent('#v-nazev-1', 'input');
await st.selectOption('#v-druh-1', 'datum');
ok(await st.evaluate(() => document.getElementById('v-klic-1').value === 'termin'), 'klíč vlastnosti se předvyplní bez diakritiky');
await st.click('#typy-ulozit');
await st.waitForTimeout(200);
const typy = await st.evaluate(() => S.vscode['foamweb.typy']);
ok(Array.isArray(typy) && typy[0].id === 'ukol' && typy[0].vlastnosti.length === 2 && typy[0].vlastnosti[0].hodnoty.join() === 'aktivni,splneno', 'typ uložen do settings.json', typy);
ok(await st.evaluate(() => S.vscode['foam.openDailyNote.directory'] === 'journal' && zmeneneSoubory().includes('.vscode/settings.json')), 'ostatní nastavení zůstalo, soubor čeká na uložení');
await st.evaluate(() => zavriDialog());

nadpis('Vlastnosti poznámky podle typu');
await st.evaluate(() => { location.hash = '#n=' + encodeURIComponent('archiv/gama.md'); });
await st.waitForTimeout(300);
await st.evaluate(() => document.querySelector('#obsah h1').focus());
await st.keyboard.press('v');
await st.waitForTimeout(200);
ok(await st.evaluate(() => document.activeElement.id === 'vl-typ'), 'klávesa V otevře formulář vlastností');
await st.selectOption('#vl-typ', 'ukol');
await st.waitForTimeout(150);
ok(await st.evaluate(() => !!document.querySelector('select[data-klic="stav"]') && document.querySelector('input[data-klic="termin"]').type === 'date'), 'po výběru typu jsou pole podle definice');
ok(await st.evaluate(() => document.querySelector('select[data-klic="stav"]').value === 'aktivni'), 'existující hodnota stav se předvyplnila');
await st.selectOption('select[data-klic="stav"]', 'splneno');
await st.fill('input[data-klic="termin"]', '2027-01-15');
await st.click('#f-vl button[type="submit"]');
await st.waitForTimeout(200);
const gama = await st.evaluate(() => S.soubory.get('archiv/gama.md').text);
ok(/^type: ukol$/m.test(gama) && /^stav: splneno$/m.test(gama) && /^termin: 2027-01-15$/m.test(gama), 'front matter zapsán', gama.slice(0, 200));
ok(/^title: Projekt Alfa$/m.test(gama) && /\*\*Odkaz\*\*/.test(gama) && /^tags: \[projekt, prace\/eg\]$/m.test(gama), 'ostatní řádky a text beze změny');
const tab = await st.evaluate(() => Array.from(document.querySelectorAll('table.vlastnosti tr')).map(r => r.textContent));
ok(tab[0] === 'TypÚkol' && tab.includes('Stavsplneno') && tab.includes('Termín15. 1. 2027'), 'tabulka vlastností s typem a vlastnostmi v pořadí definice', tab);
const odkazVeStromu = await st.evaluate(() => document.querySelector('#panel a[aria-current="page"]').textContent);
ok(odkazVeStromu.startsWith('Úkol: Projekt Alfa'), 've stromu je typ před názvem', odkazVeStromu);
await st.evaluate(() => { const a = document.querySelector('#panel a[data-titulek="Rozcestník"]'); a.focus(); });
await st.keyboard.press('u');
ok(await st.evaluate(() => document.activeElement.dataset.titulek !== 'Projekt Alfa'), 'psaní ve stromu nehledá podle typu (u neskočí na Úkol: Projekt Alfa)', await st.evaluate(() => document.activeElement.textContent));
await st.evaluate(() => document.querySelector('#panel button.slozka[data-klic="s:archiv"]').focus());
await st.keyboard.press('ArrowRight'); await st.keyboard.press('ArrowRight');
await st.keyboard.press('Home');
await st.keyboard.type('projekt', { delay: 50 });
ok(await st.evaluate(() => /projekt/i.test(document.activeElement.dataset.titulek || document.activeElement.textContent)), 'psaní ve stromu najde podle názvu');

nadpis('Nová poznámka s typem');
await st.evaluate(() => dialogNovaPoznamka());
await st.fill('#nova-nazev', 'Koupit papír');
await st.selectOption('#nova-typ', 'ukol');
await st.click('#f-nova button[type="submit"]');
await st.waitForTimeout(200);
const kp = await st.evaluate(() => { const k = Array.from(S.soubory.keys()).find(k => /Koupit papír\.md$/.test(k)); return S.soubory.get(k).text; });
ok(/^type: ukol$/m.test(kp) && /^stav: aktivni$/m.test(kp) && !/^termin:/m.test(kp), 'typ a výchozí hodnoty', kp);
await st.keyboard.press('Escape');
const predCommity = commity.size;
await st.evaluate(async () => await ulozZmeny());
await st.waitForTimeout(400);
ok(commity.size === predCommity + 1 && /foamweb\.typy/.test(text('poznamky/.vscode/settings.json')), 'settings.json s typy uložen v repozitáři s ostatním jedním commitem');

nadpis('Chytrá složka a koncepty po zavření okna');
await st.evaluate(() => { location.hash = '#q=' + encodeURIComponent('.foam/queries/aktivni.yaml'); });
await st.waitForTimeout(300);
ok(await h1(st) === 'Aktivní projekty' && /Projekt Alfa/.test(await st.evaluate(() => document.querySelector('#obsah ul, #obsah table').textContent)), 'chytrá složka vypíše poznámky');
await st.waitForTimeout(300);
const neulozene = await st.evaluate(() => zmeneneSoubory());
await st.evaluate(() => { window.onbeforeunload = null; });
const st2 = await stranka();
await st2.waitForTimeout(500);
ok(await st2.evaluate((n) => n.every(c => zmeneneSoubory().includes(c)), neulozene), 'neuložené změny se po novém otevření obnovily', { neulozene, nove: await st2.evaluate(() => zmeneneSoubory()) });

nadpis('Sbírka poznámek z odkazu (?repo=)');
{
  const st3 = await kontext.newPage();
  st3.on('pageerror', e => chyby.push(e.message));
  await st3.goto(APLIKACE);
  await st3.evaluate(() => { localStorage.setItem('foamweb_nastaveni', JSON.stringify({ poskytovatel: 'github', owner: 'jiny', repo: 'vychozi', autoUlozit: false })); });
  await st3.goto(APLIKACE + '?repo=' + encodeURIComponent('github.com/o/r/tree/main/poznamky') + '#n=' + encodeURIComponent('index.md'));
  await st3.waitForFunction(() => typeof S !== 'undefined' && S.nacteno, null, { timeout: 10000 }).catch(() => {});
  await st3.waitForTimeout(300);
  ok(await st3.evaluate(() => S.zOdkazu && S.nastaveni.owner === 'o' && S.nastaveni.slozka === 'poznamky' && S.poznamky.size > 3), 'odkaz načetl repozitář a složku');
  ok(await st3.evaluate(() => document.querySelector('#obsah h1').textContent === 'Rozcestník' && document.title === 'Rozcestník – r/poznamky – Foam'), 'otevřela se poznámka z adresy, titulek okna rozliší sbírku', await st3.evaluate(() => document.title));
  ok(await st3.evaluate(() => JSON.parse(localStorage.getItem('foamweb_nastaveni')).owner === 'jiny'), 'uložené výchozí nastavení zůstalo');
  await st3.evaluate(() => dialogNastaveni());
  await st3.waitForTimeout(150);
  const odkaz = await st3.evaluate(() => ({ text: document.getElementById('n-odkaz').textContent, href: document.getElementById('n-odkaz').href, tl: !!document.getElementById('n-kopirovat') }));
  ok(odkaz.text === 'https://github.com/o/r/tree/main/poznamky' && /\?repo=https%3A%2F%2Fgithub\.com%2Fo%2Fr%2Ftree%2Fmain%2Fpoznamky$/.test(odkaz.href) && odkaz.tl, 'nastavení ukazuje odkaz na sbírku a tlačítko Kopírovat odkaz', odkaz);
  const rozklad = await st3.evaluate(() => [rozlozAdresuRepa('https://git.firma.cz/tym/pod/docs/-/tree/dev/wiki'), rozlozAdresuRepa('https://github.com/o/r'), rozlozAdresuRepa('nesmysl')]);
  ok(rozklad[0].poskytovatel === 'gitlab' && rozklad[0].owner === 'tym/pod' && rozklad[0].repo === 'docs' && rozklad[0].vetev === 'dev' && rozklad[0].slozka === 'wiki' && rozklad[1].vetev === '' && rozklad[2] === null, 'rozklad adres GitHubu i GitLabu', rozklad);
  ok(await st3.evaluate(() => rozlozAdresuRepa(adresaRepa({ poskytovatel: 'gitlab', server: 'git.firma.cz', owner: 'tym/pod', repo: 'docs', vetev: '', slozka: 'wiki' })).slozka === 'wiki'), 'odkaz bez větve se složkou jde přečíst zpět');
}

console.log('\n' + '='.repeat(50));
if (chyby.length) { console.log('CHYBY STRÁNKY:'); chyby.forEach(c => console.log('  ! ' + c)); }
console.log('Foam: ' + proslo + '/' + (proslo + selhalo) + ' prošlo' + (selhalo ? ', ' + selhalo + ' SELHALO' : ''));
await prohlizec.close();
process.exit(selhalo || chyby.length ? 1 : 0);
