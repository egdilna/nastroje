// Export / tisk: aspekt, který má jen složené atributy (composed, composed_md),
// se musí v dialogu nabídnout k zaškrtnutí. Dřív dialog bral jen uložené hodnoty,
// složené pole se neukládá (vyhodnocuje se ze vzorce) → „žádné vyplněné atributy".
import { novySoucet, ok, nadpis, otevriAplikaci, uzavri } from './lib.mjs';

const soucet = novySoucet('Složené atributy v exportu');
const { prohlizec, stranka } = await otevriAplikaci(soucet);

const r = await stranka.evaluate(async () => {
  db.customAspects = db.customAspects || [];
  db.customAspects.push({ key: 'Souhrnny', label: 'Souhrnný', fields: [
    { key: 'sz_text', label: 'Složený text', type: 'composed', template: 'PEVNY-TEXT' },
    { key: 'sz_md', label: 'Složený MD', type: 'composed_md', template: '**TUCNE**' },
    { key: 'sz_prazdny', label: 'Prázdný vzorec', type: 'composed', template: '' }
  ]});
  db.entities.length = 0;
  db.entities.push(newEntity({ id: 'a', title: 'Entita', aspects: ['Souhrnny'], body: 'KANAREK' }));
  const e = findEntity('a');
  openEntityExportDialog(e);
  const opts = document.getElementById('entity-export-options');
  const vysl = {
    text: opts.textContent,
    vse: !!opts.querySelector('input[data-asp-all="Souhrnny"]'),
    pole: Array.from(opts.querySelectorAll('input[data-asp="Souhrnny"]')).map(i => i.dataset.field)
  };
  // Odškrtnout jedno pole → nesmí být v exportu
  const cb = opts.querySelector('input[data-field="sz_md"]');
  cb.checked = false; cb.dispatchEvent(new Event('change'));
  let md = '';
  const puv = window.copyPlainTextToClipboard;
  window.copyPlainTextToClipboard = async (t) => { md = t; return true; };
  document.getElementById('eex-md-copy').click();
  await new Promise(z => setTimeout(z, 200));
  window.copyPlainTextToClipboard = puv;
  vysl.mdOdskrtnute = md;
  // Odškrtnout celý aspekt
  const vseCb = opts.querySelector('input[data-asp-all="Souhrnny"]');
  vseCb.checked = false; vseCb.dispatchEvent(new Event('change'));
  window.copyPlainTextToClipboard = async (t) => { md = t; return true; };
  document.getElementById('eex-md-copy').click();
  await new Promise(z => setTimeout(z, 200));
  window.copyPlainTextToClipboard = puv;
  vysl.mdBezAspektu = md;
  document.getElementById('dialog-entity-export').close();
  vysl.mdVse = renderEntityAsMarkdown(buildEntityExportModel(e));
  const tab = buildEntitySheetData([e], { aspectAttrs: { Souhrnny: true } });
  vysl.xlsxHlavicky = tab.headers; vysl.xlsxRadek = tab.rows[0];
  vysl.atributy = JSON.stringify(e.attributes || {});
  vysl.body = e.body;
  return vysl;
});

nadpis('Dialog nabízí aspekt se samými složenými atributy');
ok(soucet, !/žádné vyplněné atributy/.test(r.text), 'nehlásí „žádné vyplněné atributy"', r.text.slice(0, 300));
ok(soucet, r.vse, 'je zaškrtávátko celého aspektu', r);
ok(soucet, r.pole.join(',') === 'sz_text,sz_md', 'nabízí obě neprázdná složená pole, prázdný vzorec ne', r.pole);

nadpis('Výběr se projeví ve výstupu');
ok(soucet, /PEVNY-TEXT/.test(r.mdVse) && /TUCNE/.test(r.mdVse), 'plný export obsahuje oba složené atributy', r.mdVse);
ok(soucet, /PEVNY-TEXT/.test(r.mdOdskrtnute) && !/TUCNE/.test(r.mdOdskrtnute), 'odškrtnuté pole ve výstupu chybí', r.mdOdskrtnute);
ok(soucet, !/PEVNY-TEXT/.test(r.mdBezAspektu) && /KANAREK/.test(r.mdBezAspektu), 'odškrtnutý aspekt ve výstupu chybí, tělo zůstává', r.mdBezAspektu);
nadpis('Tabulkový export (XLSX)');
ok(soucet, (r.xlsxRadek || []).includes('PEVNY-TEXT') && (r.xlsxRadek || []).includes('**TUCNE**'),
  'sloupce složených atributů nejsou prázdné', [r.xlsxHlavicky, r.xlsxRadek]);
ok(soucet, r.atributy === '{}' && r.body === 'KANAREK', 'do dat se nic nezapsalo (kanárek)', r);

await prohlizec.close();
process.exit(uzavri(soucet));
