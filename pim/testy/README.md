# Testy PIM

Automatické testy jezdí proti **skutečnému `pim/index.html`** v bezhlavém Chromiu
(Playwright). Nic se nemockuje: aplikace se načte tak, jak ji dostane uživatel,
nasypou se do ní data a klikne se. Kontroluje se výsledek v DOM a v `db`,
ne vnitřní implementace.

## Spuštění

```bash
node pim/testy/spustit.mjs              # všechny sady
node pim/testy/spustit.mjs integrita    # jen sady s „integrita" v názvu
node pim/testy/integrita-obsahu.mjs     # jedna sada s podrobným výpisem
```

Sada je úspěšná, jen když skončí nulovým kódem **a** nevypíše `✗`, `SELHALO`
ani chybu stránky. Nezachycená výjimka v aplikaci je selhání testu — tiché chyby
jsou přesně to, čemu se tady předchází.

Playwright se hledá na `/opt/node22/lib/node_modules/playwright`. Jinde ho
doinstalujte (`npm i -D playwright && npx playwright install chromium`) a cestu
upravte v `lib.mjs`.

## Co která sada hlídá

| Sada | Čemu předchází |
|---|---|
| `integrita-obsahu.mjs` | **Nejdůležitější.** Nástroj otevřený nad výřezem textu (editor sekce) uloží výřez do celého těla a zbytek beze slova zmizí. |
| `odolnost.mjs` | Rozdělování sekcí ujede na ošklivém obsahu (kód, co vypadá jako nadpis; dva stejné nadpisy; CRLF) a uloží se přes cizí text. |
| `datova-integrita.mjs` | Hromadné akce, koš, export/import a editory tabulky a seznamu přepíšou víc, než měly. |
| `editor-sekce.mjs` | Návrat z celoobrazovkových nástrojů do editoru sekce. |
| `paleta.mjs` | Paleta příkazů: otevírání, hledání, kontextové příkazy, limit vykreslení. |
| `paleta-export.mjs` | Export a import z palety: v prázdné paletě, export jen otevřené entity a jen vyfiltrovaných entit seznamu (i filtry jen z formuláře a rychlé hledání v pohledu), HTML prohlížeč z části entit a výběr tagů. |
| `paleta-tagy.mjs` | Tagy v paletě: pořadí ve výsledcích, počty entit a přechod na tag. |
| `kanban.mjs` | Prázdné sloupce kanbanu a jejich výška. |
| `limit-vse.mjs`, `limit-pohledu.mjs` | Strop na počet vykreslených řádků seznamu. |
| `filtr-v-pohledu.mjs` | Rychlé hledání uvnitř uloženého pohledu. |
| `poradi-hledani.mjs` | Výsledky hledání: název před obsahem, a vlastní řazení uživatele má přednost. |
| `filtr-vazeb.mjs` | Filtry Má vazbu z / na: filtrování, uložený pohled a hromadný výběr nad výsledkem. |
| `hromadny-export.mjs` | Hromadný výběr drží entity i po překreslení seznamu. |
| `vice-radku.mjs` | Víc řádků v názvu = víc položek: všech pět formulářů rychlého zakládání, společný projekt/tagy/aspekt, každý řádek parsovaný zvlášť. |
| `vyber-entity.mjs` | Dialog Vybrat entitu hledá i podle typu a bez diakritiky. |
| `pristupnost-vyberu.mjs` | Položky v dialogu Vybrat entitu začínají názvem entity a `aria-selected` znamená vybráno. |
| `anotace.mjs` | Inline anotace `(>text)` se nevykreslují doslova a nejdou do exportu. |
| `anotace-umisteni.mjs` | Anotace skončí u toho odstavce, na kterém se klepnulo — i za blokem kódu, transkluzí a u dvou stejných odstavců. |
| `obsah-nadpisu.mjs` | Sekce Nadpisy: pořadí, odsazení a to, že odkazy míří na existující nadpis. |
| `ukoly-v-komentarich.mjs` | Úkoly a inline výběr v komentáři zapisují do toho komentáře, ne do těla entity. |
| `filtr-projektu.mjs` | Sdílený filtr podle projektu v šesti pohledech + konkrétní projekt ve filtrech pohledu Vše. |
| `sekce-detailu.mjs` | Rozbalené sekce detailu a odškrtávání úkolů ze seznamu Nedokončené položky (na řádek, ne na pořadí). |
| `rychle-aspekty.mjs` | Rychlá úprava aspektů entity (klávesa K, tlačítko 🧩 Aspekty): pevná nabídka bez zakládání nových, popisky s ikonou, a že odebraný aspekt nemaže hodnoty polí. |
| `rychle-projekty.mjs` | Rychlá úprava projektů entity (klávesa P, tlačítko 📁 Projekty): zaškrtnutí = vazba partOf; ostatní vazby, archivovaný projekt a kanárci zůstávají, projekt nenabízí sebe ani potomka. |
| `vsechny-pohledy.mjs` | Kouřový test: entita s každým vestavěným aspektem, každý pohled routeru a detail každé entity v aplikaci i ve vygenerovaném prohlížeči. Chytá výjimky, které se projeví jen s určitým aspektem v datech. |
| `portfolio.mjs` | Portfolio: souhrn a signály, karty projektů (podstrom, další krok), drobečky v projektu, rychlé přidání, pořadí, revize, přehled, paleta, rychlý úkol a detail ve statickém prohlížeči. |
| `rychle-tagy.mjs` | Rychlá úprava tagů entity (klávesa L, tlačítko 🏷 Tagy): řazení seznamu, filtr, nový tag, a že se do dat nesáhne dřív než na Uložit. |
| `tagova-matice.mjs` | Tagy vazeb: řádky, sloupce, a hlavně že se do dat nesáhne dřív než na Uložit. |
| `tagy-pri-zalozeni.mjs` | Nabídka tagů u schůzky a projektu: co je předzaškrtnuté a že se nezaškrtnuté nepřidá. |
| `udalost-z-nazvu.mjs` | Jeden parser dat a pravidlo úkol/událost podle času v názvu. |
| `odpoved-na-otazku.mjs` | Odpověď zdědí tagy i projekty otázky, archivovaný projekt ne. |
| `nazev-z-vyberu.mjs` | Návrh názvu u akce Do nové entity je celý první řádek výběru, neuseknutý. |
| `pripomenuti-v-detailu.mjs` | Tlačítko Připomenutí v liště detailu: nastavit slovy, změnit, zrušit. |
| `termin-vsemi-cestami.mjs` | Termín z názvu funguje VŠEMI cestami zakládání entity, ne jen rychlým úkolem. |
| `schema-formatu.mjs` | `pim-format.scheme` se rozejde s aplikací (nový aspekt, pole, typ vazby) nebo má rozbitý `$ref`. |
| `detekce-pri-odchodu.mjs` | Nabídka wiki odkazů naskočí při každém ukončení editace, ne jen při Hotovo. |
| `export-slozene-atributy.mjs` | Aspekt se samými složenými atributy jde v dialogu Export / tisk vybrat i odebrat; složené atributy jsou i v XLSX. |
| `export-do-repozitare.mjs` | Export / tisk: tlačítka Uložit MD na GitHub / GitLab podle `ghexportpath` / `glexportpath`, zapisují totéž co Stáhnout MD. |
| `detekce-v-syntaxi.mjs` | Nabídka wiki odkazů nesahá do `{{status:…}}`, `{{include:…}}`, `[[…]]`, kódu, odkazů a URL a nahrazuje nabídnutý výskyt, ne první v textu. |
| `samostatne-okno.mjs` | Samostatné okno bere data z okna, které ho otevřelo, obě okna se synchronizují, a pojistka nepustí nahrání neznačených dat. **Jediná sada, která jezdí přes `http://`** — `file://` má neprůhledný původ a okna by na sebe nedosáhla. |
| `odznak-a-seznam.mjs` | Odznak ☐N u názvu entity a editor seznamu (sbalování, udělat úkol). |
| `skryte-ukoly.mjs` | Skrytí hotových úkolů přežije zaškrtnutí dalšího. |
| `klavesy.mjs` | Klávesové zkratky a accesskey se nepřekrývají. |
| `klavesa-url.mjs` | Klávesa `o` otevře jediný URL atribut, jinak jen oznámí proč ne. |
| `pripomenuti.mjs` | Tabulka termínů, přeplánování dialogem a návrat fokusu po překreslení. |
| `ukol-panel.mjs` | Panel úkolu v detailu: stav a termín nad atributy (ne mezi tlačítky), přeplánování slovy, termín i prázdný. |
| `ukoly-termin.mjs` | Tlačítko ⏰ Termín v Úkolech: společný dialog, zadání slovy, mazání termínu. |
| `staticky-prohlizec.mjs` | Vygenerovaný offline prohlížeč se načte a ukazuje totéž. |
| `export-volby.mjs` | Volby JSON exportu / balíčku: bez komentářů, bez sledování času, výběr „Tagy v exportu" (i jen některé), shoda tagů všechny / aspoň jeden, souhrn počtu entit; výchozí stav beze změny, do `db` se nesahá, ořezaný balíček jde naimportovat. |
| `import-definice.mjs` | Import balíčku převezme definice aspektů i u „Jen entity“ (přidá / doplní pole a volby / zapne vypnutý vestavěný), hodnoty nejsou vlastní atributy; nové ID přepisuje odkazy jen v importovaných entitách. |
| `soubeh-editace.mjs` | Otevřený editor a cizí commit: text napsaný po sloučení přežije překreslení i Hotovo, cizí změna téže entity se v editoru ukáže, smazaná otevřená entita se vrátí, editor sekce uloží na správné místo. |
| `gitlab.mjs` | GitLab jako úložiště báze i cíl `glpath`/`glpngpath` proti simulovanému GitLab API (Playwright `route`): rozklad cest, nastavení, nahrání, načtení, sloučení při cizím zápisu (`last_commit_id`), kontrola cizích commitů, raw pro velký soubor, přílohy, pojistka, `?id=` s tokenem i přes dialog, tokeny per server a že `ghpath` dál jde na GitHub. |
| `zdroj-tela.mjs` | Tělo entity v souboru (`sourcemd`, `sourceread`): založení souboru a prázdné tělo v JSONu, načtení zpět, zápis změn, převzetí cizí změny, souběh = spor bez přepsání, připojení k existujícímu souboru, odpojení, sloučení báze, jen ke čtení z GitLabu a veřejné URL, nedostupný soubor nechá text v JSONu. |

## Psaní nové sady

`lib.mjs` má společnou výbavu — `otevriAplikaci`, `nasypej`, `otevriDetail`,
`otevriSekci`, `odklikniPotvrzeni`, `ok`, `uzavri`. Kostra:

```js
import { novySoucet, ok, nadpis, otevriAplikaci, nasypej, telo, uzavri } from './lib.mjs';
const s = novySoucet('Název sady');
const { prohlizec, stranka } = await otevriAplikaci(s);
await nasypej(stranka, [{ id: 'e1', title: 'T', aspects: ['Note'], body: 'text' }]);
ok(s, (await telo(stranka, 'e1')) === 'text', 'tělo sedí');
await prohlizec.close();
process.exit(uzavri(s));
```

**Pravidlo kanárků:** když test sahá na obsah, dej do každé sekce unikátní značku
(`Kanarek-A`, `Kanarek-B`…) a po operaci ověř, že žijí všechny, kterých se
operace neměla dotknout. Tohle chytá tichá přepsání, na která by se jinak
nepřišlo.

**Potvrzování je dvojí:** nativní `window.confirm` (přes `odpovidejNaPotvrzeni`)
a vlastní dialog `#dialog-confirm` (přes `odklikniPotvrzeni`). Když si spletete
který, test „projde" a nic přitom neověří.
