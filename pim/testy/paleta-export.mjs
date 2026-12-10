// EXPORT A IMPORT Z PALETY PŘÍKAZŮ.
//
// Hlídá se: Export a Import dat jsou v paletě rovnou (i v prázdné paletě, bez cesty
// přes obrazovku Data), v detailu jde exportovat jen otevřenou entitu a v seznamu
// (Vše, uložený pohled) jen entity, které právě vyhovují filtru — včetně filtrů,
// které žijí jen v polích formuláře (Nemá tag, vazby…) a rychlého hledání v pohledu.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { CESTA_APLIKACE } from './lib.mjs';
const b = await chromium.launch();
const p = await b.newPage();
const chyby = [];
p.on('pageerror', e => chyby.push('PAGEERROR: ' + e.message));
await p.goto(CESTA_APLIKACE);
await p.waitForTimeout(1500);
function ok(podm, popis, detail) { console.log((podm ? '✓ ' : '✗ SELHALO: ') + popis + (podm || detail === undefined ? '' : ' — ' + JSON.stringify(detail))); if (!podm) process.exitCode = 1; }

await p.evaluate(() => {
  db.entities = [];
  for (let i = 0; i < 30; i++) db.entities.push(newEntity({ id: 'e' + i, title: 'Entita ' + i, aspects: [i % 3 ? 'Note' : 'Task'], tags: i % 2 ? ['sudy'] : ['lichy'] }));
  db.savedViews = [{ id: 'v1', name: 'Úkoly pohled', filters: { aspect: 'Task' } }];
  state.view = 'dashboard'; render();
});
await p.waitForTimeout(300);

const polozky = () => p.evaluate(() => [...document.querySelectorAll('#pal-list .pal-item .pal-label')].map(e => e.textContent.trim()));
async function paleta(dotaz) {
  await p.keyboard.press('F1'); await p.waitForTimeout(300);
  if (dotaz) { await p.fill('#pal-input', dotaz); await p.waitForTimeout(250); }
  return await polozky();
}
async function spust(label) {
  const i = (await polozky()).findIndex(t => t.startsWith(label));
  if (i < 0) return false;
  await p.locator('#pal-list .pal-item').nth(i).click(); await p.waitForTimeout(400);
  return true;
}
const exportStav = () => p.evaluate(() => {
  const d = document.getElementById('export-dialog');
  const r = document.querySelector('input[name="exp-scope"]:checked');
  const pohled = document.querySelector('input[name="exp-scope"][value="view"]');
  return { otevren: !!(d && d.open), rozsah: r && r.value, pohledText: pohled && pohled.parentElement.textContent.trim(),
    vybrane: (document.getElementById('exp-sel-count') || {}).textContent || '' };
});
const zavri = () => p.evaluate(() => { const d = document.getElementById('export-dialog'); if (d && d.open) d.close(); const pl = document.getElementById('dialog-palette'); if (pl && pl.open) pl.close(); });

// --- prázdná paleta ---
const prazdna = await paleta('');
ok(prazdna.some(t => t.startsWith('📤 Export dat')), 'prázdná paleta nabízí Export dat', prazdna.slice(0, 15));
ok(prazdna.some(t => t.startsWith('📥 Import dat')), 'prázdná paleta nabízí Import dat');
ok(await spust('📥 Import dat'), 'Import dat jde spustit');
ok(await p.evaluate(() => { const d = document.getElementById('import-dialog'); return !!(d && d.open); }), 'otevře dialog importu');
await p.evaluate(() => { const d = document.getElementById('import-dialog'); if (d && d.open) d.close(); });

// --- detail: jen tato entita ---
await p.evaluate(() => setView('detail', { detailId: 'e5', detailMode: 'read' }));
await p.waitForTimeout(300);
await paleta('export jen tuto');
ok(await spust('📤 Exportovat jen tuto entitu'), 'v detailu je „Exportovat jen tuto entitu"');
let st = await exportStav();
ok(st.otevren && st.rozsah === 'selected', 'dialog exportu má předvybranou jen tuto entitu', st);
ok(/1/.test(st.vybrane), 'vybraná je právě jedna entita', st.vybrane);
await zavri();

// --- Vše s filtrem, který je jen v poli formuláře (Nemá tag) ---
await p.evaluate(() => { state.filter = { aspect: 'Note' }; setView('all'); });
await p.waitForTimeout(400);
await p.evaluate(() => { const s = document.getElementById('filter-tag-not') || [...document.querySelectorAll('select')].find(x => [...x.options].some(o => o.value === 'sudy') && /nem/i.test((x.labels && x.labels[0] && x.labels[0].textContent) || x.id)); if (s) { s.value = 'sudy'; s.dispatchEvent(new Event('change')); } });
await p.waitForTimeout(400);
const ocekavanoVse = await p.evaluate(() => db.entities.filter(e => !e.archived && e.aspects.includes('Note') && !e.tags.includes('sudy')).length);
const naObrazovce = await p.evaluate(() => { const m = (document.querySelector('#all-results .meta') || {}).textContent || ''; const x = m.match(/Nalezeno (\d+)/); return x ? Number(x[1]) : null; });
ok(naObrazovce === ocekavanoVse, 'filtr Nemá tag se v seznamu projevil (předpoklad testu)', { naObrazovce, ocekavanoVse });
const pol = await paleta('export zobrazene');
ok(pol.some(t => t.startsWith('📤 Exportovat zobrazené entity (' + naObrazovce + ')')), 'v seznamu je „Exportovat zobrazené entity" se správným počtem', pol);
await spust('📤 Exportovat zobrazené entity');
st = await exportStav();
ok(st.otevren && st.rozsah === 'view', 'dialog má předvybraný Aktuální pohled', st);
ok(st.pohledText.includes('(' + naObrazovce + ' entit)'), 'Aktuální pohled = jen vyfiltrované entity', st.pohledText);
await zavri();

// --- uložený pohled s rychlým hledáním ---
await p.evaluate(() => setView('savedView', { savedViewId: 'v1' }));
await p.waitForTimeout(400);
await p.fill('#view-filter-text', 'Entita 1'); await p.waitForTimeout(500);
const ocekPohled = await p.evaluate(() => { const nal = new Set(searchEntities('Entita 1', {}).map(e => e.id)); return applySavedView(findSavedView('v1')).filter(e => nal.has(e.id)).length; });
await paleta('export zobrazene');
ok((await polozky()).some(t => t.startsWith('📤 Exportovat zobrazené entity (' + ocekPohled + ')')), 'uložený pohled: počet zahrnuje i rychlé hledání', { ocekPohled, pol: await polozky() });
await spust('📤 Exportovat zobrazené entity');
st = await exportStav();
ok(st.rozsah === 'view' && st.pohledText.includes('(' + ocekPohled + ' entit)'), 'uložený pohled: export jen zobrazených', st);
await zavri();

// --- HTML prohlížeč jen z vybraných entit (formát „HTML prohlížeč" v dialogu) ---
// downloadStaticViewer se podvrhne: z vygenerovaného HTML se vytáhnou data.
await p.evaluate(() => {
  window.__html = null;
  window.downloadStaticViewer = (opts) => {
    const html = buildStaticViewerHtml(opts);
    const m = html.match(/<script type="application\/json" id="pim-data">([\s\S]*?)<\/script>/);
    const data = JSON.parse(m[1]);
    window.__html = { ids: data.db.entities.map(e => e.id), tagy: data.db.tags,
      entTagy: data.db.entities.map(e => e.id + ':' + (e.tags || []).join('+')), initial: data.initialEntityId };
  };
});
await p.evaluate(() => setView('detail', { detailId: 'e5', detailMode: 'read' }));
await p.waitForTimeout(300);
await paleta('html prohlizec');
ok(await spust('🌐 HTML prohlížeč jen z této entity'), 'v detailu je „HTML prohlížeč jen z této entity"');
ok(await p.evaluate(() => document.querySelector('input[name="exp-format"]:checked').value) === 'html', 'dialog má předvybraný formát HTML prohlížeč');
await p.click('#exp-go'); await p.waitForTimeout(300);
let h = await p.evaluate(() => window.__html);
ok(h && h.ids.join(',') === 'e5', 'HTML prohlížeč obsahuje jen tuto entitu', h);
ok(h && h.initial === 'e5', 'a otevře se rovnou na ní', h && h.initial);

await p.evaluate(() => { state.filter = { aspect: 'Task' }; setView('all'); });
await p.waitForTimeout(400);
const ulohy = await p.evaluate(() => db.entities.filter(e => e.aspects.includes('Task')).map(e => e.id).sort().join(','));
await paleta('html prohlizec zobrazene');
ok(await spust('🌐 HTML prohlížeč ze zobrazených entit'), 'v seznamu je „HTML prohlížeč ze zobrazených entit"');
await p.uncheck('input[name="exp-ponechat-tag"][value="lichy"]');
await p.click('#exp-go'); await p.waitForTimeout(300);
h = await p.evaluate(() => window.__html);
ok(h && h.ids.slice().sort().join(',') === ulohy, 'HTML prohlížeč obsahuje jen vyfiltrované entity', h && h.ids);
ok(h && !h.tagy.includes('lichy') && h.entTagy.every(x => !x.includes('lichy')), 'odškrtnutý tag v prohlížeči není', h && h.entTagy);
ok(h && h.entTagy.some(x => x.includes('sudy')), 'ponechaný tag v prohlížeči je', h && h.entTagy);

ok(chyby.length === 0, 'žádná chyba stránky', chyby);

console.log('\n' + (process.exitCode ? 'Paleta – export: SELHALO' : 'Paleta – export: vše prošlo'));
await b.close();
