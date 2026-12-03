// SOUBĚŽNÁ EDITACE: JÁ PÍŠU, DRUHÝ UKLÁDÁ.
//
// Nahlášená chyba: mám otevřenou entitu v editoru, kolega edituje jinou a ukládá.
// Vložím wiki odkaz nebo include — nové entity v datech jsou, ale tělo entity,
// ze které jsem je vkládal, se neuloží.
//
// Příčina: sloučení skládalo nové objekty entit, editor si ale držel odkaz na
// objekt z doby vykreslení a psal do něj dál. Ten už v `db` nebyl; nejbližší
// překreslení (vložení odkazu, nová entita) postavilo editor znovu z `db`
// a všechno napsané po sloučení zmizelo.
//
// Sada jede přes skutečný editor (psaní do textarey, tlačítko Hotovo) a podvrženou
// `GH._api`, takže kontroluje to, co skončí na serveru.
import { novySoucet, ok, nadpis, otevriAplikaci, otevriDetail, uzavri } from './lib.mjs';

const s = novySoucet('Souběžná editace s cizím ukládáním');
const { prohlizec, stranka } = await otevriAplikaci(s);

// Podvržený GitHub: server se stavem souboru a funkce „kolega uložil".
await stranka.evaluate(() => {
  window.__E = (o) => Object.assign({
    id: o.id, title: o.title || o.id, aspects: ['Note'], attributes: {}, tags: [],
    body: '', links: [], attachments: [], comments: [], annotations: [],
    created_at: '2026-01-01T00:00:00.000Z', updated_at: '2026-01-01T00:00:00.000Z'
  }, o);
  window.__D = (ents) => ({
    schemaVersion: 2, title: 'T', description: '', entities: ents,
    tags: [], savedViews: [], customTemplates: [], customAspects: [], ghMeta: {}
  });
  window.__server = { sha: 'sha-0', commit: 'c-0', obsah: null, n: 0 };
  window.__serverZapis = (obsah) => {
    const sv = window.__server;
    sv.obsah = JSON.parse(JSON.stringify(obsah));
    sv.n++; sv.sha = 'sha-' + sv.n; sv.commit = 'c-' + sv.n;
  };
  // Kolega: vezme stav serveru, upraví ho a uloží.
  window.__kolega = (uprava) => {
    const d = JSON.parse(JSON.stringify(window.__server.obsah));
    uprava(d);
    window.__serverZapis(d);
  };
  window.__nastavGh = async (ents) => {
    window.__serverZapis(__D(ents));
    state.settings.github = { owner: 'o', repo: 'r', path: 'pim.json', branch: 'main' };
    GH.setToken('token');
    GH._api = async (method, path, body) => {
      const sv = window.__server;
      if (method === 'GET' && path.includes('/commits')) return [{ sha: sv.commit }];
      if (method === 'GET' && path.includes('/contents/'))
        return { sha: sv.sha, size: 100, content: GH._utf8ToB64(JSON.stringify(sv.obsah)) };
      if (method === 'PUT' && path.includes('/contents/')) {
        if ((body.sha || null) !== sv.sha) { const e = new Error('Conflict'); e.status = 409; throw e; }
        window.__serverZapis(JSON.parse(new TextDecoder().decode(
          Uint8Array.from(atob(body.content), c => c.charCodeAt(0)))));
        return { content: { sha: sv.sha }, commit: { sha: sv.commit } };
      }
      throw new Error('neočekávané volání ' + method + ' ' + path);
    };
    await GH.downloadAndLoad(true);
    _ghZnamyCommit = window.__server.commit;
  };
  window.__naServeru = (id) => (window.__server.obsah.entities.find(e => e.id === id) || null);
});

// Napíše text na konec těla tak, jak by psal člověk (událost input).
async function pis(text) {
  await stranka.focus('#d-body');
  await stranka.evaluate(() => {
    const ta = document.getElementById('d-body');
    ta.setSelectionRange(ta.value.length, ta.value.length);
  });
  await stranka.keyboard.type(text);
  await stranka.waitForTimeout(350);
}
async function hotovo() {
  await stranka.click('#btn-done');
  await stranka.waitForTimeout(300);
  // Případná nabídka wiki odkazů na rozpoznaná jména — přeskočit.
  for (let i = 0; i < 5; i++) {
    const bylo = await stranka.evaluate(() => {
      const d = document.getElementById('detect-dialog');
      if (!d) return false;
      const b = d.querySelector('#det-skip-all') || d.querySelector('#det-skip');
      if (b) b.click();
      return true;
    });
    if (!bylo) break;
    await stranka.waitForTimeout(200);
  }
  await stranka.evaluate(() => GH.upload());
  await stranka.waitForTimeout(200);
}

// ---------------------------------------------------------------------------
nadpis('Nahlášený případ: píšu, kolega uloží jinou entitu, vložím odkaz');
await stranka.evaluate(() => __nastavGh([__E({ id: 'moje', title: 'Moje poznámka', body: 'ZACATEK' }),
  __E({ id: 'jeho', title: 'Jeho poznámka', body: 'JEHO' })]));
await otevriDetail(stranka, 'moje', 'edit');
await pis(' PRED-SLOUCENIM');
await stranka.evaluate(async () => {
  __kolega(d => { d.entities.find(e => e.id === 'jeho').body = 'JEHO-UPRAVENO'; });
  await zkontrolujVzdalene();
});
const poSlouceni = await stranka.evaluate(() => ({
  editorJeVDatech: db.entities.indexOf(findEntity('moje')) >= 0,
  jeho: findEntity('jeho').body
}));
ok(s, poSlouceni.jeho === 'JEHO-UPRAVENO', 'cizí změna se slila do paměti', poSlouceni);
await pis(' PO-SLOUCENI');
// Vložení odkazu na novou entitu = nová entita + překreslení editoru z `db`.
await stranka.evaluate(() => {
  db.entities.push(__E({ id: 'nova', title: 'Nová z odkazu' }));
  save();
  render();
});
await stranka.waitForTimeout(300);
const vEditoru = await stranka.evaluate(() => document.getElementById('d-body').value);
ok(s, /PRED-SLOUCENIM/.test(vEditoru) && /PO-SLOUCENI/.test(vEditoru),
  'po překreslení editoru zůstal celý napsaný text (i ten po sloučení)', vEditoru);
await pis(' [[Nová z odkazu]]');
await hotovo();
const server1 = await stranka.evaluate(() => ({
  moje: (__naServeru('moje') || {}).body, jeho: (__naServeru('jeho') || {}).body, nova: !!__naServeru('nova')
}));
ok(s, server1.nova, 'nová entita je na serveru', server1);
ok(s, /ZACATEK PRED-SLOUCENIM PO-SLOUCENI \[\[Nová z odkazu\]\]/.test(server1.moje || ''),
  'tělo editované entity je na serveru celé, i s odkazem', server1);
ok(s, server1.jeho === 'JEHO-UPRAVENO', 'kolegova změna na serveru zůstala', server1);

// ---------------------------------------------------------------------------
nadpis('Dvě sloučení po sobě během jedné editace');
// Mezipaměť stabilního JSONu se dřív nemazala: entita, kterou sloučení jednou
// porovnalo, vypadala při dalším sloučení pořád stejně, i když jsem ji mezitím
// upravil. Úprava atributu pak vypadala jako „beze změny" a přebila ji cizí verze.
await stranka.evaluate(() => __nastavGh([__E({ id: 'a', title: 'Áčko', body: 'A', attributes: { stav: 'puvodni' } }),
  __E({ id: 'b', title: 'Béčko', body: 'B' })]));
const dvakrat = await stranka.evaluate(async () => {
  __kolega(d => { d.entities.find(e => e.id === 'b').body = 'B1'; });
  await zkontrolujVzdalene();
  // Teď upravím atribut na místě (tak to dělá editor) a kolega mezitím sáhne
  // jinam v téže entitě.
  const a = findEntity('a');
  a.attributes.stav = 'MUJ';
  a.updated_at = nowIso();
  save();
  __kolega(d => {
    const a2 = d.entities.find(e => e.id === 'a');
    a2.body = 'A-OD-KOLEGY';
    a2.attributes.jine = 'KOLEGA';
  });
  await zkontrolujVzdalene();
  const v = findEntity('a');
  return { stav: v.attributes.stav, jine: v.attributes.jine, telo: v.body };
});
ok(s, dvakrat.stav === 'MUJ', 'moje úprava atributu přežila druhé sloučení', dvakrat);
ok(s, dvakrat.telo === 'A-OD-KOLEGY' && dvakrat.jine === 'KOLEGA',
  'a kolegovy změny téže entity (tělo i jiný atribut) se slily', dvakrat);

// ---------------------------------------------------------------------------
nadpis('Kolega změní tělo entity, kterou mám otevřenou (a do těla jsem nesáhl)');
await stranka.evaluate(() => __nastavGh([__E({ id: 'x', title: 'Iks', body: 'PUVODNI' })]));
await otevriDetail(stranka, 'x', 'edit');
await stranka.fill('#d-title', 'Iks přejmenované');
await stranka.waitForTimeout(400);
await stranka.evaluate(async () => {
  __kolega(d => { d.entities.find(e => e.id === 'x').body = 'PUVODNI + KOLEGA'; });
  await zkontrolujVzdalene();
});
const textarea = await stranka.evaluate(() => document.getElementById('d-body').value);
ok(s, textarea === 'PUVODNI + KOLEGA',
  'textarea ukazuje kolegovu změnu — jinak by ji první stisk klávesy přepsal', textarea);
await pis(' A JA');
await hotovo();
const server2 = await stranka.evaluate(() => __naServeru('x'));
ok(s, server2 && server2.body === 'PUVODNI + KOLEGA A JA' && server2.title === 'Iks přejmenované',
  'na serveru je kolegova změna, moje dopsání i nový název', server2 && { body: server2.body, title: server2.title });

// ---------------------------------------------------------------------------
nadpis('Kolega smaže entitu, kterou mám otevřenou');
await stranka.evaluate(() => __nastavGh([__E({ id: 'y', title: 'Ypsilon', body: 'Y' }), __E({ id: 'z', title: 'Zet' })]));
await otevriDetail(stranka, 'y', 'edit');
await stranka.evaluate(async () => {
  __kolega(d => { d.entities = d.entities.filter(e => e.id !== 'y'); });
  await zkontrolujVzdalene();
});
const poSmazani = await stranka.evaluate(() => ({ jeVDatech: !!findEntity('y'), pruh: !!document.getElementById('pruh-sporu') }));
ok(s, poSmazani.jeVDatech && poSmazani.pruh, 'otevřená entita v datech zůstala a pruh to řekl', poSmazani);
await pis(' DOPSANO');
await hotovo();
const server3 = await stranka.evaluate(() => __naServeru('y'));
ok(s, server3 && server3.body === 'Y DOPSANO', 'a po Hotovo je i s dopsaným textem na serveru', server3 && server3.body);
await stranka.evaluate(() => { const p = document.getElementById('pruh-sporu'); if (p) p.remove(); });

// ---------------------------------------------------------------------------
nadpis('Editor sekce: kolega mezitím změní jinou sekci téhož těla');
await stranka.evaluate(() => __nastavGh([__E({ id: 's', title: 'Sekce',
  body: '# Jedna\n\nprvni\n\n# Dva\n\ndruha\n\n# Tri\n\ntreti\n' })]));
await otevriDetail(stranka, 's', 'read');
await stranka.evaluate(() => { state.sectionEditMode = true; render(); });
await stranka.waitForTimeout(400);
await stranka.evaluate(() => openSectionEditor(findEntity('s'), 2));
await stranka.waitForTimeout(300);
await stranka.evaluate(async () => {
  __kolega(d => { d.entities[0].body = '# Jedna\n\nprvni KOLEGA DOPSAL DLOUHY TEXT\n\n# Dva\n\ndruha\n\n# Tri\n\ntreti\n'; });
  await zkontrolujVzdalene();
});
await stranka.evaluate(() => {
  const ta = document.getElementById('sec-edit-ta');
  ta.value = '# Tri\n\ntreti UPRAVENA';
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  document.getElementById('sec-edit-save').click();
});
await stranka.waitForTimeout(400);
await stranka.evaluate(() => { const d = document.getElementById('detect-dialog'); if (d) d.remove(); });
const sekce = await stranka.evaluate(() => findEntity('s').body);
ok(s, sekce === '# Jedna\n\nprvni KOLEGA DOPSAL DLOUHY TEXT\n\n# Dva\n\ndruha\n\n# Tri\n\ntreti UPRAVENA\n',
  'sekce se uložila na své místo a kolegův text zůstal celý', sekce);

await prohlizec.close();
process.exit(uzavri(s));
