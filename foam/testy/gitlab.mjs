// Foam nad GitLabem (simulované GitLab API v4) a tokeny sdílené s PIM.
//   node foam/testy/gitlab.mjs
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const ZDE = path.dirname(fileURLToPath(import.meta.url));
const APLIKACE = 'file://' + path.resolve(ZDE, '..', 'index.html');
let proslo = 0, selhalo = 0; const chyby = [];
function ok(p, popis, detail) {
  if (p) { proslo++; console.log('  ✓ ' + popis); }
  else { selhalo++; console.log('  ✗ SELHALO: ' + popis); if (detail !== undefined) console.log('      ' + JSON.stringify(detail).slice(0, 400)); }
}
const nadpis = t => console.log('\n— ' + t);

// ---------- simulovaný GitLab: projekt tym/docs na gitlab.test ----------
const TOKEN = 'glpat-test';
const soubory = new Map(); // cesta → { text, blob, commit }
const commity = [];        // { id, zprava, cesty, datum, snimek: Map(cesta → text) }
let cislo = 0;
const blobId = t => crypto.createHash('sha1').update('blob ' + Buffer.byteLength(t) + '\0' + t).digest('hex');
function zapis(zmeny, zprava) {
  const id = 'c' + (++cislo).toString(16).padStart(7, '0');
  for (const [c, t] of Object.entries(zmeny)) {
    if (t === null) soubory.delete(c); else soubory.set(c, { text: t, blob: blobId(t), commit: id });
  }
  commity.unshift({ id, zprava, cesty: Object.keys(zmeny), datum: new Date().toISOString(), snimek: new Map(Array.from(soubory.entries()).map(([c, f]) => [c, f.text])) });
  return id;
}
zapis({
  'wiki/index.md': '# Úvod\n\nOdkaz na [[druha]].\n',
  'wiki/sekce/druha.md': '---\nstav: rozpracovano\n---\n# Druhá\n\nKANAR-2\n',
  'wiki/.foam/queries/vse.yaml': 'name: Vše\nfilter: "*"\n',
  'jinde.md': '# Mimo\n'
}, 'init');
for (let i = 0; i < 120; i++) soubory.set('wiki/hodne/p' + i + '.md', { text: '# P' + i + '\n', blob: blobId('# P' + i + '\n'), commit: commity[0].id });

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS', 'Access-Control-Expose-Headers': 'X-Next-Page' };
const json = (route, status, body, hl = {}) => route.fulfill({ status, headers: { ...CORS, 'Content-Type': 'application/json', ...hl }, body: JSON.stringify(body) });
const volani = [];
async function obsluha(route) {
  const req = route.request();
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
  const url = new URL(req.url());
  volani.push(req.method() + ' ' + url.pathname);
  if ((req.headers()['private-token'] || '') !== TOKEN) return json(route, 401, { message: '401 Unauthorized' });
  const m = url.pathname.match(/^\/api\/v4\/projects\/([^/]+)(\/.*)?$/);
  if (!m || decodeURIComponent(m[1]) !== 'tym/docs') return json(route, 404, { message: '404 Project Not Found' });
  const zb = m[2] || '';
  let x;
  if (!zb) return json(route, 200, { id: 7, default_branch: 'main' });
  if (zb === '/repository/branches/main') return json(route, 200, { name: 'main', commit: { id: commity[0].id } });
  if (zb === '/repository/tree') {
    const pref = (url.searchParams.get('path') || '') + '/';
    const vse = Array.from(soubory.keys()).filter(c => c.startsWith(pref)).sort().map(c => ({ id: soubory.get(c).blob, name: c.split('/').pop(), type: 'blob', path: c, mode: '100644' }));
    const strana = Number(url.searchParams.get('page') || 1), na = Number(url.searchParams.get('per_page') || 20);
    const kus = vse.slice((strana - 1) * na, strana * na);
    return json(route, 200, kus, { 'X-Next-Page': strana * na < vse.length ? String(strana + 1) : '' });
  }
  if ((x = zb.match(/^\/repository\/blobs\/(\w+)\/raw$/))) {
    const f = Array.from(soubory.values()).find(f => f.blob === x[1]) || commity.flatMap(c => Array.from(c.snimek.values())).map(t => ({ text: t, blob: blobId(t) })).find(f => f.blob === x[1]);
    return f ? route.fulfill({ status: 200, headers: CORS, body: Buffer.from(f.text, 'utf8') }) : json(route, 404, {});
  }
  if ((x = zb.match(/^\/repository\/files\/([^/]+)(\/raw)?$/))) {
    const c = decodeURIComponent(x[1]), ref = url.searchParams.get('ref');
    if (x[2]) { const k = commity.find(k => k.id === ref); const t = k ? k.snimek.get(c) : soubory.get(c)?.text; return t != null ? route.fulfill({ status: 200, headers: CORS, body: Buffer.from(t, 'utf8') }) : json(route, 404, {}); }
    const f = soubory.get(c);
    return f ? json(route, 200, { file_path: c, blob_id: f.blob, last_commit_id: f.commit, content: Buffer.from(f.text).toString('base64') }) : json(route, 404, { message: '404 File Not Found' });
  }
  if (zb === '/repository/commits' && req.method() === 'POST') {
    const b = JSON.parse(req.postData());
    for (const a of b.actions) {
      const f = soubory.get(a.file_path);
      if (a.action === 'create' && f) return json(route, 400, { message: 'A file with this name already exists' });
      if (a.action !== 'create' && !f) return json(route, 400, { message: "A file with this name doesn't exist" });
      if (a.last_commit_id && f && a.last_commit_id !== f.commit) return json(route, 400, { message: 'You are attempting to update a file that has changed since you started editing it.' });
    }
    const zm = {};
    b.actions.forEach(a => { zm[a.file_path] = a.action === 'delete' ? null : Buffer.from(a.content, 'base64').toString('utf8'); });
    const id = zapis(zm, b.commit_message);
    return json(route, 201, { id });
  }
  if (zb === '/repository/commits' && req.method() === 'GET') {
    const c = url.searchParams.get('path');
    return json(route, 200, commity.filter(k => k.cesty.includes(c)).map(k => ({ id: k.id, title: k.zprava, message: k.zprava, author_name: 'T', authored_date: k.datum })));
  }
  return json(route, 404, { message: 'nic ' + zb });
}

const prohlizec = await chromium.launch();
const kontext = await prohlizec.newContext({ viewport: { width: 1280, height: 1000 } });
await kontext.route(/^https:\/\/gitlab\.test\//, obsluha);
await kontext.route(/^https:\/\/api\.github\.com\//, r => r.fulfill({ status: 500, headers: CORS, body: '{}' }));
async function stranka(priprava) {
  const st = await kontext.newPage();
  st.on('pageerror', e => chyby.push(e.message));
  st.on('dialog', d => d.accept());
  await st.goto(APLIKACE);
  await st.evaluate(priprava);
  await st.reload();
  await st.waitForTimeout(1500);
  return st;
}
const soubor = c => soubory.get(c)?.text ?? null;

nadpis('Tokeny sdílené s PIM');
let st = await stranka(() => {
  localStorage.clear();
  // tak, jak je uložil PIM
  localStorage.setItem('pim_gl_tokens', JSON.stringify({ 'gitlab.test': 'glpat-test', 'git.firma.cz': 'jiny' }));
  localStorage.setItem('foamweb_token', 'stary-gh');
});
ok(await st.evaluate(() => localStorage.getItem('pim_gh_token') === 'stary-gh' && !localStorage.getItem('foamweb_token')), 'dřívější token Foamu převeden do pim_gh_token');
await st.click('#btn-nastaveni');
await st.waitForTimeout(200);
const seznam = await st.evaluate(() => document.getElementById('n-gl-seznam').textContent);
ok(/gitlab\.test/.test(seznam) && /git\.firma\.cz/.test(seznam), 'nastavení ukazuje GitLab servery z PIM', seznam);
await st.fill('#n-adresa', 'https://gitlab.test/tym/docs/-/tree/main/wiki');
await st.click('#n-vyplnit');
const vypl = await st.evaluate(() => ['n-poskytovatel', 'n-server', 'n-owner', 'n-repo', 'n-vetev', 'n-slozka'].map(i => document.getElementById(i).value));
ok(vypl.join('|') === 'gitlab|gitlab.test|tym|docs|main|wiki', 'adresa GitLabu se rozloží', vypl);
await st.fill('#n-gl-host', 'https://novy.server.cz/');
await st.fill('#n-gl-token', 'tok-novy');
await st.click('#n-gl-ulozit');
ok(await st.evaluate(() => JSON.parse(localStorage.getItem('pim_gl_tokens'))['novy.server.cz'] === 'tok-novy'), 'nový token jde do pim_gl_tokens pod čistým jménem serveru');
await st.click('#f-nastaveni button[type="submit"]');
await st.waitForFunction(() => typeof S !== 'undefined' && S.nacteno, null, { timeout: 10000 }).catch(() => {});
await st.waitForTimeout(300);

nadpis('Načtení z GitLabu');
ok(await st.evaluate(() => S.nastaveni.poskytovatel === 'gitlab' && S.poznamky.size === 122), 'načteno 122 poznámek ze složky wiki (i přes stránkování)', await st.evaluate(() => S.poznamky.size));
ok(await st.evaluate(() => document.querySelector('#obsah h1').textContent === 'docs / wiki'), 'H1 = projekt a složka');
await st.evaluate(() => { location.hash = '#n=' + encodeURIComponent('sekce/druha.md'); });
await st.waitForTimeout(300);
ok(await st.evaluate(() => document.querySelector('#obsah h1').textContent === 'Druhá' && /Zpětné odkazy \(1\)/.test(document.querySelector('.propojeni').textContent)), 'poznámka a zpětné odkazy');

nadpis('Uložení jedním commitem');
const pred = commity.length;
await st.evaluate(() => { zmenText('sekce/druha.md', S.soubory.get('sekce/druha.md').text + '\nPRVNÍ\n'); zmenText('sekce/druha.md', S.soubory.get('sekce/druha.md').text + 'DRUHÁ\n'); zmenText('index.md', '# Úvod\n\nZměněno.\n'); });
await st.evaluate(() => vytvorPoznamku('nova.md', '# Nová\n'));
ok(await st.evaluate(async () => await ulozZmeny()), 'uloženo');
ok(commity.length === pred + 1, 'jeden commit pro tři soubory', commity.length - pred);
ok(/PRVNÍ\nDRUHÁ/.test(soubor('wiki/sekce/druha.md')) && soubor('wiki/nova.md') === '# Nová\n' && /Změněno/.test(soubor('wiki/index.md')), 'v repozitáři jsou poslední verze');
ok(await st.evaluate(() => !zmeneneSoubory().length && S.soubory.get('nova.md').sha && S.soubory.get('nova.md').sha.length === 40), 'nic neuloženého nezbylo, nový soubor zná své blob_id');

nadpis('Spor a historie');
zapis({ 'wiki/index.md': '# Úvod\n\nCIZÍ\n' }, 'cizí změna');
await st.evaluate(() => zmenText('index.md', '# Úvod\n\nMOJE\n'));
await st.evaluate(async () => await ulozZmeny());
ok(soubor('wiki/index.md') === '# Úvod\n\nCIZÍ\n' && await st.evaluate(() => S.spory.has('index.md')), 'cizí změna se nepřepsala, spor ohlášen');
await st.evaluate(async () => await vyresSpor('index.md', 'prepsat'));
await st.waitForTimeout(300);
ok(soubor('wiki/index.md') === '# Úvod\n\nMOJE\n', 'přepsání po potvrzení zapsalo mou verzi');
const hist = await st.evaluate(async () => (await historieSouboru('index.md')).map(c => c.commit.message));
ok(hist.length >= 3 && hist.includes('cizí změna'), 'historie souboru z GitLabu', hist);
const stara = await st.evaluate(async (id) => await verzeSouboru('index.md', id), commity[commity.length - 1].id);
ok(stara === '# Úvod\n\nOdkaz na [[druha]].\n', 'starší verze souboru', stara);

nadpis('Přejmenování na GitLabu');
await st.evaluate(() => prejmenujPoznamku('sekce/druha.md', 'archiv/treti.md', {}));
await st.evaluate(async () => await ulozZmeny({ zprava: 'přejmenování' }));
ok(soubor('wiki/sekce/druha.md') === null && /KANAR-2/.test(soubor('wiki/archiv/treti.md') || ''), 'soubor přesunut (delete + create v jednom commitu)');
ok(commity[0].cesty.length >= 2 && commity[0].zprava === 'přejmenování', 'jeden commit', commity[0].cesty);

console.log('\n' + '='.repeat(50));
if (chyby.length) { console.log('CHYBY STRÁNKY:'); chyby.forEach(c => console.log('  ! ' + c)); }
console.log('Foam GitLab: ' + proslo + '/' + (proslo + selhalo) + ' prošlo' + (selhalo ? ', ' + selhalo + ' SELHALO' : ''));
await prohlizec.close();
process.exit(selhalo || chyby.length ? 1 : 0);
