// Export / tisk: tlačítka Uložit MD na GitHub / GitLab podle atributů
// ghexportpath / glexportpath. Zapisuje se tentýž Markdown jako „Stáhnout MD".
import { novySoucet, ok, nadpis, otevriAplikaci, uzavri } from './lib.mjs';

const soucet = novySoucet('Export do repozitáře');
const { prohlizec, stranka } = await otevriAplikaci(soucet);

const r = await stranka.evaluate(async () => {
  const zapisy = [];
  const puvApi = GH._api, puvTok = GH._ghToken, puvGl = window.glPrepisSoubor, puvGlTok = window.glToken;
  GH._api = async (metoda, cesta, telo) => {
    if (metoda === 'GET') { const e = new Error('404'); e.status = 404; throw e; }
    zapisy.push({ kam: 'github', cesta, md: new TextDecoder().decode(Uint8Array.from(atob(telo.content), c => c.charCodeAt(0))) });
    return {};
  };
  GH._ghToken = () => 'tok';
  window.glToken = () => 'tok';
  window.glPrepisSoubor = async (parsed, cesta, b64) => {
    zapisy.push({ kam: 'gitlab', cesta, md: new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0))) });
    return { updated: false };
  };
  db.entities.length = 0;
  db.entities.push(newEntity({ id: 'c', title: 'Cíl', aspects: ['Note'], body: 'cíl' }));
  db.entities.push(newEntity({ id: 'a', title: 'Obě cesty', aspects: ['Note'], body: 'Text s [[Cíl]] KANAREK1',
    attributes: { ghexportpath: 'egdilna/test/export/a.md', glexportpath: 'gitlab.com/egdilna/test/-/export/a.md' } }));
  db.entities.push(newEntity({ id: 'b', title: 'Bez cest', aspects: ['Note'], body: 'KANAREK2' }));
  const vysledek = {};
  // entita bez atributů
  openEntityExportDialog(findEntity('b'));
  vysledek.bezGh = document.getElementById('eex-gh-push').hidden;
  vysledek.bezGl = document.getElementById('eex-gl-push').hidden;
  document.getElementById('dialog-entity-export').close();
  // entita s oběma
  const e = findEntity('a');
  openEntityExportDialog(e);
  vysledek.sGh = document.getElementById('eex-gh-push').hidden;
  vysledek.sGl = document.getElementById('eex-gl-push').hidden;
  document.getElementById('eex-gh-push').click();
  await new Promise(z => setTimeout(z, 300));
  document.getElementById('eex-gl-push').click();
  await new Promise(z => setTimeout(z, 300));
  document.getElementById('dialog-entity-export').close();
  vysledek.ocekavane = prepisWikiOdkazyVMarkdownu(renderEntityAsMarkdown(buildEntityExportModel(e)));
  vysledek.zapisy = zapisy;
  vysledek.telo = findEntity('a').body;
  vysledek.teloB = findEntity('b').body;
  GH._api = puvApi; GH._ghToken = puvTok; window.glPrepisSoubor = puvGl; window.glToken = puvGlTok;
  return vysledek;
});

nadpis('Tlačítka podle atributů');
ok(soucet, r.bezGh && r.bezGl, 'bez atributů se tlačítka nenabízejí', r);
ok(soucet, !r.sGh && !r.sGl, 's ghexportpath i glexportpath jsou obě', r);

nadpis('Zapisuje se export v Markdownu');
ok(soucet, r.zapisy.length === 2, 'dva zápisy', r.zapisy.map(z => z.kam));
const gh = r.zapisy.find(z => z.kam === 'github'), gl = r.zapisy.find(z => z.kam === 'gitlab');
ok(soucet, gh && /\/repos\/egdilna\/test\/contents\/export\/a\.md$/.test(gh.cesta), 'GitHub na cestu z ghexportpath', gh && gh.cesta);
ok(soucet, gl && gl.cesta === 'export/a.md', 'GitLab na cestu z glexportpath', gl && gl.cesta);
ok(soucet, gh && gh.md === r.ocekavane, 'GitHub dostal totéž co Stáhnout MD', gh && gh.md);
ok(soucet, gl && gl.md === r.ocekavane, 'GitLab dostal totéž co Stáhnout MD', gl && gl.md);
ok(soucet, gh && /KANAREK1/.test(gh.md) && !/\[\[/.test(gh.md), 'obsah je v exportu a wiki odkaz převedený', gh && gh.md);
ok(soucet, r.telo === 'Text s [[Cíl]] KANAREK1' && r.teloB === 'KANAREK2', 'data entit beze změny (kanárci)', [r.telo, r.teloB]);

await prohlizec.close();
process.exit(uzavri(soucet));
