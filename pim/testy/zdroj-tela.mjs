// Tělo entity v souboru: atributy sourcemd (čtení i zápis) a sourceread (jen čtení).
//
// GitHub, GitLab i obecný web se simulují na úrovni sítě (Playwright `route`).
// Báze leží na (simulovaném) GitHubu, aplikace volá skutečné adresy API.
//
// Hlídá (pravidlo kanárků — text se nesmí nikde tiše ztratit):
//  - sourcemd: první uložení soubor založí a z JSONu tělo zmizí, ostatní těla zůstanou,
//  - po načtení báze (nové okno) je tělo zpátky ze souboru,
//  - úprava těla jde commitem do souboru, JSON zůstává bez těla,
//  - změna souboru jinde se převezme, když tu nic neuloženého není,
//  - souběh (soubor změněn jinde + tady): spor, tělo zůstane v JSONu,
//  - připojení k existujícímu souboru: prázdné tělo převezme soubor, jiné tělo = spor,
//  - smazání atributu vrátí tělo do JSONu,
//  - sloučení s cizím commitem báze tělo nesmaže,
//  - sourceread z GitLabu i obecné URL: tělo načtené, jen ke čtení, do JSONu nejde,
//  - nedostupný soubor: tělo zůstane v JSONu a detail to řekne.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { novySoucet, ok, nadpis, CESTA_APLIKACE, uzavri } from './lib.mjs';

const s = novySoucet('Tělo ze souboru');
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
};
const json = (route, status, body) => route.fulfill({ status, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const b64 = t => Buffer.from(t, 'utf8').toString('base64');
const zB64 = t => Buffer.from(t, 'base64').toString('utf8');

// ---------- simulovaný GitHub ----------
const gh = {};           // 'owner/repo' → { soubory: { cesta: { text, sha } }, commity: [] }
let cislo = 0;
const ghRepo = k => (gh[k] = gh[k] || { soubory: {}, commity: [] });
function ghZapis(repo, cesta, text) {
  const sha = 'g' + (++cislo).toString(16).padStart(6, '0');
  ghRepo(repo).soubory[cesta] = { text, sha };
  ghRepo(repo).commity.unshift({ sha: 'c' + sha, cesta });
  return sha;
}
const ghText = (repo, cesta) => gh[repo]?.soubory[cesta]?.text ?? null;
const ghVolani = [];

async function obsluhaGithub(route) {
  const req = route.request();
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
  const url = new URL(req.url());
  ghVolani.push(req.method() + ' ' + decodeURIComponent(url.pathname));
  if ((req.headers()['authorization'] || '') !== 'Bearer gh-tok') return json(route, 401, { message: 'Bad credentials' });
  let m = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)\/contents\/(.+)$/);
  if (m) {
    const repo = m[1] + '/' + m[2], cesta = m[3].split('/').map(decodeURIComponent).join('/');
    const f = ghRepo(repo).soubory[cesta];
    if (req.method() === 'GET') {
      if (!f) return json(route, 404, { message: 'Not Found' });
      return json(route, 200, { type: 'file', path: cesta, sha: f.sha, size: Buffer.byteLength(f.text), encoding: 'base64', content: b64(f.text) });
    }
    if (req.method() === 'PUT') {
      const b = JSON.parse(req.postData() || '{}');
      if (f && !b.sha) return json(route, 422, { message: 'sha wasn\'t supplied' });
      if (f && b.sha !== f.sha) return json(route, 409, { message: 'is at ' + f.sha + ' but expected ' + b.sha });
      if (!f && b.sha) return json(route, 404, { message: 'Not Found' });
      const sha = ghZapis(repo, cesta, zB64(b.content));
      return json(route, f ? 200 : 201, { content: { sha, path: cesta }, commit: { sha: 'c' + sha } });
    }
  }
  m = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)\/commits$/);
  if (m) {
    const r = ghRepo(m[1] + '/' + m[2]);
    const p = url.searchParams.get('path');
    return json(route, 200, r.commity.filter(c => !p || c.cesta === p).slice(0, 1).map(c => ({ sha: c.sha })));
  }
  return json(route, 404, { message: 'Not Found' });
}

// ---------- simulovaný GitLab (jen čtení souborů) ----------
const glSoubory = { 'tym/docs|navod.md': { text: '# Návod z GitLabu\n\nGLKANAR', commit: 'gl1' } };
async function obsluhaGitlab(route) {
  const req = route.request();
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
  const url = new URL(req.url());
  if ((req.headers()['private-token'] || '') !== 'tok-gl') return json(route, 401, { message: '401 Unauthorized' });
  const m = url.pathname.match(/^\/api\/v4\/projects\/([^/]+)(\/.*)?$/);
  if (!m) return json(route, 404, { message: '404' });
  const proj = decodeURIComponent(m[1]);
  if (!m[2]) return json(route, 200, { id: 1, default_branch: 'main' });
  const mf = m[2].match(/^\/repository\/files\/([^/]+)$/);
  if (mf) {
    const f = glSoubory[proj + '|' + decodeURIComponent(mf[1])];
    if (!f) return json(route, 404, { message: '404 File Not Found' });
    return json(route, 200, { size: Buffer.byteLength(f.text), content: b64(f.text), last_commit_id: f.commit, blob_id: 'b' });
  }
  return json(route, 404, { message: '404' });
}

// ---------- obecný web ----------
let webText = '# Veřejný dokument\n\nWEBKANAR';
async function obsluhaWebu(route) {
  const url = new URL(route.request().url());
  if (url.pathname === '/doc.md') return route.fulfill({ status: 200, headers: { ...CORS, 'Content-Type': 'text/markdown; charset=utf-8' }, body: webText });
  return route.fulfill({ status: 404, headers: CORS, body: 'nic' });
}

const prohlizec = await chromium.launch();
const kontext = await prohlizec.newContext({ viewport: { width: 1280, height: 1000 } });
await kontext.route(/^https:\/\/api\.github\.com\//, obsluhaGithub);
await kontext.route(/^https:\/\/gitlab\.test\//, obsluhaGitlab);
await kontext.route(/^https:\/\/web\.test\//, obsluhaWebu);

async function novaStranka() {
  const st = await kontext.newPage();
  st.on('pageerror', e => s.chyby.push('pageerror: ' + e.message));
  st.on('dialog', d => d.accept());
  await st.goto(CESTA_APLIKACE);
  await st.waitForTimeout(1200);
  await st.evaluate(() => {
    state.settings.github = { provider: 'github', host: '', owner: 'o', repo: 'r', path: 'pim.json', branch: 'main', autoLoadOnStart: false };
    GH._ghSetToken('gh-tok');
    glSetToken('gitlab.test', 'tok-gl');
    saveSettingsLocal();
  });
  return st;
}
const jsonBaze = () => JSON.parse(ghText('o/r', 'pim.json') || 'null');
const teloVJsonu = id => ((jsonBaze()?.entities || []).find(e => e.id === id) || {}).body;

let st = await novaStranka();

nadpis('Rozklad adres');
const rozklad = await st.evaluate(() => ({
  kratka: parseZdrojAdresu('egdilna/nastroje/pim/README.md'),
  blob: parseZdrojAdresu('https://github.com/egdilna/nastroje/blob/dev/docs/%C4%8Dl%C3%A1nek.md'),
  raw: parseZdrojAdresu('https://raw.githubusercontent.com/o/r/refs/heads/main/a/b.md'),
  gl: parseZdrojAdresu('https://gitlab.test/tym/docs/-/blob/main/navod.md'),
  url: parseZdrojAdresu('https://web.test/doc.md'),
  spatne: parseZdrojAdresu('jen-slovo')
}));
ok(s, rozklad.kratka.druh === 'github' && rozklad.kratka.owner === 'egdilna' && rozklad.kratka.path === 'pim/README.md' && !rozklad.kratka.vetev, 'zkratka owner/repo/cesta = GitHub, výchozí větev', rozklad.kratka);
ok(s, rozklad.blob.vetev === 'dev' && rozklad.blob.path === 'docs/článek.md', 'adresa z github.com: větev i diakritika', rozklad.blob);
ok(s, rozklad.raw.druh === 'github' && rozklad.raw.vetev === 'main' && rozklad.raw.path === 'a/b.md', 'raw.githubusercontent.com', rozklad.raw);
ok(s, rozklad.gl.druh === 'gitlab' && rozklad.gl.host === 'gitlab.test' && rozklad.gl.projekt === 'tym/docs', 'GitLab podle /-/', rozklad.gl);
ok(s, rozklad.url.druh === 'url' && rozklad.spatne === null, 'jiná adresa = obecná URL, nesmysl se odmítne', { u: rozklad.url, x: rozklad.spatne });

nadpis('sourcemd: první uložení založí soubor');
await st.evaluate(() => {
  db.entities = [
    newEntity({ id: 'a', title: 'Poznámka A', aspects: ['Note'], body: '# A\n\nKANAR-A text', attributes: { sourcemd: 'o/docs/poznamky/a.md' } }),
    newEntity({ id: 'b', title: 'Běžná B', aspects: ['Note'], body: 'KANAR-B zůstává v JSONu' })
  ];
  ghDataNactena(true);
  render();
});
let r = await st.evaluate(async () => await GH.upload());
ok(s, r !== false, 'nahrání proběhlo');
ok(s, ghText('o/docs', 'poznamky/a.md') === '# A\n\nKANAR-A text', 'soubor vznikl s tělem entity', ghText('o/docs', 'poznamky/a.md'));
ok(s, teloVJsonu('a') === '', 'v JSONu báze je tělo A prázdné', teloVJsonu('a'));
ok(s, teloVJsonu('b') === 'KANAR-B zůstává v JSONu', 'tělo běžné entity B je v JSONu beze změny');
ok(s, await st.evaluate(() => findEntity('a').body) === '# A\n\nKANAR-A text', 'v paměti zůstává tělo A plné');

nadpis('Načtení báze v novém okně');
await st.close();
st = await novaStranka();
await st.evaluate(async () => { await GH.downloadAndLoad(true); await zdrojNactiVse(); });
ok(s, await st.evaluate(() => findEntity('a').body) === '# A\n\nKANAR-A text', 'tělo A je zpátky ze souboru');
await st.evaluate(() => setView('detail', { detailId: 'a', detailMode: 'read' }));
await st.waitForTimeout(400);
const detail = await st.evaluate(() => ({ info: (document.querySelector('.zdroj-tela') || {}).textContent || '', telo: (document.getElementById('body-rendered') || {}).textContent || '' }));
ok(s, /ukládá do souboru/.test(detail.info) && /o\/docs\/poznamky\/a\.md/.test(detail.info), 'detail říká, kam se text ukládá', detail.info);
ok(s, /KANAR-A/.test(detail.telo), 'detail ukazuje text ze souboru');

nadpis('Úprava těla jde do souboru');
await st.evaluate(() => { const e = findEntity('a'); e.body += '\n\nDOPSÁNO'; e.updated_at = nowIso(); save(); });
r = await st.evaluate(async () => await GH.upload());
ok(s, ghText('o/docs', 'poznamky/a.md') === '# A\n\nKANAR-A text\n\nDOPSÁNO', 'soubor má novou verzi', ghText('o/docs', 'poznamky/a.md'));
ok(s, teloVJsonu('a') === '' && teloVJsonu('b') === 'KANAR-B zůstává v JSONu', 'JSON: A bez těla, B beze změny');

nadpis('Změna souboru jinde se převezme');
ghZapis('o/docs', 'poznamky/a.md', 'ZMĚNĚNO VE VS CODE');
await st.evaluate(async () => { await zdrojNactiEntitu(findEntity('a'), { obnovit: true }); });
ok(s, await st.evaluate(() => findEntity('a').body) === 'ZMĚNĚNO VE VS CODE', 'cizí změna souboru je v těle');
const pocetCommitu = gh['o/docs'].commity.length;
await st.evaluate(async () => { save(); await GH.upload(); });
ok(s, gh['o/docs'].commity.length === pocetCommitu, 'převzatý text se do souboru znovu nezapisuje');

nadpis('Souběh: soubor změněn jinde i tady');
ghZapis('o/docs', 'poznamky/a.md', 'CIZÍ VERZE');
await st.evaluate(() => { const e = findEntity('a'); e.body = 'MOJE VERZE'; save(); });
await st.evaluate(async () => await GH.upload());
const spor = await st.evaluate(() => ({ stav: _zdrojTel.get('a').stav, telo: findEntity('a').body }));
ok(s, spor.stav === 'spor', 'stav je spor', spor);
ok(s, ghText('o/docs', 'poznamky/a.md') === 'CIZÍ VERZE', 'cizí verze souboru se nepřepsala');
ok(s, teloVJsonu('a') === 'MOJE VERZE', 'moje verze je bezpečně v JSONu', teloVJsonu('a'));
await st.evaluate(() => setView('detail', { detailId: 'a', detailMode: 'read' }));
await st.waitForTimeout(400);
ok(s, await st.$('#zdroj-prevzit') !== null && await st.$('#zdroj-prepsat') !== null, 'detail nabízí převzít soubor / přepsat soubor');
await st.click('#zdroj-prepsat');
await st.waitForTimeout(200);
await st.evaluate(() => { const b = document.getElementById('confirm-yes'); if (b) b.click(); });
await st.waitForTimeout(800);
ok(s, ghText('o/docs', 'poznamky/a.md') === 'MOJE VERZE', 'Přepsat soubor zapsal moji verzi', ghText('o/docs', 'poznamky/a.md'));
await st.evaluate(async () => await GH.upload());
ok(s, teloVJsonu('a') === '', 'po vyřešení sporu je tělo zase jen v souboru');

nadpis('Připojení k existujícímu souboru');
ghZapis('o/docs', 'readme.md', '# README\n\nEXISTUJE');
ghZapis('o/docs', 'jiny.md', 'JINÝ OBSAH SOUBORU');
await st.evaluate(() => {
  db.entities.push(newEntity({ id: 'c', title: 'Prázdná C', aspects: ['Note'], body: '', attributes: { sourcemd: 'https://github.com/o/docs/blob/main/readme.md' } }));
  db.entities.push(newEntity({ id: 'd', title: 'Plná D', aspects: ['Note'], body: 'KANAR-D vlastní text', attributes: { sourcemd: 'o/docs/jiny.md' } }));
  save();
});
await st.evaluate(async () => await GH.upload());
const pripojeni = await st.evaluate(() => ({ c: findEntity('c').body, d: findEntity('d').body, stavD: _zdrojTel.get('d').stav }));
ok(s, pripojeni.c === '# README\n\nEXISTUJE', 'prázdná entita převzala existující soubor', pripojeni.c);
ok(s, pripojeni.d === 'KANAR-D vlastní text' && pripojeni.stavD === 'spor', 'entita s jiným textem je ve sporu a text si nechala', pripojeni);
ok(s, ghText('o/docs', 'jiny.md') === 'JINÝ OBSAH SOUBORU', 'existující soubor se při připojení nepřepsal');
ok(s, teloVJsonu('d') === 'KANAR-D vlastní text' && teloVJsonu('c') === '', 'JSON: D s textem, C bez textu');

nadpis('Smazání atributu vrátí text do JSONu');
await st.evaluate(() => { const e = findEntity('c'); delete e.attributes.sourcemd; save(); });
await st.evaluate(async () => await GH.upload());
ok(s, teloVJsonu('c') === '# README\n\nEXISTUJE', 'text je zpátky v JSONu', teloVJsonu('c'));
ok(s, ghText('o/docs', 'readme.md') === '# README\n\nEXISTUJE', 'soubor v repozitáři zůstal');

nadpis('Sloučení s cizím commitem báze');
{
  const baze = jsonBaze();
  baze.entities.push({ ...baze.entities.find(e => e.id === 'b'), id: 'x', numericId: 99, title: 'Cizí nová', body: 'cizí' });
  ghZapis('o/r', 'pim.json', JSON.stringify(baze, null, 2));
}
await st.evaluate(async () => await slucSVzdalenym({ tiche: true, vzdyslucuj: true }));
const posloučení = await st.evaluate(() => ({ a: findEntity('a').body, x: !!findEntity('x') }));
ok(s, posloučení.x && posloučení.a === 'MOJE VERZE', 'cizí entita přibyla a tělo A ze souboru zůstalo', posloučení);

nadpis('sourceread: GitLab a obecná URL, jen ke čtení');
await st.evaluate(() => {
  db.entities.push(newEntity({ id: 'g', title: 'Z GitLabu', aspects: ['Note'], body: '', attributes: { sourceread: 'https://gitlab.test/tym/docs/-/blob/main/navod.md' } }));
  db.entities.push(newEntity({ id: 'w', title: 'Z webu', aspects: ['Note'], body: '', attributes: { sourceread: 'https://web.test/doc.md' } }));
  db.entities.push(newEntity({ id: 'n', title: 'Nedostupná', aspects: ['Note'], body: 'KANAR-N záloha', attributes: { sourceread: 'https://web.test/neni.md' } }));
});
await st.evaluate(async () => await zdrojNactiVse());
const cteni = await st.evaluate(() => ({ g: findEntity('g').body, w: findEntity('w').body, n: findEntity('n').body, stavN: _zdrojTel.get('n').stav }));
ok(s, /GLKANAR/.test(cteni.g), 'GitLab (s tokenem serveru) načten', cteni.g);
ok(s, /WEBKANAR/.test(cteni.w), 'veřejná URL načtena', cteni.w);
ok(s, cteni.n === 'KANAR-N záloha' && cteni.stavN === 'chyba', 'nedostupný soubor: tělo zůstává, stav chyba', cteni);
await st.evaluate(async () => { save(); await GH.upload(); });
ok(s, teloVJsonu('g') === '' && teloVJsonu('w') === '', 'načtené texty jen ke čtení nejdou do JSONu');
ok(s, teloVJsonu('n') === 'KANAR-N záloha', 'text nedostupného souboru zůstal v JSONu');
const zapis = await st.evaluate(() => ({ r: mdZapisZdroj(findEntity('w'), 'body', 'PŘEPIS'), telo: findEntity('w').body }));
ok(s, zapis.r === false && /WEBKANAR/.test(zapis.telo), 'zápis do těla jen ke čtení se odmítne', zapis);
await st.evaluate(() => setView('detail', { detailId: 'w', detailMode: 'edit' }));
await st.waitForTimeout(400);
ok(s, await st.evaluate(() => document.getElementById('d-body').readOnly), 'v editaci je pole textu jen ke čtení');
await st.evaluate(() => setView('detail', { detailId: 'n', detailMode: 'read' }));
await st.waitForTimeout(400);
ok(s, /Problém/.test(await st.evaluate(() => (document.querySelector('.zdroj-tela') || {}).textContent || '')) && await st.$('#zdroj-znovu') !== null,
  'detail nedostupného souboru hlásí problém a nabízí načíst znovu');

await prohlizec.close();
process.exit(uzavri(s));
