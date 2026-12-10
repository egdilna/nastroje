# CLAUDE.md — DKM (Dynamický správce znalostí)

## Co to je
Nejrozsáhlejší nástroj repozitáře: jednosouborový **dynamický správce znalostí**
(`index.html`, ~7086 řádků, ~506 kB, 316 top-level funkcí). Datový model si definuje sám
uživatel — typy entit, aspekty, atributy a vazby — nad tím jsou pohledy (seznam, kanban,
timeline, karty), filtry, hromadné operace, balíčkový import/export, generování PlantUML,
DOCX/XLSX export a synchronizace s GitHubem.

**Uživatelská dokumentace je `docs-cs.md` (51 kB) a `docs-en.md`.** Čti ji dřív, než sáhneš
na koncepty (entita, typ, atribut, aspekt, vazba, vlastní atribut, komentáře, objekty),
a při změně chování ji aktualizuj.

## Klíčové koncepty (musíš je znát, než začneš)
- **Entita** — základní záznam; má typ, aspekty, atributy, vazby, komentáře, objekty.
- **Typ entity** definuje sadu atributů; **aspekt** je průřezová sada atributů, kterou lze
  entitě přidat nezávisle na typu (`getAllAttrDefsForEntity` skládá obojí).
- **Vazba** má rozsah (`RSCOPES = ['universal','from','to','specific']`), platnost kontroluje
  `isRelApplicable(rt, fromId, toId)`.
- Typy atributů: `ATYPES = ['text','textarea','date','url','select','yesno','relation','number','range','checklist','tags','composed','ustanoveni','rpp']`;
  kompatibilitu při konverzích řídí `ATTR_TYPE_COMPAT` (`attrTypesCompatible`).
- **Tag** je značka ze **soustavy tagů** (`state.data.tagSets`), na kterou se atribut typu
  `tags` váže přes `tagSetId` — obdoba číselníku u `select`, jen hodnotou je pole tagů.

## Otevření projektu z adresy
Dvě cesty, obě řeší `autoLoadFromUrlParams()` při startu — `?id=` (base64 cesty v GitHub
repozitáři, přes API, `loadFromGitHub`) má přednost před `?open=` (libovolná adresa přes
prostý `fetch`, `loadFromUrl`).

`resolveOpenUrl()` je jediná branka: adresu řeší proti `location.href` (funguje tedy
i relativní zápis) a pouští jen `http(s)` — `javascript:` a `data:` nikdy, `http:` navíc jen
mimo https stránku. Když přidáváš další zdroj, veď ho přes ni.

`fetch` nerozliší síťovou chybu od zablokovaného CORS — obojí je odmítnutý příslib bez
detailu, proto je hláška `urlErrFetch` úmyslně formulovaná pro obě možnosti. Odkaz nikdy
neskládej ručně, na to je `openShareUrl()` (parametr se enkóduje, jinak `&` v cílové adrese
rozbije parsování).

## Perzistence a synchronizace mezi záložkami
| Klíč | Význam |
|---|---|
| `dkm-data-v1` (`SK_DATA`) | data projektu |
| `dkm-session-data` (`SK_SESSION`) | **sessionStorage** — per-záložka, přežije refresh, zavření záložky ne |
| `dkm-lang`, `dkm-autosave`, `dkm-debug` | nastavení |
| `dkm-gh-autosave` (`SK_GHAUTO`) | předvolba „po načtení zapnout AutoSave na GitHub“ — per prohlížeč, **ne** v datech projektu |
| `dkm-theme` (`SK_THEME`) | grafický motiv (`light`/`dark`/`paper`/`matrix`) — per prohlížeč |
| `dkm-github-token` | GitHub PAT — **nikdy nelogovat, needovat do dat ani do URL** |
| `dkm-gitlab-tokens` (`SK_GLTOKENS`) | GitLab tokeny, mapa server → token — stejná pravidla jako GitHub token |
| `dkm-username` (`SK_USERNAME`) | jméno autora komentářů — per prohlížeč, **ne** v datech projektu (`userName()` / `setUserName()`, migrace ze starých dat v `mergeEmpty`) |
| `dkm-handoff-…` (`SK_HANDOFF_PREFIX`) | předání entity do samostatného okna |

Mezi záložkami běží **BroadcastChannel synchronizace** (`initBroadcastSync`,
`broadcastDataChange`, `requestInitSync`, `showSyncBanner`, `ORIGIN_ID`). Každá změna dat
musí projít cestou, která broadcast vyvolá — jinak se ostatní okna rozejdou.
`isStandalone()` / `openEntityStandalone()` / `consumeHandoff()` obsluhují samostatné okno
jedné entity (v něm se skrývá navigační chrome a vynucuje jednosloupcový layout).

## Sledování změn a diff
`snapshotBaseline()` / `hasBaseline()` / `computeDiff()` počítají rozdíl proti výchozímu stavu
a `openDiffDialog()` ho ukazuje po sekcích (přidané / odstraněné / upravené, pole po poli).
Porovnání **řadí klíče a přeskakuje `updatedAt`** — časové razítko není změna. Když přidáváš
pole do entity, doplň ho do `normalizeEntity` a `diffEntityFields`, jinak z diffu vypadne.
`setDirty(v)` + `smartSave()` řídí, co se uloží kam (soubor / GitHub / schránka).

## Grafické motivy
Motivy jsou **jen sady CSS proměnných** na `:root[data-theme="…"]` (`THEMES`, `THEME_LBL`,
`currentTheme`, `setTheme`). Papír a Matrix navíc přenastavují `--ff` (serif / monospace).
Barvu **nikdy nepiš natvrdo** — vždycky přes token, jinak ti nový motiv rozbije kontrast;
popředí na akcentní ploše má vlastní token `--acf` (kvůli `.btn-pri`).

Motiv stanoví krátký skript v `<head>` **dřív, než se cokoliv vykreslí** — bez něj by
probliklo výchozí téma. Ten skript je jediné místo, kde se čte `dkm-theme` mimo `setTheme`.
Bez uložené volby je výchozí **Gov.cz** — podle `prefers-color-scheme` světlý (`gov`) nebo tmavý (`govdark`).

Motivy **Gov.cz světlý** (`gov`) a **Gov.cz tmavý** (`govdark`) přebírají hodnoty tokenů Design systému
gov.cz 4.7.3 (barvy, zaoblení 8 px, písmo Roboto, tlačítka vysoká 40 px s modrým obrysem, tělo 16 px).
Společné úpravy mají selektor `:root[data-theme^="gov"]`. Roboto se stahuje z jsDelivr **až při volbě
motivu** (`načístPísmoGov` ve skriptu v `<head>`, volá ho i `setTheme`); offline zůstane záložní písmo.
Při startu se odkaz na písmo zapisuje přes `document.write`, aby blokoval první vykreslení jako statický `<link>`;
připojený přes `appendChild` způsobil, že NVDA v Chrome hlásilo Segoe UI místo Roboto.

Povinný atribut má v editoru i detailu hvězdičku `znackaPovinne()` (aria-hidden); povinnost čtečce oznámí
`aria-required` pole, u skupin text "(povinné)" ve jménu. Nad první sekcí s povinným polem je vysvětlivka (`req-legend`).
Povinnost dál nic neblokuje — jen se ukazuje.

Motiv se týká aplikace; tisk, DOCX/PDF a statický prohlížeč mají vlastní světlé styly —
tak to má zůstat, jsou to výstupy pro někoho jiného.

## Zvuková odezva
`playTones()` syntetizuje tóny přes Web Audio API — **nikdy nepřidávej zvukový soubor**,
nástroj musí zůstat jeden HTML soubor použitelný offline. `soundSaved()` a `soundFailed()`
visí na ukládání na GitHub (všechny čtyři cesty selhání, včetně předčasných návratů).

Prohlížeč zvuk povolí až po interakci uživatele a ukládání je asynchronní, takže v okamžiku
přehrání už gesto „nedrží“ — proto `primeAudio()` na prvním `pointerdown`/`keydown`.
Bez toho by první tón po načtení stránky spolkl autoplay. Hlasitost drž kolem 0.16 a náběh
i doznění veď exponenciálou, skoková hlasitost lupe.

## AI asistent
Poskytovatelé jsou v registru `AI_PROVIDERS` — každý má `listModels()` a `send()`, takže
přidání dalšího je jeden objekt. **Model se nikdy nehardkóduje do nabídky**: seznam se tahá
z API poskytovatele, protože co je aktuální dnes, nemusí platit zítra. Výchozí `defaultModel`
je jen předvyplněná hodnota textového pole.

Klíč (`dkm-ai-key`) se chová jako GitHub token — jen v prohlížeči, nikdy v datech projektu
a **nikdy v `dbg()`**; log smí nést poskytovatele, model a velikost kontextu, ne klíč.

Kontext pro model **není vlastní serializace** — skládá ho `renderBulkExportMd()` ze stejného
`sel`, jaký používá export. Uživatel tedy posílá přesně to, co by si vyexportoval, a může si
to předem prohlédnout. Kontext se staví při **každém** odeslání znovu (jde do
`systemInstruction`), takže změna zaškrtávátek uprostřed rozhovoru platí od další zprávy.

Rozhovory drží `aiChats` v paměti stránky, klíčované id entit — do dat projektu nepatří.

## Externí závislosti — jen líně
Nic se nenačítá dopředu. `loadSheetJS()` stáhne SheetJS z CDN **až při exportu XLSX**;
DOCX a ZIP se generují **ručně** (`buildDocxFile`, `makeZip`, `crc32`). Tuhle vlastnost drž —
nástroj musí být použitelný offline.

## Statický prohlížeč
`VIEWER_TPL_B64` je base64 šablona samostatné HTML stránky, ze které `generateStaticViewer()`
vyrábí offline prohlížeč dat. Když měníš strukturu dat, ověř, že vygenerovaný prohlížeč
pořád funguje — je to snadno přehlédnutelná závislost.

Šablona je **samostatná aplikace s vlastními tokeny, vlastním I18N a vlastními motivy** —
tokeny se jmenují jinak než v hlavní aplikaci (`--fg` místo `--tx`, `--ac-fg` místo `--acf`),
takže se CSS mezi nimi kopírovat nedá. Motivy i jazyk si prohlížeč ukládá pod
`dkm-viewer-theme` / `dkm-viewer-lang`, tedy do prohlížeče příjemce, ne do generovaného souboru.
Editace: dekóduj base64 do souboru, uprav, zakóduj zpět a nahraď řetězec — nikdy needituj base64.

**Seznam entit zrcadlí aplikaci taky.** Karta je `<div class=ecard>` uvnitř `<li>`,
název je `<h2 class=etitle>` a v něm skutečný `<a class=etitle-lnk href="#entity/…">`.
Kartou nesmí být `<a>`: odkaz do odkazu vnořit nejde, a dokud jí byla, měla `role=listitem`,
což **přebilo roli odkazu** — odečítač hlásil položku seznamu a nic o tom, že se dá otevřít.
Název navíc nebyl nadpis, takže po seznamu nešlo chodit po nadpisech (osnova je H1 hlavička →
H2 entita, stejně jako v detailu). Odkaz má barvu akcentu a podtrhává se při najetí; ohnisko
drží on, ne karta. Klik kamkoli jinam po kartě detail otevře taky, cíl kliknutí se nezmenšil.

**Co bude v liště, rozhoduje `zalozkyProProhlizec(entities)`** — jedna spára pro nabídku
v dialogu Export (`viewerPanel`) i pro samotný export (`viewerData`), aby se nerozešly.
Vrací ke každé záložce kopii, `ok` a důvod. **Uložený pohled se materializuje**: prohlížeč
filtry neumí, ale je to snímek, takže se pohled spočítá přes `entityUlozenehoPohledu` a uloží
se jako `kind:'vyber'` s hotovým polem `entityIds` (jméno a ikonu si musí vzít s sebou —
`savedViews` se do souboru nedávají). Dřív se taková záložka **tiše zahodila** a kdo měl lištu
z pohledů, dostal soubor, ve kterém nebylo vidět nic, přestože data v něm byla celá
(hlášeno od uživatele). Nevyvezitelné jsou jen `comments` (prohlížeč je nezobrazuje) a `new`
(jen ke čtení) — a ty se **ukazují přeškrtnuté s důvodem**, ne mlčky.

`volby.zalozky` nese výběr uživatele; **modul bez jediné záložky se z dat vyhodí**, jinak by
v prohlížeči zůstala prázdná přihrádka. Kind `vyber` má v šabloně prohlížeče svoje větve
v `zalozkaCilOk` / `zalozkaNazev` / `zalozkaIkona` / `zalozkaPocet` / `zalozkaOdpovida` /
`otevriZalozku` a v `getList` (`tab==='vyber:<id>'`).

**Prohlížeč zrcadlí detail aplikace**: dva sloupce, karty Vazby a Strukturální pohled,
řádek s metadaty dole, wiki odkazy v textech a odkazy počítané oběma směry přes
`getLinksFrom` / `getRelsTo`. Když měníš detail v aplikaci, projdi i prohlížeč — má
vlastní kopii těchhle funkcí a tiše by se rozešly. Komentáře prohlížeč **nezobrazuje**
(i když je data nesou), a to je zatím záměr.

## Export výběru entit (`openBulkExportDialog`)
Staví na exportu jedné entity a nemění ho: `buildExportModel(entity, sel)` čte jen atributy
daného typu a jeho aspektů, takže **jeden `sel` jako sjednocení všech typů a aspektů ve výběru
projde beze změny** — id atributů jsou jedinečná. Dialog proto jen vypisuje sekce podle toho,
co se ve výběru vyskytlo, a u atributů ukazuje, u kolika entit je vyplněný.

Pořadí dává `bulkExportOrdered()` podle `getList()`, ne podle `state.bulk.selected` (to je
pořadí klikání). Entity mimo aktuální seznam se připojují na konec.

Renderery jsou sdílené: `emitEntityDocxParas(model, paras, rels, off)` a `printExportHtmlDoc()`
vznikly vytažením z jednoentitních funkcí, ty je teď volají taky. Při titulku dokumentu se
nadpisy entit posouvají o úroveň (`shiftMdHeadings`, `shiftHtmlHeadings`, parametr `off`
u DOCX), aby dokument měl jedinou H1 — kdo přidá další formát, ať to udělá stejně.

## Export do DOCX — netriviální část
Vlastní generátor OOXML: `renderMarkdownBlocksToDocx`, `runsToParagraphXml`,
`renderMarkdownTableToDocx`, `buildDocxFile`. Zvláštnosti popsané v komentářích:
- CriticMarkup se převádí na **Word revize** — `<w:ins>` a `<w:del>` (mazaný text používá
  `<w:delText>`, ne `<w:t>`), `nextRevId()` je globální čítač revizí.
- Komentář `{>> <<}` se zatím vkládá jako inline „💬 [text]“ v poznámkové barvě — skutečný
  DOCX komentář by vyžadoval `comments.xml`.
- Za tabulkou se **musí** vložit prázdný odstavec, jinak Word slévá následující text s tabulkou.
- Obrázky: EMU 914400/palec, 96 DPI → `px * 9525`, šířka omezená na ~600 px; nestažený obrázek
  degraduje na odkaz.

## Export dat — jedno místo (`openExportHub`)
**Všechno, co jde z dat ven, vede jedním dialogem.** Cíle jsou v registru `EXPORT_TARGETS`
(skupiny `EXPORT_GROUPS`); dialog sbírá **rozsah** (`exportScopeEntities`) a **cíl**. Nový cíl
přidávej **jen sem** — nikdy jako další tlačítko do hlavičky, položku hromadných akcí ani
záznam v paletě. Přesně tak vznikl chaos, který tenhle dialog nahradil: dvanáct ovládacích
prvků na pěti místech, dva z nich duplicitní v paletě, export balíčku v akcích a jeho import
v nastavení.

Cíl má buď `panel(ctx,box)` (volby se kreslí rovnou v dialogu, vrací `{run}`), nebo `run(ctx)`
plus `next:true` (naváže vlastní dialog s předvyplněným rozsahem). `whole:true` znamená, že cíl
bere vždy celý projekt — rozsah se zamkne a napíše se to.

Vstupy: tlačítko `b-exp` v hlavičce, hromadná akce `export`, rychlá paleta. Vždy týž dialog,
liší se jen předvyplněný rozsah.

**Rozsah má tři vrstvy:** výběr entit → ručně vyřazené jednotlivé entity (`vyrazovacEntit`)
→ vynechané aspekty (`vyberAspektu`). Skládá je `projekceEntit`, která vrací **kopie** entit
bez vynechaných aspektů a bez jejich hodnot. Cíle exportu čtou z těch kopií, takže se
vynechaný aspekt nepropíše ani do modelu — ten se všude počítá z toho, co entity opravdu
používají, ne ze `state.data`. Když se nevynechává nic, vrací `projekceEntit` původní entity;
chování bez těch voleb je tím pádem stejné jako dřív.

Cíl, který si otevře vlastní dialog, musí projekci dostat s sebou: `bulkExportPackage` bere
`bezAspektu` a aplikuje ji **až po rozšíření rozsahu**, protože sousedé a komponenta se
dobírají ze `state.data`, tedy neprojektovaní. Kdo přidá další navazující dialog, ať to
udělá stejně.

Vyřazovač nemůže mít vlastní dialog — aplikace má jen jeden `<dialog>` a druhý by ten první
přepsal. Je to proto rozbalovací seznam na místě.

**Výřez projektu dělá `orezProjekt`** — kopie entit s vazbami omezenými dovnitř výřezu
(včetně hodnot vazebních atributů) a model zúžený na to, co entity potřebují. Sdílí ho
balíček (`buildPackageObj`) i statický prohlížeč (`viewerData`); nikdy si nepiš druhý.
`buildPackageObj` proto bere **hotové entity, ne množinu id** — jinak by si projekci
znovu přepsal tím, že by si entity dotáhl přes `findEntity`.

**Mimo dialog zůstávají tři věci schválně:** `smartSave` (uložení projektu, ne export),
export jedné entity v jejím detailu (`openExportDialog`) a kontext pro AI. Nepřidávej je tam.

Průvodce JSON/XML se z dialogu volá s `fromHub=true` a pak **skrývá svůj krok s rozsahem** —
jinak by se na totéž ptal dvakrát.

## Tabulkový export (`tableExportPanel`)
Panel se kreslí do dialogu Export. XLSX, CSV i TSV berou **tytéž sloupce z `tableColumns()`
a tytéž hodnoty z `tableCellValue()`** —
nikdy nepočítej sloupce zvlášť pro jeden formát. Liší se jen zápis (`toDelimited`, `exportTableXlsx`).

Vlastní atributy se sdružují **podle názvu** (`cattr:<název>`), ne podle id — id je u nich per
entita, takže by padesát entit dalo padesát sloupců.

**Vazby mají sloupec na typ a směr** (skupina `rels`, id `rel:out:<klíč>` / `rel:in:<klíč>`).
Klíč i popisek dává `klicSkupinyVazby` + `popisOdkazu`, tedy totéž, podle čeho seskupuje
karta Vazby v detailu — dvě různá seskupení téhož by se rozešla. Souhrnné `__relations` /
`__backlinks` zůstávají vedle toho (jedna buňka se vším), protože se v Excelu nedají
filtrovat; to byl důvod, proč sloupce po typech přibyly (hlášeno od uživatele).
`klicSkupinyVazby` **není** `klicVazby` — ten patří slučování z GitHubu a nese dvojici
typ+cíl.

**`getRelsTo` prochází všechny entity, takže se nesmí volat per buňku.** `tblOdkazy(e)` je
krátkodobá paměť `{ven, sem}` na jeden průchod; `tblOdkazyReset()` ji zahodí na začátku
`tableColumns` a `runTableExport`, takže z ní nemůže nic zastarat. Jedou přes ni **i souhrnné
sloupce** — jinak by se u každé entity prošel projekt dvakrát. Bez té paměti by K sloupců
znamenalo K×M průchodů: nad 1200 entitami vyšel celý export 1,8 s, s pamětí a dvanácti
sloupci navíc 1,7 s. Kdo přidá další sloupec sahající na odkazy, ať jde tudy.

**Nová skupina sloupců se musí přidat na tři místa**: `groupLabel` (v panelu exportu
**i** ve výběru sloupců tabulkového pohledu — jsou to dvě kopie), a do filtru v
`exportTableXlsx`, který skládá list na typ entity; bez toho by se do listů nedostala.

CSV a TSV nesou **BOM**, jinak Excel rozhodí diakritiku; `processTSVImport` ho proto na začátku
přeskakuje — bez toho by se první sloupec z vlastního exportu nespároval a kolečko
export → úprava → import by se rozbilo. Desetinná čárka platí jen pro CSV; TSV zůstává strojové.

SheetJS se v tomhle sandboxu nestáhne (CDN je blokované), takže XLSX se ověřuje **podvrženým
`window.XLSX`** — `loadSheetJS()` ho vrátí, když už existuje.

## GraphML (`buildGraphml`)
Sdílí dialog i rozsah s PlantUML (`collectPumlEntities`), ale je to jiný svět: PlantUML je zdroj
obrázku, GraphML se otevírá v Gephi/yEd/Cytoscape a počítá se nad ním. Klíče se **musí deklarovat
dopředu** (`<key for="node|edge">`) a id hran nesmí kolidovat s id uzlů — uzly nesou id entit,
proto hrany `hrana1`, `hrana2`…

## Export do datového JSON (`openJsonExportDialog`)
Projekce dat ven: kolekce podle typu, klíče odvozené z názvů (`jsonSlug`, snake_case bez
diakritiky), k tomu **JSON Schema jen pro to, co se v exportu objevilo**, `mapovani.json`
a `README.md` — vše přes `makeZip`. Čtyřkrokový průvodce (`jsonWizStep1`…`Step4`).

Železné pravidlo: **schéma musí validovat data, se kterými je zabalené.** Proto se před
zabalením pouští vlastní `jsonValidate` (podmnožina draftu 2020-12 — přesně to, co
generujeme) a všechno, co by schéma rozbilo, se změkčí a zapíše do `plan.warnings`:
`required` jen u atributu vyplněného u všech entit, `enum` se rozšíří o hodnoty mimo
číselník, `format` se doplní jen když sedí všechny hodnoty. Když měníš generátor,
tuhle smyčku (`runJsonExport`) neobcházej.

**XML není druhá serializace.** `buildXmlData` bere **hotový a zvalidovaný `data` objekt** a
prochází ho **podle téhož schématu**, ze kterého `buildXsd` generuje XSD — pořadí prvků i omezení
proto sedí z principu. Kdo by XML stavěl znovu z entit, tuhle záruku zahodí. Převod: objekt →
prvek s podprvky, pole → opakovaný prvek, skalár → text, `null` → `xsi:nil`. Otevřený objekt
(`additionalProperties:true`, tedy vlastní atributy) jde **vždy** jako `<polozka klic="…">`,
protože ty názvy píše uživatel; XSD to zrcadlí větví `polozkaElem`. Položka je **rekurzivní**
(`XSD_POLOZKA`, `mixed="true"`): vlastní atribut nemusí nést text, checklist je pole objektů,
a to patří do podpoložek — ne do `String(hodnota)`, ze kterého vyleze `[object Object]`.

**Vnořený cíl vazby se ve schématu pozná až z hodnoty.** `jsonEmbedItemsSchema` dává `anyOf`
přes všechny typy plus `_odkaz`, takže `resolve` sám nemá podle čeho vybrat; `vyberVariantu`
to rozhodne podle `typ` entity a podle toho, že varianta zná všechny klíče hodnoty. Bez toho
se vnořené entity vypisovaly mimo pořadí schématu. V XSD takový prvek zůstává `xs:anyType` —
XSD 1.0 neumí dva různé obsahy pod jedním jménem.

**Do zipu jde jen to, co odpovídá formátu** (`downloadJsonExportZip`): JSON → `data.json`
+ `schema.json`, XML → `data.xml` + `schema.xsd`, „oboje" → všechno. Náhled v kroku 4 ukazuje
tytéž soubory — jinak uživatel vidí JSON tam, kde si vybral XML, a myslí si, že se stahuje.

**Jednotlivá pole se vybírají v kroku 2** (`cfg.vynechane`, klíče `at:<id>` / `rt:<id>` —
táž adresace jako `keyOverrides`, takže volba jede i v profilu). Plán si vynechané pole
**nechává** (`grp.vsechnyProps` / `grp.vsechnyRels` s příznakem `vynechan`) a generátorům
dává jen zahrnutá (`grp.props`, `grp.rels`). Důvod je ten, že průvodce z téhož plánu kreslí
tabulku: kdyby plán vynechané pole zahodil, zmizel by i jeho řádek a nešlo by ho zaškrtnout
zpátky. Klíč se přiděluje **před** filtrem, takže vynechání ostatním polím klíče nepřehází.
Prázdný seznam znamená „všechno" — starší profily se tím chovají jako dřív.

Klíče lze zafixovat nepovinným polem **`jsonKey`** na typu, aspektu, atributu i typu vazby
(`rsJsonKeyFld`) — jinak by přejmenování atributu změnilo klíč a rozbilo navazující import.
Profily exportu žijí v `state.data.jsonExports`; průvodce si z profilu dělá **kopii**
(včetně `keyOverrides` a `vynechane`), jinak by úprava v průvodci přepsala uložený profil.

**Číselníky mají jeden kanonický tvar:** `seznam.values` + `atribut.listId`. Hodnoty čti
**vždy** přes `attrSelectValues(a)` — nikdy si nesahej na `listId`/`values` sám. Starší data
nesla `selectListId` + `options` (kanban, filtry a export balíčku kvůli tomu vycházely
prázdné); `migrateSelectLists` v `mergeEmpty` je při načtení převede a starý tvar z dat
odstraní, `attrSelectValues` ho navíc snese jako záchytnou síť.

## Export datového modelu (`rsModel`, Nastavení → Model)
Ven jde **schéma, ne data** — typy, aspekty, atributy, číselníky a vazby. Osm formátů:
`model.md`, `openapi.yaml`, `schema.json`, `schema.xsd`, `model.sql`, `model.ttl`, `shapes.ttl`,
`model.xmi` (+ `README.md` v ZIPu).

Všechno stojí na jednom mezistupni: **`buildModelIR()`**. Generátory čtou **jen IR**, nikdy
`state.data` — když přidáváš formát, přidej ho do `MODEL_FORMATS` a ber IR. Když do modelu
přibude pojem, přidej ho do IR a promítni do všech generátorů, ne jen do toho svého.

### Výběr, co z modelu jde ven
Ven šel dřív vždycky celý model; kdo chtěl část, prořezával výstup ručně (hlášeno od
uživatele). Nově je výběr **jedna spára v IR**: `buildModelIR(vyber)` dostane množinu
`vynechane` s klíči `ty:` / `asp:` / `rt:` / `at:` — **táž adresace jako u exportu dat**.
Generátorů se to nedotklo ani jedním řádkem, a to je na tom to podstatné.

- **Prázdná množina znamená celý model**, takže bez výběru vyjde přesně to, co vycházelo
  dřív. Starší volání `buildModelIR()` jsou tím pádem v pořádku.
- **Klíče se přidělují před filtrem.** Kdyby se vynechaný atribut vůbec nepojmenoval,
  přepadla by přípona `_2` na jeho jmenovce a navazující import by se rozešel — týž důvod
  jako u `cfg.vynechane` v exportu dat.
- **Varování si atribut nese s sebou** (`__varovani`) a do `ir.warnings` se přelijí teprve
  po filtru. Hlásit chybějící číselník u atributu, který v exportu nebude, je šum.
- **Číselníky a soustavy tagů jsou závislost, ne volba** — zúží se na to, co zaškrtnuté
  atributy používají (stejné pravidlo jako `zavislostiModelu` u přenosu modelu). Proto
  u nich nejsou zaškrtávátka. Bez výběru se nefiltrují, aby se nezměnilo staré chování
  (a nezmizelo varování o nepoužitém číselníku).
- **Odkaz do prázdna nikdy nesmí zůstat.** Typ vazby, kterému na jednom konci nezůstal
  žádný typ, se zahodí (`modelWarnRelMimo`); vazební atribut mířící na vynechaný typ
  **zůstane**, ale `targetType` se uvolní na „cokoli" (`modelWarnCilMimo`). Zahodit
  atribut, který uživatel zaškrtnul, by bylo horší — a nechat v něm cizí identifikátor
  taky (týž kompromis jako v `balicekModelu`).
- **Výběr žije v paměti stránky** (`vyberExportuModelu`), ne v datech projektu ani
  v prohlížeči: je to volba toho, kdo zrovna exportuje. Do dat patří dál jen `baseIri`.
- **Přehled se nikdy nepřekresluje podle výběru.** Vynechaná položka v něm musí zůstat
  vidět, jinak by ji nešlo zaškrtnout zpátky (táž past jako u vynechaných polí v exportu
  dat). Překresluje se jen tělo `#mdl-export` (`prekresliExportModelu`) a tlačítka vše/nic
  si zaškrtávátka **dorovnají v DOM**.
- **Zaškrtávátko v `<summary>` musí na kliknutí zastavit probublání**, jinak se u toho
  rozbalí `<details>`. Ověřeno testem, ne odhadem.
- **Soubory do ZIPu se zaškrtávají vedle názvu formátu** (`formatyDoZipu`,
  `modelZipSoubory(ir,formaty)`); `README.md` jde do ZIPu vždycky a v tabulce uvádí **jen
  to, co v ZIPu je**. Změna zaškrtávátka formátu tělo **nepřekresluje** — přepíše jen počet
  v nadpisu a tlačítko na ZIP, jinak by umřelo ohnisko na zaškrtávátku.
- Po „Vybrat celý model" jde ohnisko na `#mdl-zip`: tlačítko resetu se tím samo zakáže,
  takže na něj fokus poslat nejde.

Ověřeno nad třemi variantami modelu (celý / bez typu / bez aspektu): 55 scénářů nad
rozhraním a **67 kontrol výstupů** — JSON Schema metaschématem i instancí, XSD kompilací
a dokumentem, OpenAPI i SQL rozřešením odkazů, OWL a SHACL parserem a vzájemnou kontrolou
(`sh:path`, `sh:targetClass`, `sh:in` musí existovat v ontologii), XMI rozřešením `idref`.
Hlavní riziko ořezu je **viselý odkaz**, a přesně na to ty kontroly jsou.

**Klíče se počítají přes `jsonSlug` + `jsonKey`**, tedy stejně jako u exportu dat. Tím
vygenerované OpenAPI a JSON Schema sedí na to, co vyleze z exportu dat — to je smysl celé
věci, neobcházej to vlastním sluggerem.

Modelovací rozhodnutí, která nejsou samozřejmá:
- **Aspekt je průřezový** → v SQL samostatná tabulka navázaná na `entita`, v JSON Schema
  `$defs` skládané přes `allOf` + `unevaluatedProperties:false`, v OWL/UML vlastní třída.
  Nikdy ne sloupce v tabulce typu — aspekt může viset na entitě libovolného typu.
- **Vlastnosti jsou v RDF vlastněné typem** (`ty.key+'_'+a.key`, aspekty `aspekt_…`). Kdyby
  dva typy se stejně pojmenovaným atributem sdílely jednu vlastnost, dva `rdfs:domain` by
  v OWL znamenaly **průnik**, ne sjednocení — sémanticky špatně. SHACL to zrcadlí v `sh:path`.
- **Prázdné `fromTypes`/`toTypes` znamená „cokoliv"**, ne „nic" — v IR se to rozvine na
  `types.slice()`. Platí i pro scope `from`/`to`.
- **SQL neumí scope vazby** → zapíše se komentářem na konec DDL (`modelSqlScopeNote`).
- **`entita` je společný předek ve všech třech světech**: tabulka v SQL, `:entita`
  s `rdfs:subClassOf` v OWL, třída s `uml:Generalization` v XMI. Sloupce drž shodné
  (`id`, `nazev`, `inbox`, `archiv`, `vytvoreno`, `zmeneno`), jinak se výstupy rozejdou.
- **Univerzální vazba se v XMI kreslí jednou** mezi `entita`—`entita`. Rozpis na dvojice typů
  je kartézský součin — osm typů = 64 asociací a nečitelný diagram.
- **Aspekt je v XSD `xs:group`** — tak se v XSD 1.0 skládá do typu, stejně jako ho JSON Schema
  skládá přes `allOf`. Modelový `schema.xsd` popisuje schéma; export dat si veze **vlastní,
  přesné** XSD pro to, co vyexportoval. Nezaměňuj je.

**OWL a SHACL musí popisovat tatáž data.** Hodnota číselníku je v OWL `skos:Concept`, takže
`sh:in` musí nést **IRI konceptů**, ne řetězce (jednou už si odporovaly a žádný dataset
nemohl projít oběma). Typ ber vždy přes `modelXsd(a)` — přepínač `owlDlDates` mění `xsd:date`
na `xsd:dateTime` a **musí** dopadnout na oba výstupy naráz. (`xsd:date` leží mimo datovou
mapu OWL 2 DL, HermiT ontologii s ním nenačte.)

**XMI je samonosné.** UML 2.1 zná jen `String`, `Boolean`, `Integer` a `UnlimitedNatural`,
takže `href` na `#Date` nebo `#Real` se nikde nerozřeší — primitivní typy si soubor definuje
jako vlastní `uml:PrimitiveType`. Konce asociací **vždy** s `lowerValue`/`upperValue`; bez
nich UML rozumí `1..1`, tedy povinnou vazbu. Stereotyp bez profilu jde jen přes
`xmi:Extension` pro EA.

`baseIri` je jediné nastavení modelu, které patří **do dat projektu**
(`state.data.settings.baseIri`) — všem, kdo model exportují, musí vyjít stejná IRI.

Varování (`ir.warnings`) nikdy neblokují export; jsou to místa, kde generátor musel něco
domyslet. Kolize klíčů hlídej **jen aspekt × typ** — kolize typ × typ žádná není, klíče se
v exportu dat počítají per kolekce.

Ověřování se nedělá od oka — každý formát projde nástrojem svého světa: `openapi.yaml`
validátorem OpenAPI 3.1, `schema.json` metaschématem draftu 2020-12 **a validací instancí**
(platná projde, chybějící povinný atribut / hodnota mimo číselník / neznámý klíč padnou),
`model.sql` parserem PostgreSQL, `.ttl` RDF parserem **a reálnou SHACL validací nad daty**,
`schema.xsd` validátorem XML Schema (libxml2) **a validací dokumentu proti němu** (platný projde,
neznámý prvek / chybějící `id` / hodnota mimo číselník / číslo textem / špatné datum / prohozené
pořadí padnou), `model.xmi` strukturní kontrolou XMI (jedinečná id, rozřešené odkazy, konce
asociací s typem i násobností) a GraphML kontrolou klíčů, id a koncových uzlů hran, k tomu
křížová kontrola OWL ↔ SHACL. Well-formed XML ani „vygenerovalo se to
a má to rozumnou délku“ **ověření nejsou** — na to se tu už jednou spolehlo a prošla kvůli
tomu neplatná YAML.

`toYaml` je vlastní — pozor na blokové uzly v poli (pomlčka nahrazuje odsazení prvního řádku), tam se to už
jednou rozbilo. **Import do Enterprise Architectu ověřený není.**

## Duplicity (`rsDupes`, Nastavení → Duplicity)
`findDuplicates` seskupuje podle `dupeKey` — volně (lowercase, bez diakritiky, sražené mezery)
nebo přesně. `dupeRows` staví porovnání: systémové údaje + **sjednocení atributů celé skupiny**
(`getAllAttrDefsForEntity` přes všechny entity), hodnoty přes `xlsxAttrVal`, řádky s rozdílem
dostanou `.dup-diff`.

**Slučuje se `bulkMerge` → `doMerge`, nikdy vlastní cestou** — jsou tam strategie konfliktů,
přesměrování příchozích vazeb i relačních atributů. `doMerge(ents,id,strategy,after)` má
nepovinné `after`: bez něj skočí na detail sloučené entity, s ním zůstaneš, kde jsi byl.

## Balíčky (package) — průvodce importem
`bulkExportPackage` → `buildPackageObj` a osmikrokový průvodce importem
(`renderPkgWizStep1`…`Step8`) s automatickým mapováním modelu (`autoMapModel`), detekcí
konfliktů (`findEntityConflicts`), **simulací** (`simulateImport`) a zálohou před importem
(`downloadBackupBeforeImport`). Import je destruktivní operace — zálohu ani simulaci
nevyřazuj.

**Entity si v balíčku nesou svoje `id`**, takže opakovaný import se pozná. `findEntityConflicts`
kromě kolize počítá i `diff` (podle názvů atributů, ne podle id — mapování je věc průvodce)
a z něj **výchozí akci**. Nikdy nedávej výchozí `newId` — přesně tím vznikaly duplikáty
při druhém importu.

**Výchozí akce se liší podle režimu**, protože easy krok s konflikty vůbec nezobrazuje
(`renderPkgWizStep6` se v něm přeskakuje) — tam tedy vyhrává balíček (`overwrite`), zatímco
v podrobném režimu, kde uživatel rozhoduje, je opatrnější `merge`. Identické entity se
přeskakují v obou — přepis týmiž hodnotami by jen zbytečně hnul `updatedAt` u všeho.

**Párování podle názvu** (`opts.byName`, jen podrobný režim) je pro balíčky z cizího projektu.
Konflikt pak nese `tgtId` **jiné než `srcId`** — `applyImport` proto cíl bere z `conf.tgtId`,
ne z `findEntity(srcE.id)`. Cíl, který si vzala shoda podle id, si nesmí vzít ještě shoda podle
názvu, a **dvojznačné názvy se nepárují vůbec** (radši nic než špatně).

Akce v `applyImport`: `merge` **doplňuje, nepřepisuje** (prázdné atributy, sjednocení aspektů
a vlastních atributů podle názvu, vazby se ve druhém průchodu deduplikují přes
`typVazby:cíl`), `overwrite` nahrazuje, `skip` přeskočí, `newId` založí kopii.

## Přetahování myší (`povolPretahovani`)
Jedna implementace pro záložky i pro seznamy v Nastavení. Prvku se předá skupina,
index, pole a co udělat po přesunu; `presunPolozku` řeší aritmetiku (pozor na to,
že odebráním prvku se indexy nad ním posunou — je to ověřené hrubou silou na všech
kombinacích do sedmi prvků).

**Přetahování je vždycky jen doplněk, nikdy jediná cesta.** Na dotyku ani z klávesnice
nefunguje, takže u každého přetahovatelného seznamu musí zůstat tlačítka ↑↓. Když
někde chybí, doplň je — ne naopak.

**Skupina brání přesunu mezi poli.** Záložka typu a záložka aspektu vypadají v jedné
liště stejně, ale pořadí se drží ve dvou různých polích; `dragover` mimo skupinu
proto vůbec nevolá `preventDefault`, takže puštění tam není možné.

U uložených pohledů se pracuje se **skutečným indexem v `savedViews`**, ne s pořadím
mezi záložkami — v poli jsou i nepřipnuté pohledy, které se v liště nezobrazují.

## Příručka se snímky (`dkm/prirucka/`)
`snimky.mjs` postaví ukázkový projekt proklikáním aplikace a pořídí všech 43 snímků;
každý ověří proti `data-scr`, takže snímek s nesedícím popiskem nevznikne.

**Skript zmrazuje čas i `Math.random`** (`ZMRAZENI`, přes `addInitScript`). Bez toho vyjde
po každém běhu jiných osmnáct snímků — mění se časová razítka a identifikátory entit,
protože `uid()` je skládá z `Date.now()` a `Math.random()`. Regenerace pak dělá binární
změny, které nic neříkají, a skutečnou změnu v nich není vidět. Kdyby snímky zase začaly
kolísat, hledej nový zdroj času nebo náhody, ne důvod, proč to nevadí.

Zmrazený okamžik je prosinec 2026 schválně — je to měsíc, ve kterém má ukázkový projekt
termín, takže snímek kalendáře není prázdný.

## Rozvržení přes celou šířku
`main` nemá `max-width` — obsah vždy využívá celou šířku okna, v každém motivu. Na
širokém okně se pole formuláře úprav skládají do sloupců (`.dsec-form`, mřížka
`auto-fill,minmax(22rem,1fr)`); textová pole, vazby, checklisty, tagy a ustanovení
zabírají celou řádku (`.fld-<typ>`). Pořadí v DOM se nemění, odečítač čte pole stejně.
Výběrová a textová pole bez vlastního stylu dostávají jednotný vzhled přes `:where(...)`
(nulová specifičnost — jakýkoli konkrétní styl má přednost). Kanban roztahuje sloupce
(`auto-fit`). Hlavička je přilepená jen na širším a vyšším okně.

## Nadpis detailu se nesmí smrsknout
`.dh` je `flex-wrap:wrap` a `.dt` v něm mělo `min-width:0`. Nadpis se tím smrskl na nejdelší
slovo, tlačítka akcí si vzala zbytek řádky a z „Alice Nováková (Osoba)" byl tři řádky vysoký
sloupeček. Nadpis má proto **vlastní minimum** (`flex:1 1 18rem;min-width:min(100%,18rem)`):
tlačítka se radši zalomí pod něj a pod 18rem šířky si nadpis vezme celou řádku sám.
`min-width:0` sem nepatří — nadpis se láme, netruncuje.

## Detail entity — dva sloupce a karty
Vlevo **co entita je** (atributy, objekty), vpravo **její okolí** v kartách
(`renderDetailTabs`): Vazby (a v ní i Odkazuje sem — je to týž vztah z opačné strany),
Strukturální pohled, Tagy, Komentáře. Pod oběma sloupci jeden řádek `.dmeta` s ID a časy.

**Karty nenahrazují nadpisy.** Každá sekce si uvnitř panelu nechává svoje `<h3>`, aby se
po detailu dalo dál pohybovat po nadpisech. Kdo přidá kartu, ať v ní nadpis nechá.

**Typ vazby je v kartě Vazby nadpis** (`h4.rgrp-l` pod `h3` sekce), ne popisek vedle
odznáčků. Vazeb v projektu přibývá a skupiny slité do odstavce textu se nedaly přečíst
(hlášeno od uživatele); nadpis je navíc zastávka při pohybu po nadpisech. **Směr nese
každý nadpis šipkou** — obě sekce jsou v jedné kartě pod sebou, takže bez ní nejde poznat,
na kterou stranu se dívám; odchozí typ vazby ji dřív jediný neměl. Dvojtečka na konci
popisku zmizela, nadpis ji nechce. Prohlížeč má vlastní kopii (`skupinaOdkazu`) — měň obě.
Strukturální pohled (`out-gl`) nadpisy **nemá** a mít nemá: je to strom libovolné hloubky,
úroveň nadpisu by v něm nic neznamenala.

**Titulek okna nese `getTitleWithType(e)`, ne `getTitle(e)`** — tedy totéž co nadpis
detailu. Dvě stejně pojmenované entity různých typů se jinak v liště prohlížeče, v přepínači
oken ani v historii nerozeznaly. Prohlížeč má vlastní kopii (jeden řádek v detailu šablony)
— měň obě.

**Počty patří do názvu karty** (`3→ 4←`, `2`). Schované sekce jinak není poznat, že vůbec
něco obsahují. Značka je jen pro oči (`aria-hidden`), odečítači se počty řeknou slovy
v `aria-label`.

**Pořadí sloupců rozhoduje i o čtení v jednom sloupci.** Pod 1200 px, v náhledu vedle
seznamu a v samostatném okně se sloupce poskládají pod sebe a jde **celý levý, pak celý
pravý** — prostřídat je nejde. Proto je vpravo i strom a metadata jsou až pod mřížkou;
kdyby zůstaly vlevo, četlo by se na notebooku „ID a datum" dřív než vazby.

Vybraná karta žije v `_detailTab` **mimo `state.view`** — `navigateTo` ho nahrazuje
výchozími hodnotami a přepnutá karta má přežít skok na jinou entitu. Do dat projektu
nepatří. Promítá se do identifikátoru obrazovky (`#scrdetent.rels`).

## Složený atribut (`type:'composed'`)
Hodnotu nemá — skládá ji `slozenyText(e,def,vlastnikId)` ze šablony `def.template`.
Jediný vstup do zobrazení je `hodnotaProZobrazeni(e,def)`; kdo sahá na hodnotu atributu
kvůli tomu, co uvidí člověk, má jít přes něj, ne přes `e.attributes[id]`.

- Placeholder je `((pole))`. Regulární výraz **nesmí pustit závorku dovnitř**, jinak si
  nerozumí s odkazem `[text](adresa)`.
- Nekvalifikovaný název se hledá nejdřív u vlastníka definice (`vlastnikAtributu`),
  pak kdekoli u entity; kvalifikovaně `((Zdroj / Atribut))`. Obojí hledá
  `najdiPoleProSlozeny(pole,k,vlastnikId)` — **jedna funkce**, protože totéž hledání
  potřebuje i skok přes vazbu, jen nad druhou entitou.
- **Skok přes vazbu `((Vazba -> Pole))`** (`rozdelPresVazbu` + `cileVazby` +
  `hodnotaPresVazbu`). Vlevo se bere **všechno, co se tak jmenuje**: vazební atribut, typ
  vazby (ven) i jeho opačné jméno (dovnitř) — táž sémantika jako filtr `type:` v bloku
  vazeb. Wiki zmínky **ne** (odkaz v textu je poznámka, ne vazba modelu — stejně jako
  u `sousedeEntity`). Víc cílů se spojí čárkou a shodné hodnoty se nezdvojují.
  **Jen jedno patro**: složený atribut na druhém konci se nevyhodnocuje, jinak se dvě
  entity odkazující se navzájem zacyklí. Lomítko tu použít nejde, to je kvalifikace
  uvnitř entity; proto šipka (`->` i `→`).
- **Prohlížeč má vlastní kopii `slozenyText`** a složené atributy počítá sám (na rozdíl
  od šablony detailu, kterou dostane předpočítanou). Když měníš pravidla dosazování,
  **projdi i šablonu prohlížeče** — jinak se soubor pro příjemce chová jinak než aplikace.
  Přesně proto tam skok přes vazbu musel být zvlášť.
- Sází se **jako víceřádkový Markdown**, tedy všude tam, kde se tak sází `textarea`
  (detail, md/html/docx export, prohlížeč). Přidáváš-li nový výstup, přidej obojí.
- **V datových exportech (JSON/XML) je** — vydává se vyhodnocená hodnota, protože přesně
  to má příjemce před očima a nic jiného o složeném atributu neví. Jediné místo, které to
  v exportu dělá, je `jsonHodnota(e,a)`; kdo v generátoru čte `e.attributes[a.id]` sám,
  počítaná pole zahodí (plán je vyhodnotí jako nevyplněná a vypustí). Ve schématu je
  `readOnly` plus `x-dkm-sablona`. Do `.dkmdata` a do balíčku se ukládá **šablona**,
  nikdy výsledek.
- **Metadata entity** (`META_POLE`) jsou poslední v pořadí hledání: atribut téhož jména
  vyhraje. Česká i anglická jména platí **vždycky**, nezávisle na `state.language` — šablona
  je v datech a cestuje balíčkem do projektu s druhým jazykem. Aliasy bez diakritiky jsou tam
  schválně; `klicPole` diakritiku nesráží, protože u názvů atributů by tím splynulo, co splynout
  nemá. Nové metadatum přidej **do obou kopií** `META_POLE` — aplikace i šablona prohlížeče.
- **Vazba se v šabloně sází jen názvem** (`hodnotaDoSablony`), bez typu v závorce. Jinde
  (`scalarValueStr`, `hodnotaJakoText`) typ v závorce zůstává — tam odlišuje dvě entity téhož
  jména, v šabloně by rozbil větu. Jsou to proto dvě funkce, ne jedna s přepínačem.
- **`rozborSablony` je jen pro editor.** Entita tam žádná není, takže hledá napříč celým
  modelem a vlastními atributy všech entit a rozlišuje „nenajde se" od „je jinde". Nikdy
  z něj nepočítej, co se vysází — na to je `slozenyText`.
- **„Je jinde" se rozpadlo na dvě hlášky**, protože ta původní lhala. Když pole leží na
  **jiném typu entity** a vlastník šablony je typ, hodnota tam nebude **nikdy** — hlásí se
  to zvlášť (`out.jinyTyp`) a rovnou s návrhem zápisu přes vazbu (`navrhVazbyMeziTypy`:
  vazební atribut mířící na ten typ, jinak přípustný typ vazby). `out.jinde` zůstalo tomu,
  co entita **mít může a nemusí** — aspekt nebo vlastní atribut. Uživatel na tom ztroskotal:
  „správně mě to upozorní, že se to vyplní jen u těch co to mají žadatel. Aaaaale ono nic."
  Hláška, která zní jako „někdy to vyjde" tam, kde to nevyjde nikdy, je horší než žádná.

## Filtr cíle vazebního atributu (`a.filtrCile`)
Druhá vrstva omezení cíle vedle `targetType`: pole pravidel **v témže tvaru**, jaký má
pravidlový filtr, vyhodnocené **týmž `evalRule`**. Druhý jazyk ani druhý vyhodnocovač se
nikam nepíše. Jediná spára do nabídky je `buildEntitySelector({pravidla})`; filtr se tam
pouští **jako poslední** síto, protože je nejdražší a ostatní před ním většinu entit odeberou.

- **Nabízejí se jen operátory, které jsou u chybějící hodnoty nepravdivé**
  (`OP_PROJDE_PRAZDNO`, `operatoryProCil`). Pravidlo **není** „jen kladné": `notEmpty` je
  bezpečný (prázdno není vyplněné), `empty` ne. Bez toho filtr místo omezení otevře vrata —
  „nemá Stav Uzavřeno" samo o sobě propustilo **devět entit z deseti**, protože poznámky
  ani číselníky atribut Stav nemají. Hranici hlídá `filtrcil/t1` nad **všemi** typy
  atributů; kdo přidá operátor, ať ho tím testem protáhne.
- **Nabídka polí je `cileProFiltrCile(targetType)`** — název entity, atributy cílového typu
  a atributy aspektů (ty visí na čemkoli). **Ne** systémová pole kolem zpětných odkazů:
  `getRelsTo` prochází celý projekt a nabídka se přefiltrovává po každém písmenu. **Ne**
  složené atributy: hodnotu nemají uloženou, takže by se pravidlo nikdy netrefilo (týž
  důvod, proč je nenabízí import z tabulky).
- **Editor pravidla je jeden** (`renderRuleRow(rule,idx,volby)`): bez `volby` se chová jako
  dřív (pokročilý filtr), s nimi bere jinou nabídku, jiné operátory a **překresluje sám
  sebe**, ne přes `render()` — celé Nastavení by jinak přeskočilo odrolování i ohnisko.
- **Hodnota, která filtru nevyhovuje, se nikdy nemaže** (`znackaMimoFiltr`), jen se označí
  ⚠ — týž vzor jako tag mimo soustavu a jako rozsah posuvníku. Filtr řídí nabídku, ne data.
  Zápis jinudy (import z tabulky, balíček, hromadná akce, sloučení z GitHubu) proto nic
  nezahazuje a sloučení se neblokuje vůbec.
- **Balíček pravidlo přemapuje, nebo zahodí** (krok 4b v `applyImport`, vedle `targetType`).
  Pravidlo nese `scopeId` i `attrId`, obojí dostane při zakládání nová id — táž past jako
  u `nazevZe`. Co se přeložit nedá, se zahodí a **spočítá** (`log.filtryCile`,
  `pkgRsltFiltryCile`); cizí identifikátor by filtroval naslepo, atribut bez filtru se
  chová jako dřív. **Do náhledu jde věta, ne číslo**: jestli se pravidlo přeloží, se pozná
  až z map id, které staví teprve `applyImport`, a chybné číslo v náhledu je horší než žádné.
- `filtrCile` je v **obou schématech** a kvůli němu musel do `dkmpkg-scheme.json` přibýt
  i `filtrPravidlo` — sdílené definice musí zůstat totožné.
- **Spojka je jen A** (`cilVyhovuje` = `every`), stejně jako v pokročilém filtru. OR by
  znamenal sáhnout na tvar pravidel, který sdílí uložené pohledy.

## Samočíslující číslo není další typ atributu
`a.autoInc` + `a.posledni` na definici atributu typu `number` — **ne nová položka
`ATYPES`**. Hodnota je dál obyčejné číslo, takže filtry, `opsForType`, řazení, tabulkový
export, SQL, JSON Schema, XSD, OWL ani XMI se nemusely dotknout; nový typ by znamenal
novou větev v každém z nich a první zapomenuté místo by tiše degradovalo. Liší se jedna
jediná věc: odkud se bere hodnota u nové entity.

- **`doplnAutoInc(e)` jen doplňuje prázdná pole** a je idempotentní, proto se volá
  v `renderEdit` při **každém** překreslení — jinak by se číslo nedoplnilo aspektu, který
  uživatel přidal až v editoru. Vyplněnou hodnotu nepřepisuje nikdy.
- **Čítač posouvá až `posunCitace(e)` ve `finishCommitEdit`**, ne předvyplnění. Zrušená
  editace tím číslo nespálí. Ruční **vyšší** hodnota čítač posune, nižší ho nesnižuje —
  jinak by další entita dostala obsazené číslo.
- **Píše se do živé definice**, takže přes `getAllAttrs(e)` (vrací skutečné `attr` objekty),
  **ne** přes `getAllAttrDefsForEntity` — ta vrací kopie a zápis by se zahodil.
- **Každá cesta, která zakládá entitu, musí číslo přidělit.** Dnes: editor, import z tabulky
  (sloupec vyhrává a posune čítač), rychlé založení z výběru entity, duplikát. **Duplikát
  musí číslo nejdřív zahodit** — kopie se stejným číslem je horší než žádné. `createInbox`
  typ nemá, takže se ho to netýká.
- **Import balíčku posune čítač podle naimportovaných entit** (na konci `applyImport`), jinak
  by další zakládaná entita rozdala číslo podruhé.
- **Při sloučení vyhrává maximum, ne vítěz střetu.** `MODELOVE_KOLEKCE` berou při kolizi
  celou moji kopii objektu, takže `posledni` od druhého člověka by zmizelo a čísla by se
  rozdala dvakrát. `slucProjekty` proto po sloučení modelu srovná `posledni` na maximum
  obou stran. **Základ se nepočítá** — když ho obě strany snížily, je to záměrný reset.
- **Žádná garance jedinečnosti to není** a nemá se tak prodávat: dvě okna založí entitu
  naráz a dostanou totéž číslo. Bez serveru to nejde; dokumentace to říká na rovinu.
- `autoInc` i `posledni` jsou v **obou schématech** (shodně) a v kap. 37.4.
- **Pole „Poslední přidělené" píše na `input`, ne na `change`.** `change` přijde teprve při
  opuštění pole; když se panel nastavení mezitím překreslí, zmizí pole z DOM a ručně zadané
  číslo se ztratí — čítač pak zůstal na nule a nová entita začala znovu od jedničky. Totéž
  platí pro rozsah posuvníku a pro každé další číselné pole v nastavení: **na `change` se
  v překreslovaném panelu spolehnout nedá.**
- **Rozepsaná nová entita čítač dožene.** `_autoIncDoplneno` (mapa mimo entitu, aby se
  nedostala do dat) si pamatuje, které číslo jsme doplnili my; když se mezitím změnilo
  `posledni`, `doplnAutoInc` **jen tohle naše** číslo přepíše. Ručně zadané zůstane a
  u uložené entity (`__draft` už není) se nepřepisuje nic — jinak by se při každém otevření
  editoru přečíslovala stará entita.

## Posuvník je typ, ne příznak — a proč zrovna on
`range` **je** položka v `ATYPES`, na rozdíl od samočíslování. Důvod je v zadávání: uživatel
si ho vybírá v nabídce typů a potřebuje v editoru táhlo, ne pole s číslem; příznak na `number`
by to schoval o patro níž. Aby se tím ale nerozmnožily větve, **hodnota zůstala obyčejné
číslo** a každé místo, které dřív testovalo `type==='number'`, se ptá přes `jeCiselnyTyp(tp)`.
Když přidáváš další číselný typ, projdi `jeCiselnyTyp` — je to ta jedna spára.

- **Rozsah drží definice**: `min`, `max`, `krok`, `jednotka`, všechno nepovinné. Čte se přes
  `rozsahMin/Max/Krok/Jednotka`, které mají výchozí 0 / 100 / 1 / prázdno, takže čerstvý
  atribut funguje bez nastavování a schéma nemusí nic vyžadovat.
- **Jednotka je popisek, ne data.** Je v tom, co čte člověk (`scalarValueStr`, a tím i detail,
  šablony, kopírování, Markdown, HTML, DOCX, PlantUML), a **není** v datových exportech
  (`xlsxAttrVal`, `jsonAttrValue`, SQL, XML) — tam patří číslo, se kterým se dá počítat.
- **Prázdná hodnota potřebuje tlačítko.** Táhlo vždycky někde stojí, „nevyplněno" vyjádřit
  neumí; proto je vedle něj `×`, které hodnotu smaže, a `<output>` s číslem, protože z táhla
  se přesná hodnota okem nepřečte.
- **V detailu je `<meter>` jen obrázek** — má `aria-hidden`, hodnotu nese text před ním.
  Kdyby ho odečítač četl taky, řekne číslo dvakrát.
- **Rozsah se nevynucuje zpětně.** Zúžení mezí dřív uložené hodnoty nepřepisuje; táhlo je
  ukáže na kraji, ale v datech zůstanou. Proto v JSON Schema rozsah tvrdíme jen u exportu
  modelu, ne u dat projektu.
- Prohlížeč má **vlastní kopii** `rozsah*` i větve v `renderAttrVal` — při změně chování
  posuvníku ho projdi taky.

## Checklist: řádky patří entitě, ne definici
`checklist` je další položka `ATYPES`, ale pozor na rozdíl proti `select` a `tags`: **nabídku
nedrží model**, celý seznam řádků je hodnota u entity (`[{text,hotovo}]`). Definice atributu
k němu nenese nic. Čte se **vždycky** přes `checklistRadky()`, která cizí data srovná do tvaru
— do souboru může sáhnout kdokoli a jeden řádek bez `text` by jinak shodil výpis.

- **Čtyři podoby hodnoty, každá na svém místě.** `checklistText()` jeden řádek (schránka,
  tabulky, PlantUML, složený atribut, generátor), `checklistOdrazky()` odrážky se znakem
  (šablona detailu, DOCX), `checklistMd()` seznam úkolů `- [x]` (Markdown dokument),
  `htmlAttrValue` vypnutá zaškrtávátka (HTML export a prohlížeč). **Tasklist jde jen do
  Markdownu**: žádný ze čtyř vykreslovačů `- [x]` neumí a v detailu by svítilo holé „[x]".
- **Zaškrtnutí v detailu je zápis do dat.** `renderAttrVal` dostane `volby.zapis` od
  `renderAttrRow` — jen ten ví, jestli jde o atribut typu, nebo o vlastní atribut entity.
  Zapisovač sahá na **živou** entitu (`findEntity`), kouká na `lzeMenit` a při odmítnutí se
  zaškrtávátko vrátí zpátky. Bez zapisovače (karta v seznamu, prohlížeč) je seznam jen ke
  čtení. Po zápisu se **nepřekresluje** — přepíše se jen počet a přeškrtnutí řádku, jinak by
  uživateli pod rukama skákala stránka.
- **Karta v seznamu dostane `volby.strucne`** a ukáže jen „2 z 5 hotovo“. Deset řádků v kartě
  by ze seznamu udělalo sloupec.
- **Editor řádků překresluje jen při přidání, smazání a přesunu**, text se ukládá na `input`.
  Překreslovat při psaní znamená ztratit ohnisko po každém písmenu.
- **V `hodnotaAtributu` je pole objektů `minItems: 1`.** Bez toho by prázdné pole sedělo
  zároveň na „pole řetězců“ i na „řádky checklistu“ a `oneOf` by ho zamítlo.
- Filtry mají dva vlastní operátory (`allDone`, `anyOpen`) a jsou v seznamu bez hodnoty
  v `opNeedsValue`. `_asStr` umí pole objektů s `text`, aby fungovalo `contains`.

## Ustanovení (`type:'ustanoveni'`, e-Sbírka)
Hodnota je objekt — zadání `{predpis:'číslo/rok',par,odst,pism,bod}` + výsledek načtení
(`citace, druh, nazev, zneni, klic, eli, text, cely, nacteno`). **Text se ukládá do dat**;
API se volá jen z editoru (sám po 0,9 s a tlačítkem), tlačítkem v detailu a z Nastavení → EG
(`rsEg`, cache podle zadání). **Hodnota bez textu se dotáhne sama** při zobrazení v detailu
(`_ustDotazeno`, jednou za načtení stránky) i při otevření editoru — jinak uložení před
doběhnutím načtení nechalo citaci bez druhu předpisu („§ 20 13/1997 Sb.“), hlášeno od uživatele. Změna zadání starý výsledek zahodí (`ustanoveniZadani`).
- Odkaz do Legislativního prohlížeče: adresa knihovny v `settings.legUrl` (Nastavení → EG,
  `rsEg`), `ustanoveniLegUrl` k ní doplní `pohled=ust&predpis=rok/číslo&ust=klic` (ostatní
  parametry pohledu zahodí, `repo` nechá). V `renderUstanoveni` stojí před citací s odkazem ELI;
  bez adresy nebo bez `klic` (nenačteno) se nezobrazí.
- Zdroj je SPARQL otevřených dat jako v `leg` (jen GET, bez klíče, viz `leg/CLAUDE.md`).
  Platné znění = poslední `má-znění` s datem ≤ dnes (data nesou i budoucí). Paragraf se hledá
  `REGEX(STR(?f),"/par_X(/|$)")` a pak se vezme ten, před kterým jsou jen části/hlavy/díly
  (ne stejně číslovaný v novelizačním článku).
- Skládání věty `slozUstanoveni`: návětí předků + text cíle + `Pokracovani_Text` předků;
  neoznačené pokračování se připojí k větě. Pozor: e-Sbírka věší společnou část za výčtem
  bodů **pod poslední bod**. Ověřováno naživo (128/2000 § 84, 500/2004 § 64 a § 100, 1/1993 čl. 1).
- Jednotné podoby: `ustanoveniText` (filtry přes `_asStr`, kopie, tabulky), `ustanoveniMd`,
  `ustanoveniHtml`. Offline prohlížeč typ nezná — `ustanoveniProProhlizec` ve `viewerData`
  ho převede na `textarea` s Markdownem (šablona prohlížeče se neměnila).

## RPP (`type:'rpp'`)
Hodnota `{druh,id,nazev}`, druhy v `RPP_DRUHY` (`agenda, ovm, kategorie, isvs, udaj, cinnost`);
název píše uživatel ručně. Odkaz `https://nastroje.egdilna.cz/rpp/?detail=<id>` skládá
`rppUrl` vždy s **plným identifikátorem** (`agenda/A1381`, `orgán-veřejné-moci/…`,
`kategorie-ovm/…`, `isvs/…`, `objekt-subjekt/…`) — krátké kódy sdílí v prohlížeči RPP jednu
tabulku a údaje krátký tvar nemají. Výjimka: činnost zadaná jen kódem (`CR12074`) jde holá,
plný tvar potřebuje i agendu (`A1086/CR12074` → `činnost/A1086/CR12074`). Text odkazu
`rppText` („Detail agendy A1381 Název“). Napojení na výstupy je totéž co u Ustanovení
(prohlížeč dostane Markdown přes `ustanoveniProProhlizec`).

## Skládaný název entity: kopie, ne nový druh názvu
`e.nazevZe` = id složeného atributu, ze kterého se skládá název. Záměrně **nejmenší možný
zásah**: název zůstává obyčejné `name` v datech a před uložením se do něj výsledek
**zkopíruje**. Odkazy, hledání, řazení, exporty, prohlížeč ani schéma hodnot o ničem vědět
nemusí — kdyby byl název počítaný „za běhu", musela by ho umět spočítat každá z těch cest.

- **Přepočítává se při každé změně, ne při změně zdrojů.** Posluchač visí na formuláři
  (`#efm`), ne na jednotlivých polích: vlastní atributy, checklist i aspekty mají svoje
  cesty zápisu a událost stejně probublá nahoru. Hlídat zdroje by znamenalo rozumět
  šabloně a první přehlédnutý případ (metapole, aspekt přidaný v editoru) by tiše nechal
  starý název.
- **Hlavní místo je typ, ne entita.** `ty.nazevZe` / `asp.nazevZe` platí pro všechny jejich
  entity; `e.nazevZe` je **přebití** a má tři stavy, každý jinak v datech: id atributu,
  **prázdný řetězec** („píšu si název sám", i když model skládá) a **chybějící klíč**
  („dědí se"). Rozlišuje je `typeof e.nazevZe==='string'`, ne pravdivost — nulová délka je
  platná volba. Rozbalovátko v editoru entity má proto hodnoty `__dedit` a `__vlastni`,
  které se do dat nikdy nezapíšou.
- **Jediný resolver je `nazevZeProEntitu(e)`** (entita → typ → aspekty v pořadí entity).
  Kdo se ptá na `e.nazevZe` přímo, zapomene na dědění — přesně na tom spadl živý přepočet
  v editoru.
- **Změna na typu přepíše existující entity hned** (`rsNazevZeFld` volá
  `prepocitejNazvyVsude()` a řekne kolik). Nechat ji platit až od příští editace vypadá
  jako že nastavení nefunguje.
- **Import balíčku musí `nazevZe` přemapovat** — je to odkaz na id atributu, a ten při
  zakládání typu dostane nové. U `reuse` se cizí volba **nevnucuje**, stejně jako šablona.
- **Když se název skládá, pole pro název se v editoru nekreslí** — je tam vypsaná hodnota
  (`#ent-name-text`). Pole se vrátí **jen** tehdy, když ze šablony nic nevychází: jinak by
  nová entita s prázdnými zdroji neměla kam dostat povinný název a `commitEdit` by zaostřoval
  do `#ent-name`, který neexistuje. Rozhoduje o tom `skladanyNazevKPouziti()` — **jedno
  pravidlo** sdílené s `prepocitejNazev`, ať se editor a zápis nerozejdou.
- **Psaní do pole Název se nepřepisuje** (`ev.target===nin`), jinak by uživateli mizelo
  písmeno po písmenu. Přepíše se až při uložení — to je i to, co si uživatel přál.
  Posluchač proto musí snést `nin===null`.
- **Zapisuje se na třech místech v cestě uložení**: `commitEdit` před kontrolou prázdného
  názvu (jinak by skládaný název neprošel), `finishCommitEdit` na začátku a **znovu po
  trojcestném sloučení** — sloučení mohlo přinést cizí hodnoty atributů.
- **Prázdný výsledek název nemaže.** Entita bez názvu je horší než název, který se zatím
  nepřepočítal.
- **Metapole `název` a `odkaz` se do skládaného názvu nedosazují** (`_skladamNazev`
  v `slozenyText`). Bez toho by si název při každém přepočtu přilepil svoji předchozí
  podobu a rostl donekonečna — a přepočítává se po každém stisku klávesy.
- **Mimo editor** `prepocitejNazvyVsude()`: hromadná akce (`bulkFinish`), import z tabulky,
  import balíčku, duplikát, rychlé založení z výběru entity a **načtení projektu**
  (`otevriVychoziZalozku` — jediné místo, kterým prochází soubor, schránka, GitHub i `?id=`;
  cizí soubor mohl někdo upravit ručně). Přeskakuje zamčené a **u každé přejmenované entity
  narovná wiki odkazy** — jinak by hromadná akce tiše rozbila `[[Název]]`. **Sloučení
  z GitHubu se nepřepočítává**: druhá strana ukládala svou kopii už s hotovým názvem
  a přepočet by po každém slučovacím cyklu označoval data jako změněná.
- **Výsledek bez písmene a číslice se nepoužije.** Šablona `((Datum)) — ((O čem))` dá
  u prázdné entity holé „—"; přepsat tím, co člověk napsal (rychlé založení, řádek importu
  bez hodnot), je horší než nechat název být. Kontrola je `/[\p{L}\p{N}]/u`, ne „neprázdný
  řetězec" — na to se při prvním testu narazilo.

## Poznámky z CriticMarkupu
`criticPoznamky(e)` sbírá `{>>…<<}` z textových atributů (stejná plocha jako wiki odkazy)
a plní blok na kartě Komentáře; do značky karty se počítají k uživatelským komentářům.
Skrytý atribut se přeskakuje — jeho obsah se nemá ukázat ani oklikou.
**V offline prohlížeči je karta jen z těchhle poznámek**; uživatelské komentáře se do
prohlížeče dál nedávají.

## Přepínače zobrazení u atributu
`hidden`, `copyable`, `highlight`, `hideEmpty` na definici atributu typu i aspektu. Mění
**jen zobrazení**, nikdy data — datové exporty (JSON, XML, tabulka, balíček) je ignorují.

- `nezakryte(seznam)` filtruje skryté, `atributyProZobrazeni(e)` řeší detail entity
  (skryté pryč, prázdné s `hideEmpty` pryč). Nové zobrazení atributů má jít přes ně.
- Dokumentový export má jedinou autoritu: `buildExportModel`. Dialogy jen nenabízejí,
  co by stejně nevypadlo.
- Do offline prohlížeče se skrytý atribut **nezapisuje vůbec** — `bezSkrytychAtributu()`
  v `viewerData` zahodí definici i hodnoty. Prohlížeč je soubor, který se posílá dál.
- Barvy zvýraznění drží tokeny `--zv`, `--zvt`, `--zvo` v každém motivu, v aplikaci
  i v šabloně prohlížeče. Nikdy natvrdo — v tmavém motivu by černý text na žluté chyběl.
- `scalarValueStr` je na úrovni souboru, protože ji potřebuje i tlačítko kopírování;
  dřív byla zanořená v exportním bloku.

## Wiki odkazy a přejmenování
Wiki odkaz `[[Název]]` míří na entitu **jménem**, ne identifikátorem — proto každé místo,
které umí entitu přejmenovat, musí zavolat `prejmenujWikiOdkazy(stary,novy)`. Dnes to jsou
`finishCommitEdit` (editor), `processTSVImport` (řádek s ID), `prepocitejNazvyVsude`
a `prepocitejNazvyOkoli`. Kdo přidá další cestu k přejmenování, musí ji přidat taky.

**Skládaný název se mění sám, takže „přejmenovat" neznamená jen editor.** Od zavedení skoku
přes vazbu (`((Vazba -> Pole))`) leží zdroj názvu klidně na **jiné entitě**, a uložení té
druhé proto musí přejmenovat sousedy: `prepocitejNazvyOkoli(id,vcetneSebe)` projde
`sousedeEntity(id)` (obousměrné vazby, wiki zmínky ne — dál než jedno patro skok nesahá),
přepočítá název, narovná odkazy a **nehýbe `updatedAt` ani u přejmenované entity**. Volá se
ze `finishCommitEdit`, `deleteEntity` (sousedy si bere **před** smazáním), `moveEntityKanban`
a ze zapisovače checklistu v detailu — tedy ze všech cest, které sahají na hodnotu mimo
hromadné akce (ty mají `prepocitejNazvyVsude`). Cena je jeden `getRelsTo` na uložení:
nad 1500 entitami 7 ms.

- Prochází se stejná plocha, jakou zná `getRelsTo`: atributy typu `text` a `textarea`
  z typu i z aspektu plus `customAttributes`. Navíc ale **i archivované entity a entita
  samotná** — odkaz má být správný i tam, kam se uživatel zrovna nedívá.
- **`updatedAt` cizích entit se nemění** (záměr, ne opomenutí): obsah zůstal týž a jedno
  přejmenování by jinak zaplavilo pohled Naposledy změněné.
- Název s `]` nebo zalomením řádku do `[[…]]` nejde; v tom případě se text nechá být
  a uživateli se to řekne, místo aby se z odkazů udělal nesmysl.
- Hlásí se přes `ohlasPrejmenovani()`, včetně varování, když nový název nosí i jiná entita.

## Navigace a adresa
`navigateTo` sestaví `state.view` a teprve pak mění `location.hash`; vlastní `hashchange`
pohled jen převezme z `_navPohled`, protože adresa nenese režim zobrazení, sekce, sloupce
ani vazbu na uložený pohled. `_navAdresa` drží adresu, kterou jsme nastavili sami: dokud
`location.hash` sedí na ni, je pohled hotový a nesmí se skládat z adresy znovu.

**Proč to tam je:** dvě `navigateTo` v jednom tiku pošlou dvě události `hashchange`, ale
`_navPohled` si předá jen ta první — ta druhá pohled dřív složila z adresy a zobrazení
zahodila. Kdo přidává navigaci, nemusí na pořadí myslet, ale ani jedno z toho nemá obcházet
přímým zápisem do `location.hash`.

## Import balíčku: co se z entity a z definice atributu přenáší
**Definice atributu se kopíruje celá** (`novyAtributZBalicku`), jen s novým id. Dřív se
opisovalo `name`, `type`, číselník a `multi` — a všechno ostatní tiše mizelo: `template`
složeného atributu, `targetType` vazebního, `required`, `showInList`, `jsonKey` a všechny
čtyři přepínače zobrazení. Vyjmenovaný seznam nikdo při přidání dalšího pole nerozšíří,
proto se kopíruje všechno a **odmapovává se jen to, co ukazuje ven**:

- `listId`/`selectListId` a `tagSetId` se přeloží hned; co se přeložit nedá (přeskočený
  číselník), se **zahodí** — cizí identifikátor v atributu je horší než žádný.
- `targetType` míří na typ entity a ty vznikají v témže kroku, takže se dorovnává až
  v **kroku 4b**, po krocích 3 a 4. Stejný důvod jako u kroku 3b u typů vazeb.

**Komentáře a objekty entity balíček nese** (jsou v jeho schématu) a import je musí předat —
dřív se v `applyImport` tiše zahazovaly, takže přenesená entita přišla o diskusi i o připojené
texty. Při `merge` je doplňuje `doplnPodleId`: rozlišují se podle id z balíčku, takže opakovaný
import nic nezdvojí.

Krok 7 (náhled) a krok 8 (výsledek) musí hlásit **všechno, co import založí** — soustavy tagů
a sloučené entity v nich chyběly, přestože `applyImport` obojí počítá. Kdo přidá do `log`
další položku, ať ji přidá i do obou výpisů a do `simulateImport`.

## Model v balíčku: typy vazeb
`orezProjekt` sbíral `usedRT` **až z vazeb po ořezu**, takže typ vazby cestoval jen tehdy,
když ho použila vazba, která zůstala uvnitř výřezu. Entity bez vazeb nepřenesly nic a
s ořezanou vazbou zmizel i její typ — v cíli se pak nedalo modelovat dál.

Nově `rtProVyrez`: typ vazby jde do balíčku, když je **použitý**, nebo když je mezi
vyvezenými typy **použitelný** (`isRelApplicable`; prázdné `fromTypes`/`toTypes` znamená
„cokoli", takže univerzální jedou vždycky).

**Omezení se doplňují až po založení typů entit** (krok 3b v `applyImport`). Typy vazeb
vznikají dřív než typy entit, takže při jejich zakládání `fromTypes`/`toTypes` neměly na co
ukazovat a „konkrétní" typ vazby zůstal bez omezení, tedy volný mezi čímkoli. Kdo sáhne
na pořadí kroků v `applyImport`, ať na tenhle druhý průchod nezapomene.

## Rozšíření rozsahu o sousedy
`sousedeEntity(id)` je jediný zdroj — `getLinksFrom` + `getRelsTo` bez `kind==='wikilink'`.
Vazba přes atribut typu `relation` je pro model plnohodnotná vazba, takže do sousedů patří
stejně jako klasická, a to **v obou směrech**. Nikdy nepočítej sousedy z `e.relations` —
přesně tím se roky natahovala jen půlka okolí, zatímco `orezProjekt` pak hodnoty vazebních
atributů mimo výřez ještě zahodil.

Wiki zmínky se schválně **nepočítají**: odkaz v textu je poznámka, ne vazba modelu, a přes
zmínky by se do balíčku natáhlo půl projektu.

Komponenta je průchod do šířky s frontou a množinou hotových — každá entita se řeší jednou.

## Výchozí záložka při načtení projektu
Načtení projektu (soubor, schránka, GitHub, `?id=`, `?open=`) končí voláním
`otevriVychoziZalozku()`, ne tvrdým `state.view={tab:'inbox'}`. Kdo přidá další cestu
k načtení projektu, ať to udělá stejně.

**Proč to nešlo přes `bootstrap`:** ten o výchozí záložce rozhoduje dřív, než
`autoLoadFromUrlParams()` stihne data stáhnout — v ten okamžik žádné záložky nejsou.
Načtení pak pohled beztak přepsalo na Inbox, takže označení „Otevírat na této" se
při načtení z adresy nikdy neuplatnilo.

**Adresa má přednost.** Když `location.hash` na něco v načtených datech ukazuje
(`cilAdresyPlati`), vyhraje — sdílený odkaz `…#entity/e2` musí skončit na té entitě.
Zastaralý cíl z předchozího projektu se ignoruje a otevře se výchozí záložka.

## Dva lidé na jednom souboru: sloučení místo přepsání
**Celý mechanismus je rozepsaný v `dkm/dkm-sync-cs.md` a `dkm/dkm-sync-en.md`** — formát
`dkmdata`, pravidla sloučení po úrovních, pseudokód, osm invariantů, šestnáct testovacích
scénářů a zadání pro AI, která má totéž postavit nad `dkmdata` jinde. Když měníš slučování,
uprav **oba** dokumenty; zdejší sekce zůstává krátkým výtahem.

`saveToGitHub` posílá **`state.ghSha`, tedy verzi, ze které jsme vyšli** — ne tu nejčerstvější.
Právě tím GitHub pozná cizí zápis a odmítne ho (409, u chybějící sha 422). Dřív se sha načítala
těsně před zápisem, takže se ta ochrana zahazovala a poslední uložení tiše přepsalo cizí práci.
**Nikdy si sha nenačítej znovu jen proto, aby zápis prošel** — tím se celá věc vypne.

Konflikt řeší `slucSVzdalenym` + `slucProjekty` (trojcestně: základ = `state.baseline`, moje =
`state.data`, jejich = stažený soubor) a zápis se zkusí znovu, nejvýš třikrát.

- **Po sloučení je novým základem `jejich`**, protože na ně ukazuje `ghSha`. Kdyby se sem
  dosadila sloučená data, další ukládání by počítalo rozdíl špatně.
- **Bez základu se slučuje proti prázdnému projektu** — ze sloučení se tím stane sjednocení,
  ve kterém při střetu vyhraje ukládající a nic cizího se nesmaže. Proto tu není žádný dialog
  „přepsat / načíst": sem chodí i automatické ukládání a to nesmí nic blokovat.
- **Vazba se pozná dvojicí `(relationTypeId, targetId)`**, ne svým `id` — to má každý klient
  vlastní. Bez toho by se dvě různé nové vazby téže entity hlásily jako spor.
- **Smazat smí jen ten, koho se druhý nedotkl.** `slucPodleId` proto nepočítá členství přes
  `clenstvi`: u pojmenovaných prvků je navíc vidět, jestli je druhá strana změnila, a úprava
  přebíjí smazání. Opačné pořadí by zahodilo cizí práci.
- **Po sloučení běží `uklidOdkazy`** — vazba na entitu, kterou druhý smazal, nesmí zůstat.
- **Spor a oživená entita jdou do banneru, ne do toastu.** Hned po sloučení přijde hláška
  o úspěšném uložení a toast by ten první překryla — přitom je to jediná zpráva o tom, že
  něčí změna ustoupila.

**Otevřený editor je taky odložená kopie.** `state.view.editZaklad` drží stav při otevření
a `finishCommitEdit` slučuje trojcestně i tam; bez toho by rozepsaná kopie přepsala všechno,
co se mezitím sloučilo. Kdo sáhne na zakládání kopie v `renderEdit`, ať základ nastaví taky.

**Sloučit je čtení, ne zápis.** `slucitZGithubu` (tlačítko `b-sync` vedle Uložit, taky
v paletě) stáhne a sloučí, ale **neukládá** — co jde ven, si má uživatel říct sám. Proto
stojí vedle Načíst a Uložit, ne mezi exporty. Když se `sha` nezměnila, `slucSVzdalenym`
rovnou skončí hláškou „nic nového"; bez toho by opakovaný stisk pokaždé hlásil sloučení.

**Zápis nad 1 MB jde přes Git Data API** (`ghUlozitVelke`: blob → `git/trees` s `base_tree`
→ `git/commits` → `PATCH git/refs/heads/{větev}`), Contents `PUT` zůstává malým uložením;
hranice je `GH_MEZ_VELKEHO`. Větev se zjistí z repozitáře (`ghVychoziVetev`, pamatuje se per
repozitář) — cesta k projektu ji nenese. **Ochranu proti přepsání musí ta cesta udělat sama**,
protože Git Data API nemá kam poslat `sha`: porovná se sha souboru (`ghShaSouboru`) s tou, ze
které jsme vyšli, a větev se posune **bez `force`**, takže cizí commit mezitím skončí na 422.
Obojí vrací `{__konflikt:true}`, tedy týž tvar jako 409/422 z Contents API — smyčka
„stáhni, sluč, zkus znovu" je proto na obě cesty jedna a o velkou cestu neví.
**Prázdný repozitář větev nemá**: commit se pak skládá bez rodiče, strom bez `base_tree`
a větev se `POST git/refs` zakládá. Bez toho skončí první uložení velkého projektu do
čerstvého repozitáře na 404 (ověřeno scénářem G v `velke/t1.mjs`).
Base64 se dělá **po blocích** (`bytyDoBase64` / `base64DoBytu` nad `TextEncoder`em
a `TextDecoder`em); `btoa(unescape(encodeURIComponent(…)))` nad megabajty vyrábí obří
mezikopie, a totéž platí pro `decodeURIComponent(escape(atob(…)))` při čtení.

`zkontrolujVzdalene` se ptá jen na **poslední commit** (ne na obsah) a jen když je okno vidět.
Tempo je adaptivní: `GH_KONTROLA_CILA_MS` (20 s) při práci, `GH_KONTROLA_KLID_MS` (120 s)
v klidu; přepíná to `ghPosledniCinnost`. Ani to rychlé tempo není drahé — 180 dotazů za hodinu
proti limitu 5000.

## GitLab vedle GitHubu
O poskytovateli rozhoduje **tvar cesty** v `state.data.ghPath`: obsahuje-li `/-/`, je to GitLab
(`server/skupina/…/projekt/-/cesta`, server lze vynechat = gitlab.com, z vložené adresy
`…/-/blob/větev/…` se vezme i větev). `parseGhPath` je rozcestník a GitLab vrací objekt
s `druh:'gitlab'`. Názvy `ghPath`, `ghSha`, `saveToGitHub` zůstaly — přejmenovávat je by
rozbilo data i půl souboru; uvnitř se větví na nízké úrovni:
`ghNactiSoubor` / `ghShaSouboru` / `ghPosledniCommitZeSite` / `doPut` v `saveToGitHub` →
`glNactiSoubor` / `glShaSouboru` / `glPosledniCommit` / `glUlozit`. Smyčka „konflikt →
sloučit → znovu", autosave, kontrola cizích commitů i `?id=` se tím o GitLab starat nemusí.

- **Zápis jde vždy přes Commits API** (`repository/commits`), malý i velký jednou cestou;
  čtení přes `repository/files` (bez meze 1 MB), záložně `…/raw`.
- **Ochranu proti přepsání nese `last_commit_id`** — u GitLabu drží `state.ghSha` právě ten,
  ne sha blobu. GitLab na nesedící commit i na „soubor už existuje" odpoví 400; podle textu
  se to nerozlišuje, `glUlozit` při 400 porovná skutečný `last_commit_id` a vrátí
  `{__konflikt:true}`. **Nikdy si ho nedotahuj čerstvý jen proto, aby zápis prošel.**
- **Token je per server** (`glToken(host)`), kontrola „je nastaveno" jde vždy přes
  `repoToken(parsed)` / `repoPripraveno(cesta)`, ne přes `ghToken()`.
- **Selhaný `fetch` diagnostikuje `glDiagnozaFetch`**: smíšený obsah (http server z https
  stránky) a povolení Chrome „Místní síť“ (`permissions.query({name:'local-network-access'})`,
  Chrome 142+). Odmítnuté povolení vypadá přesně jako CORS a liší se stroj od stroje — jeden
  kolega na téže síti jede, druhý ne (hlášeno od uživatele). Zbytek (firemní CA, DNS, VPN)
  stránka nepozná, proto hláška radí otevřít `…/api/v4/version` přímo.
- **U vlastního serveru (ne gitlab.com) je výrazný rámeček** `glUpozorneniMistniSit` —
  v Nastavení → GitHub / GitLab (řídí se polem Server) i v dialogu tokenu z odkazu `?id=`.
  Ukazuje živý stav povolení, postup a tlačítko **Vyzkoušet spojení**: skutečný požadavek na
  `/api/v4/version` vyvolá dotaz Chrome. Odpověď s HTTP stavem (i 401) = spojení funguje.
- Ověřeno simulovaným GitLabem v Playwrightu (založení souboru, načtení, cizí commit →
  400 → sloučení → nové uložení). Proti živé instanci ověřené není.

## Sloučení běží samo; ptát se je výjimka
Cizí commit se **slučuje automaticky** (`automatickeSlouceni` → `slucSVzdalenym(parsed,{tiche:true})`).
Dřív místo toho vyskočila cedulka „Na GitHubu je novější verze — Sloučit?". Když druhý člověk
jede s automatickým ukládáním, commituje každých pár vteřin a ta cedulka visela na obrazovce
pořád. **Otázka, na kterou se vždycky odpovídá stejně, není otázka.**

Ptát se nemá proč: sloučení nikdy nesebere rozdělanou práci, jen přidává. Kdo sem sahá, ať
drží tohle rozdělení:

- **Nic rozdělaného (`!state.dirty && !state.view.edit`) → převzít `jejich` vcelku.** Spor tam
  nemůže vzniknout, takže se nesmí ozvat vůbec nic. Je to ten nejčastější případ: jeden čte,
  druhý píše.
- **Běžný průběh tiše.** `ohlasSlouceni(z,tiche)` v tichém režimu **netoastuje**; jediná stopa
  je `zapisStopu` — tlačítko `b-sync` blikne (`sync-bliklo`) a popisek nese „Naposledy sloučeno".
  Popisek se skládá v překreslení hlavičky z `data-title-zaklad`, **ne přičítáním** — jinak by
  s každým sloučením narostl o další větu.
- **Spor a oživená entita se hlásí vždycky**, i tiše. Tam něco ustoupilo a to je jediná
  informace, kterou je opravdu třeba přečíst → banner, ne toast.
- **Odkládá se jen to, co by překáželo.** Otevřený dialog → `slucPoDialogu` a dožene se to
  v `closeDialog` (`dokonciOdlozeneSlouceni`). Otevřený editor překážka není: slučuje se,
  ale nepřekresluje.
- **Jediná otázka, která zbyla, je `jinyProjekt`** — soubor bez jediného společného ID entity.
  Sloučení by dva nesouvisející projekty slilo dohromady. Ručně spuštěné sloučení se neptá,
  to si uživatel řekl sám.
- **Vlastní commit se nesmí tvářit jako cizí.** `saveToGitHub` bere sha commitu rovnou
  z odpovědi (`result.commit.sha`); doptávání přes `ghZapamatujCommit()` je jen záloha.
  Bez toho stihne kontrola proběhnout dřív a aplikace se sloučí sama se sebou.
- **`ghSha` přežívá obnovení stránky** (je v `sessionStorage` vedle dat). Bez ní by první
  uložení po F5 narazilo naslepo na cizí zápis.

## Přenos modelu: balíček bez entit
`.dkmpkg` uměl model nést odjakživa — ale jen ten, který si vyžádaly vyvezené entity
(`orezProjekt` ho odvozuje od nich a prázdný výběr export odmítá). Model-first cesta je
v Nastavení → Model, sekce `#mdl-prenos`, a končí týmž souborem: `kind:'model'`,
`entities: []`. **Druhý formát sem nepiš** — import je odladěný a zvládne to beze změny.

- **Číselníky a soustavy tagů se přibírají samy** (`zavislostiModelu`). Jsou to listy
  stromu, nic dalšího netáhnou, a bez nich je atribut rozbitý — proto `disabled`
  zaškrtávátko, ne volba. Ručně přidat se dá (`seznamyNavic`, `tagyNavic`): use case
  „chci poslat jen doplněné hodnoty do seznamu, co v cíli už je".
- **Typy se nepřibírají nikdy.** Řetězily by se přes `targetType` a `fromTypes`/`toTypes`
  a z jednoho typu by byl celý model. Místo toho `zavislostiModelu().chybi` (Map
  typId → důvody) a rámeček, ve kterém se zaškrtnou.
- **Co se nevzalo, se v `balicekModelu` ořízne, ne ponechá.** Odkaz ven z balíčku by
  v cíli ukazoval do prázdna. Pozor na význam: prázdné `fromTypes`/`toTypes` znamená
  „cokoli", takže **ořez vazbu rozšíří**. Proto to varování v UI; přepisovat kvůli tomu
  `scope` by byla tichá změna dat.
- **Import balíčku bez entit** (`jeBalicekModelu`) jede vždycky podrobně a přeskakuje krok
  s konflikty. Rychlý režim páruje podle názvu a neptá se — u modelu by tiše slil dva
  různé typy téhož jména.
- **Sekce se překresluje sama sebou** (`prekresliPrenosModelu`), ne přes `render()`:
  celé Nastavení by přeskočilo odrolování i ohnisko.

## Komentář je markdownové pole jako každé jiné
Vykresloval se přes `renderMD` odjakživa (wiki odkazy i CriticMarkup), ale psalo se do něj
naslepo — `pripojZkratkyMd` na něm nevisel. Teď visí na `#cmt-new` i na `.cmt-edit-ta`;
kdo přidá další místo, kde se píše Markdown, ať ho tam přidá taky, i s řádkem nápovědy
(`mdZkratkyStrucne`).

Pořadí posluchačů na `#cmt-new` je záměrné: `pripojZkratkyMd` se pověsí **první** a nehodící
se klávesy pouští dál, takže Ctrl+Enter (odeslat) i po něm funguje. Ctrl+K se v poli chytí
dřív než globální „skoč do hledání", protože posluchač pole je v cílové fázi.

**Odkaz v komentáři je odkaz jako každý jiný.** `getRelsTo` prochází i `e.comments`
(`kind:'wikilink'`, `scopeLabel:'💬'`) a `prejmenujWikiOdkazy` přepisuje `c.content`.
Bez toho odkaz vedl jen jedním směrem — vykreslil se, ale cíl o něm nevěděl — a přejmenování
nechalo v diskusi viset rozbitý `[[Starý název]]`. U komentářů se dává **jeden řádek na
entitu** (`some`, ne `forEach`): atributy mají každý svoje jméno, u komentářů by to byly dva
stejné řádky.

## Složený atribut se nikam neukládá
`hodnotaProZobrazeni` (detail), `tableCellValue` (tabulka) i `jsonHodnota` (datový
export JSON/XML) volají **tentýž** `slozenyText(e,def,vlastnikAtributu(e,def))` — hodnota
vzniká při každém vykreslení ze šablony, do `e.attributes` se nepíše nikdy. **Nedělej na to „přepočítat"**: nemá to
co přepočítat a tlačítko by jen zakrylo skutečnou příčinu (chybějící zdrojová hodnota).
Kdo přidá další místo, kde se atribut zobrazuje, ať jde taky přes `hodnotaProZobrazeni`,
ne přes `e.attributes[id]`.

**Kdo čte hodnotu atributu pro zobrazení, ať jde přes `hodnotaProZobrazeni`.** Na tohle se
už jednou naletělo: `collectCardAttrs` (atributy s `showInList` na kartě v seznamu) četl
`e.attributes[a.id]` syrově, takže karta u složeného atributu hlásila „Nevyplněno", přestože
detail tutéž hodnotu ukazoval správně. Nejvíc to bylo vidět po importu z tabulky, kde složený
sloupec v datech schválně není.

Import TSV proto do složeného atributu **nezapisuje** (`resolveAttrZapis`) a sloupec, který
na něj míří, hlásí jako nenaimportovaný. Dřív se do něj hodnota uložila a tiše ležela
v datech, protože ji nikdo nečte.

## Zámek entity: jedna brána, ne dvacet záplat
`e.locked` v datech, `lzeMenit(e)` jako brána. **Nová cesta zápisu musí projít přes ni** —
stačí jedno zapomenuté místo a zámek je k ničemu. Proto se nezamykají jen tlačítka, ale
i funkce, do kterých se dá dostat jinudy: `commitEdit`, `deleteEntity`, `openAddRelDialog`,
`moveEntityKanban`, import z tabulky i z balíčku.

- **Hromadné akce se filtrují na jednom místě** (`runBulkAction` + `BULK_ZAPISUJE`), ne
  v jednotlivých `bulk*` funkcích. `export` a `ai` ve výčtu schválně nejsou — jen čtou.
  `unlock` taky ne, jinak by se neměl čeho chytit.
- `locked` **je ve `SKALARY_ENTITY`**, takže se slučuje jako ostatní vlastnosti. Bez toho
  by zámek od druhého člověka při sloučení zmizel.
- **Zamknutí nemění `updatedAt`.** Není to změna obsahu a nemá entitu vystrkovat nahoru
  v Naposledy změněných; `bulkSimple(…,bezData)` je právě na to.
- **Co zámek nezastaví: komentáře, opravu wiki odkazů, úklid vazeb a sloučení z GitHubu.**
  To poslední je důležité: slučování není uživatelská akce, a kdyby ho zámek blokoval,
  obě kopie souboru by se trvale rozešly.
- U zamčené entity se tlačítko Upravit **nekreslí**. Zakázané tlačítko, na které se dá
  klikat jen proto, aby řeklo ne, je horší než žádné.

## Připnutí entity: pořadí, ne obsah
`e.pinned` a jediné místo, kde se projeví, je **`serazPripnute()`** — stabilní rozdělení
„připnuté dopředu". Volá ho `getList()` (a z něj žijí seznam, sekce, kanban, kalendář
i časová osa) a `tableSortList()` (řazení tabulky klikem na hlavičku si seznam přerovnává
samo, takže si připnuté musí vrátit nahoru taky). Kdo přidá další řazení seznamu entit,
ať ho tudy protáhne.

- **Řadí se před ořezem** u záložky Naposledy změněné. Opačné pořadí by znamenalo, že
  připnutá entita vypadne právě tím, že má být nahoře.
- **Zámek připnutí nebrání** a `pin`/`unpin` proto **nejsou v `BULK_ZAPISUJE`**. Zámek
  chrání obsah; připínáček je štítek na regálu, stejně jako samo zamykání.
- **`updatedAt` se nemění** (`bulkSimple(…,bezData)`), ze stejného důvodu jako u zámku.
- `pinned` je ve `SKALARY_ENTITY`, v `diffEntityFields` i v obou schématech. `locked` tam
  patří taky — v diffu chyběl.
- **Data se nikdy nepřerovnávají.** `state.data.entities` zůstává, jak je; řadí se až to,
  co je vidět.

## Emotikona v nadpisu není ozdoba
`appendEntityLabel` stavěla ikonu typu jako `aria-hidden`. Oko ji v nadpisu entity vidělo,
odečítač o ní mlčel — a kdo se po seznamu pohybuje po nadpisech, slyšel jen holé jméno.
Hlásilo se to opakovaně jako „emotikona se v nadpisu neobjevuje" a pokaždé se to zavřelo
tím, že na snímku obrazovky tam je. **Nebyla to chyba vykreslení, ale chyba přístupného
názvu.** `aria-hidden` se tam proto vracet nesmí.

- Emotikony stavu přidává `emotikonyStavu(e)` (📌 připnuto, 🔒 zamčeno) a nasazují se
  přes `appendEntityLabel(el,e,fallback,{stavy:true})`. Jdou **dovnitř odkazu**, aby byly
  součástí jeho přístupného názvu, ne vedle něj.
- `{stavy:true}` má **pět míst se seznamem entit**: karta, řádek tabulky, karta kanbanu,
  položka časové osy, štítek v kalendáři — plus nadpis detailu. Jinde (vazební odznáčky,
  komentáře, duplicity, nabídka wiki odkazů) ne: tam je to cizí entita v cizím kontextu
  a připínáček by jen šuměl.
- Odznaky **Připnuto** a **Zamčeno** zůstávají vedle nadpisu i tak. Nejsou duplicita:
  nadpis se čte při pohybu po nadpisech, odznaky až při čtení karty.
- Prohlížeč má vlastní kopii obojího (`jePripnuta`, `emotikonyStavu`, `serazPripnute`
  v šabloně). Když měníš jedno, projdi druhé.

## J a K po seznamu: ohnisko, ne vlastní výběr
`skocVSeznamu(smer)` **jen přesune ohnisko** na odkaz s názvem další entity (`.ecard`
i `.tv-row`, v obou je to první `a[href^="#entity/"]`). Nezavádí se žádný „vybraný
řádek" — Enter tím pádem entitu otevře sám, odečítač ji přečte, a nevzniká druhý pojem
výběru vedle zaškrtávátek u hromadných akcí.

**Šipky na tohle schválně nejsou**: v režimu prohlížení si je bere odečítač obrazovky
a brát mu je by rozbilo čtení stránky. Na kraji se seznam **nepřetáčí** — skok z konce
na začátek je u dlouhého seznamu spíš nehoda než záměr.

## Šablona detailu: jeden engine, čtyři výstupy
`ty.sablonaDetailu` a `asp.sablonaDetailu`. Prázdná = výchozí vzhled; **nic se negeneruje
dopředu**, kdo šablonu chce, poskládá si ji od nuly.

- **Engine běží před `renderMD` a vyrábí obyčejný Markdown.** `renderMD` nikdy neuvidí
  blok `dkm:`. Právě proto umí týž výstup obsloužit obrazovku, statický prohlížeč
  i dokumentový export. Kdyby vyráběl DOM, zůstalo by to navždy jen na obrazovce.
- **Pole `((…))` řeší `slozenyText`, ne druhý parser.** Platí to i uvnitř `item:` v bloku
  vazeb — tam se jen vymění entita, pravidla zůstávají. Metapole přibylo jedno:
  `((odkaz))` / `((link))` je odkaz na entitu **podle id**, ne přes `[[Název]]`.
- **Hodnota v šabloně je klikací, ve složeném atributu ne.** `hodnotaDoSablony(attr,v,odkazy)`
  a `def.odkazy`: s příznakem jdou tagy jako `[tag](#tag/soustava/tag)` (`tagyDoMarkdownu`)
  a vazby jako `[ikona Název](#entity/id)`. Příznak nesou **jen** syntetické `def`y enginu
  (`__sab`, `__sl`, `__blok`); složený atribut a generátor textu ho nemají schválně —
  tam vzniká hodnota, respektive soubor, ve kterém by odkaz do aplikace nikam nevedl.
- **Syntaxe bloků a parametrů je anglicky**, názvy věcí z modelu zůstávají, jak je napsal
  uživatel. Šablona leží v datech a cestuje balíčkem do projektu, který může běžet
  v druhém jazyce — klíčová slova proto musí být jedna, ne dvoje. Metapole jsou
  dvojjazyčná dál, to pravidlo tu platilo už předtím.
- **Engine vrací dvojici: Markdown a soupis spotřebovaného.** Odečítá se **typ vazby
  a směr**, ne celá karta — klíče jsou ty samé, podle kterých karta Vazby odjakživa
  seskupuje (`a:`/`r:`/`w:`). Vypsání jednoho typu vazby v těle tedy ostatní neschová.
  Co šablona nevzala, zůstane vpravo; nedá se tím nic ztratit.
- **Nadpis musí stát ve vlastním bloku** (`oddelNadpisy` na konci `vykresliSablonu`).
  Všechny čtyři renderery si dokument nejdřív rozdělí prázdnými řádky, takže nadpis
  uprostřed bloku jim propadne — v DOCX by se `### Něco` vysázelo doslova. Engine proto
  vyrábí Markdown, který tu past nemá; uvnitř ohraničeného kódu se nesahá na nic.
- **Nový řádek v `item` je `\n`** (`sabEscape`, k tomu `\t` a `\\`). Překládá se **jen
  šablona, nikdy dosazená hodnota** — jinak by se text, který `\n` obsahuje, rozpadl.
  Víceřádkové položky spojuje `sabSpoj` prázdným řádkem (jednořádkové po řádcích jako
  dřív), odrážku i číslo dává `sabOdrazka`/`sabCislo` jen na první řádek.
- **`style` u atributů má pět podob, ne tři** (`rows | list | numbered | table | h2…h6`).
  `h2…h6` sází název jako nadpis a hodnotu jako tělo — tím se do detailu dostane Markdown
  psaný v textovém atributu. `h1` schválně není, to je název entity. U vazeb přibylo
  `numbered`; parametr je **týž `style`**, druhý se nikam nepíše.
- **Nabídka `type:` u vazeb nese druh.** `sabNabidkaVazeb()` vrací `{nazev, popis}`:
  hodnotou zůstává **holý název** (tím `blokVazby` filtruje), popisek říká, jestli jde
  o typ vazby (a jeho opačné jméno, které jako filtr platí taky) nebo o vazební atribut
  (a kde je definovaný). Bez toho byl v nabídce holý seznam jmen, ve kterém nešlo poznat
  vazbu od atributu — a protože se filtruje jménem, dvě různé věci téhož jména **jsou
  jedna volba**, což z plochého seznamu taky nebylo vidět (hlášeno od uživatele).
  Pole `select` v editoru šablony proto bere trojici `[hodnota, i18n klíč, hotový popisek]`;
  popisek se **nepřekládá**, skládá se z názvů z modelu.
- **Blok atributů žádný `item` nemá.** Zkoušelo se to (`((label))`/`((value))`) a uživatel
  to zamítl — tvar řádku se volí `style`em. Nevracej to.
- **Výstup vazeb má čtyři podoby** (`style: list | rows | numbered | table`). `list` a `rows` se liší
  jen odrážkou — `sabOdrazka` ji nepřidá tomu, kdo si ji v `item:` napsal sám, takže starší
  šablony psané jako `item: - …` vypadají dál stejně. `table` má vlastní zápis (`columns:`)
  a `item:` se v ní neuplatní. Hodnotu sloupce počítá `sabPoleEntity` přes `slozenyText` —
  druhý způsob, jak se dostat k hodnotě, se nikam nepíše.
- **Blok aspektů si atributy bere podle id, ne podle názvu.** `blokAspekty` předá
  `blokAtributy` vnitřní `__ids` (+ `__zdroj` s id aspektu); `only`/`except` zůstávají
  podle názvů, protože to je zápis, který píše uživatel. Dokud se aspekt vybíral jménem,
  vzal si ze `getAllAttrs` **každý** stejně pojmenovaný atribut entity: dva aspekty
  s atributem „Stav" se vypsaly oba u obou, hodnoty se zdvojily a atribut typu téhož
  jména se navíc započítal jako spotřebovaný, takže zmizel i z dokumentového exportu
  (hlášeno od uživatele: „víc aspektů se stejnými atributy se vykresluje u všeho
  a je v tom mišmaš"). Pořadí dává výčet id, tedy pořadí atributů v aspektu.
  **Prohlížeč seskupuje sekce aspektů podle `sourceId`** ze stejného důvodu — podle
  názvu by se dva stejnojmenné aspekty slily do jedné sekce.
- **`only` je filtr i pořadí.** Výčet v něm přebíjí pořadí modelu (stabilní řazení podle
  `jen.indexOf`, takže dva atributy téhož jména z typu a z aspektu drží svoje pořadí).
  Bez `only` se nepřerovnává nic — pravidlo „data se nikdy nepřerovnávají, řadí se až to,
  co je vidět" platí i tady.
- **`hideempty` vyhazuje celý řádek, ne hodnotu**, a posuzuje **vysázený** Markdown — jinak
  by prázdný složený atribut prošel (hodnotu nemá, text se počítá až ze šablony). Vyhozený
  atribut **zůstává spotřebovaný** (`sp.atributy`): blok si ho vzal, takže se nesmí objevit
  ještě jednou v kartě vpravo. Ano/ne je hodnota i jako „Ne".
- **Gramatika je plochá schválně.** Žádné výrazy, žádné zanořování bloků, jediná podmínka
  je `empty:`. Je to důvod, proč nad tím jde postavit formulářový editor — a pojistka
  proti tomu, aby z toho byla Jinja2.
- **Chyba nikdy nesmí vyrobit prázdný detail.** Neznámý blok i neznámý parametr se sází
  jako viditelné upozornění (citace s ⚠) a zbytek dokumentu se dokreslí.
- **Nadpisy se normalizují** (`normalizujNadpisy`): nejvyšší nadpis šablony je H2, protože
  H1 je název entity a po detailu se chodí po nadpisech. Posouvá se celé členění najednou.
  Normalizace nikdy neposouvá **nahoru** (`min>=2` vrací text, jak je), takže `heading: 4`
  u aspektů zůstane H4 — jinak by si parametr sama přebila.
- **Úroveň nadpisu aspektu je parametr, ne konstanta.** `heading:` v bloku `aspects`
  (`urovenNadpisu`: `2`…`6`, `h4`, `####`, `none`; H1 ne, to je název entity). Aspekt
  **s vlastní šablonou** nadpis negeneruje, takže se mu členění jen posune
  (`posunNadpisy(telo,uroven)`) — a **jen když je parametr zadaný**, aby se starým
  šablonám nic nezměnilo. Chybná hodnota jde přes `sabNeznamaHodnota` jako viditelná
  hláška, stejně jako neznámý parametr.
- **Nadpisy jdou do H6 ve všech čtyřech výstupech.** `renderMD`, `mdRender` v prohlížeči
  a `renderMarkdownBlocksToDocx` (+ styly `Heading5`/`Heading6`) končily u H4 a
  `renderMdBlock` u H3 — `##### Text` se sázel doslova. Nabídka úrovní musí sahat jen tam,
  kam dosáhne **i ten nejslabší** z renderů; kdo přidá pátý výstup, ať to ověří.

### `<details>` jsou dva tokeny, ne povolené HTML
`renderMD` escapuje všechno a pouští ven jen **tokeny**, které si sám vyrobil (wiki odkazy,
CriticMarkup). `<details>` a `<summary>` jsou další dva tokeny v téže frontě — whitelist
tím zůstává uzavřený ze své podstaty. Povolit „HTML" by znamenalo pustit `<script>` do
prohlížeče člověka, kterému pošleš statický prohlížeč. V prohlížeči je to udělané obráceně
(vrací se zpátky přesný escapovaný tvar), protože tamní `mdRender` má jinou frontu tokenů;
**efekt musí zůstat stejný**.

V dokumentových výstupech se `<details>` **rozbaluje** (`rozbalDetails`) — papír nic neklikne.

### Editor: text je kanonický, formulář ho skládá
`rozdelSablonu` → části → `slozSablonu`. Prázdné řádky mezi bloky nejsou část, jinak by byl
seznam proložený prázdnými textovými částmi. **Blok, kterému parser nerozumí, se nese
doslova** (`c.zdroj`) a v editoru je jen ke čtení — přepsat něco, čemu nerozumíme, by
znamenalo to tiše zahodit.

**Prázdná textová část nemá zápis, takže musí žít mimo text.** `slozSablonu` ji zahodí
a editor se při každém překreslení staví znovu z uloženého textu — „Přidat část → Text"
proto zdánlivě nic neudělalo. Drží ji `_sabNovaCast = {vlastnik, text}` ve stavu stránky
(klíčované vlastníkem, s vlastním × na zrušení) a do `casti` se promítne jako `rozepsana`.
Do šablony vstoupí první napsaný znak. **Nedělej z toho prázdnou textovou část v textu** —
tu by `rozdelSablonu` při dalším čtení stejně nenašel.

**Psaní nesmí volat `render()`.** Textarea má `input` (zapiš do modelu, `zapis()`,
`prekresliKontrolu()`, `nahledPrekresli()`) a `change` (promoť rozepsanou část a teprve
tam `uloz()`, tedy i `render()`). Dokud na textarei visel jen `change`, náhled se
překresloval **až po odskočení z pole** a vypadalo to, že `((Atribut))` nefunguje.
Celé překreslení tu nejde: sebralo by ohnisko uprostřed slova. Pole bloků naopak `uloz(id)`
chtějí (mění se jim nabídky), proto si předávají svoje `id` a ohnisko se po `render()`
vrací ručně.

**Hlášky o polích počítá `rozborSablony(text, vlastnik, null)`** — druhý parametr je
**objekt** vlastníka, ne jeho `id`. S `id` spadne všechno do kategorie „je jinde",
protože se vlastník nenajde.

### Šablona aspektu platí i bez šablony typu
`sablonaProEntitu` vrátí `SABLONA_JEN_ASPEKTY` (`` ```dkm:aspects``` ``), když typ šablonu
nemá, ale některý **připnutý** aspekt ano. Aspekt je průřezový — psát kvůli jedné jeho
šabloně šablonu všem typům, na kterých visí, je absurdní (hlášeno od uživatele).

- **Implicitní šablona sloupec doplňuje, nenahrazuje.** Běžná šablona typu levý sloupec
  nahradí celý; tady by tím zmizely atributy typu, o kterých typ nic neřekl. Detail si
  proto drží příznak `_sabJen` a v tom případě vykreslí **kartu atributů bez
  spotřebovaných** a tělo pod ni.
- **Prohlížeč to musí vědět taky** — `viewerData` posílá `__sabAtr` a `__sabJen`, šablona
  prohlížeče dělá totéž. Bez toho by se soubor pro příjemce chovál jinak než aplikace.
- **Export nic neřešil**: `sablonaDoExportu` odečítá odjakživa jen spotřebované atributy,
  takže se zachoval správně sám.
- Je to **jedno místo** (`sablonaProEntitu`), takže obrazovka, prohlížeč i export jedou
  z téhož rozhodnutí. Nepiš druhou podmínku jinde.

### Náhled i samostatné okno jedou podle šablony
Oboje je `renderDetail`, takže šablonu dostanou samy; `vnorene` (náhled) se u šablony
**nerozlišuje**. Zkusilo se to jednou obrátit — náhled šablonu nekreslil — a uživatel to
vzal zpátky: v náhledu je šablona užitečná. Nevracej to. `_sablonaVypnuta` je jeden
příznak pro celou aplikaci, takže vypnutá šablona platí i v náhledu (ověřuje `sab/t10`).

### Prohlížeč dostane šablonu předpočítanou
`viewerData` ji vyrenderuje **až po `bezSkrytychAtributu`** a nad výřezem: skrytý atribut se
do souboru, který se posílá dál, nesmí dostat ani oklikou přes `((Atribut))`, a odkazy mají
mířit jen dovnitř výřezu. Engine se tím nerozdvojí — prohlížeč jen sází hotový Markdown.

### Kam to ještě sahá
- `buildExportModel` → `sablonaDoExportu`: tělo se vysází ze šablony a sekce, které
  spotřebovala, se z modelu vyndají. Export grupuje vazby **podle názvu**, ne podle id,
  proto `spotrebovaneNazvyVazeb`; co se přeložit nedá, se radši nefiltruje.
- **Z čeho se dokument sestaví, rozhoduje `sel.sablonaRezim`** (`both` | `only` | `off`,
  čte `sablonaRezim(sel)`). `both` je původní chování, `only` nechá **jen `m.title`
  s názvem entity a `m.sablonaMd`** (nadpis je rám dokumentu, ne obsah, takže se vynucuje
  bez ohledu na zaškrtnutí), `off` šablonu nepoužije. Starší `sel.sablona===false` platí
  dál jako `off` — nikdo ho nenastavoval, ale v kódu byl.
- **Rámeček staví `sablonaRezimFieldset(sel,maSablonu)`** a je **jeden pro oba dialogy**
  (jedna entita i výběr). Kreslí se jen když `nekteraMaSablonu(ents)`; bez šablony by to
  byla volba mezi třemi stejnými výsledky. V režimu `only` zakáže ostatní `fieldset`y
  (`prekresliZasedeni`) — `fieldset[disabled]` vypne všechno pod sebou, takže se prvky
  nemusí hlídat po jednom. Volba se **nepamatuje**, platí pro jedno otevření dialogu.
- **Kontext pro AI přepínač nemá** (`openAiContextDialog` jede dál v `both`). Je to
  schválně: AI dostává to, co by se vyexportovalo, a šablona je součást toho obrazu.
- Import balíčku zakládá typ i aspekt **kopií celého objektu** (`Object.assign`), ne výčtem
  polí — jinak by šablona i `jsonKey` tiše zmizely.
- **U `reuse` se šablona přenese jen na vyžádání** (`mapping.…[id].prevzitSablonu`). Samo
  přepsat cizímu projektu vzhled detailu je horší než šablonu nepřenést — ale „nepřepisovat"
  nesmí znamenat „nedá se to vůbec": do cíle, kde typ už existuje, se jinak šablona
  nedostane nikdy (hlášeno od uživatele u přenosu modelu). Výchozí hodnotu dává
  `prevzitSablonuVychozi` **v `autoMapModel`**, ne v UI, aby platila i v rychlém režimu:
  ano, dokud cíl žádnou nemá. Zaškrtávátko staví `radekPrevzitSablonu` do podřádku
  mapování atributů (typ i aspekt) a `log.sablony` se hlásí v náhledu i ve výsledku.
- `renderMD` nově umí **tabulky** (GFM, oddělovací řádek povinný, `<th scope="col">`)
  a odkaz na `#…` neotvírá novou záložku.

## Generátor textu: tentýž zápis jako složené atributy
`generatorText(e,sablona)` volá `slozenyText` s falešným `def` — zápis `((Atribut))`,
`((Typ / Atribut))` i metapole jsou tím pádem **jedny**, ne druhá sada pravidel.
Druhý parser šablon nikam nepiš.

Jediný rozdíl: `slozenyText(e,def,vlastnikId,doSlozenych)` s `doSlozenych=true` dosadí
i **složené atributy**, a to o jedno patro (rekurzivní volání posílá `false`). U atributu
samotného se složený ze složeného schválně nepočítá — šablona by se mohla zacyklit —,
ale do výstupu generátoru složená pole patří; je to to hlavní, co z nich lidi chtějí dostat.

## Chybějící klíče parita cs×en nechytí
`i18n.mjs` porovnává jen klíče mezi jazyky. Když klíč zmizí v **obou**, obě strany si
pořád odpovídají a v UI svítí syrový název (`expTgtDoc`). Na to je `klice.mjs`: vytáhne
`t('…')` z kódu a porovná s `I18N`. Skládané klíče (`t('op_'+x)`) hlásí jako falešné
poplachy — ty se ignorují. Spouštěj obojí.

## Import z tabulky má dvě fáze
`otevriNahledMapovani(text)` → `provedImportTSV(text,volba)`. Dřív se mapovalo naslepo
a rovnou zapisovalo. **Do dat se nesmí sáhnout dřív, než uživatel vidí, co kam půjde.**

- `rozborImportuTSV` je **čistý rozbor** — nic nemění, jen vrátí, jak se hlavičky pochopily.
- `resolveAttr` je na úrovni modulu, ne vnořená v importu: náhled musí ukázat **totéž**,
  co pak import opravdu udělá. Dvě kopie téhle logiky nikam nepiš.
- Rozpoznání závisí na typu řádku, takže `kamPadneSloupec` prochází všechny kombinace
  typu a aspektů v datech. Jeden výsledek → ukáže se jménem, víc → „podle typu řádku".
- `volba[col]` je `auto` / `none` / `sys` / `attr`. **`auto` znamená nesahat** — kdyby se
  i u něj přemapovávalo, shodil by se sloupec Název a import by neměl co pojmenovat.
- Složené atributy se v nabídce **nenabízejí** a automatická trefa do nich se hlásí.
- Co uživatel sám odklikne jako „nepoužít", se po importu **nevytýká** — není to chyba.

## Import TSV nesmí polykat sloupce
Sloupec, kterému neodpovídá žádný atribut, se dřív zahodil beze slova — kdo měl v tabulce
překlep nebo sloupec navíc, přišel o data a nedozvěděl se to. `nepouzite` je sbírá
a po hlášce o výsledku se vypíšou jménem. Při čistém importu se nehlásí nic.

## Klávesa O: odkaz entity
`odkazyEntity(e)` vrací `{zAtributu, zTextu}` a `otevriOdkazEntity` z nich bere **atributy
typu URL, a teprve když žádný není, text**. Je to odkaz, který někdo jako odkaz pojmenoval;
slévat obojí dohromady by znamenalo, že se do výběru připlete adresa z poznámky.

- **Otevírá se jen při přesně jednom.** Víc odkazů schválně neotvírá ten první — hádat, který
  z nich uživatel myslel, je horší než říct, že jich je víc.
- `odkazKOtevreni` pouští jen `http`, `https` a `mailto`. **Bez schématu bere jen to, co
  vypadá jako doména**; kdyby se každý text řešil přes `new URL(x,location.href)`, stala by
  se na hostované stránce z každé poznámky platná relativní adresa na sebe sama.
- Holé adresy hledá i v textu, **přestože je `renderMD` nelinkuje** — najít se dají, i když
  nejsou klikací.
- Komentáře se neprohledávají: odkaz v diskusi není odkaz entity.

## Seznamy v nastavení jsou opravdové tabulky
Typy entit, aspekty a typy vazeb staví `rsTabulka(popis,sloupce,radky)` — `<table>`
s `<caption>`, `<th scope="col">` v záhlaví a **`<th scope="row">` u názvu položky**.
Bez toho je to pro odečítač jen řada textů za sebou. **Nikdy z toho nedělej divy
naskládané do sloupců**, ani když by to vypadalo stejně.

- `sloupce` jsou **jen ty uprostřed**; Název, Pořadí a Akce doplňuje sama funkce.
- **Tlačítka nesou název položky v `aria-label`** („Upravit: Osoba"). Kdo prochází
  tabulátorem místo navigace po tabulce, slyší jinak jen „Upravit, Upravit, Upravit".
- `<caption>` je vizuálně skrytá (`.sr-lbl`): nadpis obrazovky stojí hned nad tabulkou.
- **Bez položek se tabulka nekreslí vůbec** — prázdné záhlaví bez řádků nic neříká.
- `.slay>*{min-width:0}`: položka gridu je jinak široká aspoň jako obsah, takže by
  široká tabulka roztáhla celé nastavení a stránka by přetékala vodorovně. Odrolování
  si obstará `.rs-tab-box` sama.
- Číselníky a soustavy tagů tabulku nemají schválně — tam se edituje na místě
  (název + textarea s hodnotami), ne přes seznam a editor.

## Hromadné akce patří i do palety
`getBulkActions()` je jediný zdroj — lišta výběru i paleta z něj berou totéž, takže nová akce
naskočí na obou místech sama. Ikony jsou vedle v `BULK_IKONY`, **ne v `getBulkActions`**:
v rozbalovátku v liště by z nich byl vizuální šum (a odečítač je čte nahlas), v paletě má
naopak ikonu každý řádek.

- **Nabízí se všude, kde výběr existuje**, ne jen nad seznamem. Kdo si vybere tři entity
  a odskočí do detailu, má pořád tentýž výběr.
- **Počet je v názvu kategorie** (`cmdCatBulk`), ne v položce. Z palety se akce pouští, aniž
  by byla lišta výběru na očích, a „smazat" se bez čísla pouštět nemá. V názvu kategorie se
  navíc na číslo nehledá, takže nepřekáží.
- `merge` se s jednou vybranou vynechá — `bulkMerge` by jen řekl ne.

## Režim výběru: X i V
Přepíná ho `prepniVyber()` — jedno místo pro klávesu, tlačítko v liště i paletu. **Vypnutí
vždycky zahodí i výběr**; nechat ho ležet schovaný by znamenalo, že příští zapnutí najde
zaškrtnuté entity, o kterých už nikdo neví.

`X` je novější, `V` tam bylo dřív a zůstává — ubírat ho by zbytečně rozbilo zvyk.
`Shift+X` odznačí, ale z režimu **nevyskočí**: kdo si vybral špatně, chce vybírat dál.
Holé klávesy se čtou přes `ev.key.toLowerCase()`, takže shift se musí testovat zvlášť
(`ev.shiftKey`), ne přes velikost písmene.

## České počítané tvary
`poctem(n,'mdlHodnota')` — čeština má tři tvary (1 / 2–4 / 5+), angličtina dva. Klíče se
skládají příponou `1`/`24`/`5`. Nula bere pátý tvar („0 hodnot", „0 values"). Bez toho
z i18n šablony `'{n} hodnot'` leze „3 hodnot". Kde se počet do věty nevejde bez skloňování
celé vedlejší věty, dej číslo do závorky za ni („…, které ve výběru nejsou (3)") nebo piš
popisek a číslo („Typy entit 1 · Aspekty 0") — je to čitelnější než tři varianty věty.

## Stav okna nepatří do dat ani do úložišť
Rozbalení sekcí a volba seskupení žijí v `sekceStav` — obyčejné `Map` v paměti stránky.
Ani `localStorage`, ani `sessionStorage`, ani data projektu: je to **stav okna**, ne nastavení
a ne obsah. Do souboru, který si lidé posílají, nemá co dělat, a po F5 se má pohled vrátit
k tomu, jak je definovaný.

- **Klíčem je pohled, ne obrazovka** (`klicSekci`): uložený pohled podle `savedViewId`, jinak
  záložka. `state.view` se při každé navigaci staví znovu, takže tam to přežít nemůže — proto
  ta samostatná mapa.
- **Obnova jednou na navigaci.** `obnovSekce` si značí `_sekceObnoveno` na objektu pohledu,
  který `navigateTo` pokaždé vyrobí nový. Kdyby se obnovovalo při každém překreslení, nešlo by
  seskupení vůbec přepnout — vlastní volba by se hned přepsala tou zapamatovanou.
- **Zapamatovaný stav přebíjí definici záložky i uloženého pohledu.** Je to tak schválně:
  „vrať mě, kde jsem byl" je častější než „ukaž mi znovu výchozí". Výjimka je **Přepsat
  aktuálním** v nastavení — `zapomenSekce(sv.id)`, protože pak má platit nová definice.
- **Rozbalení se drží zvlášť pro každé seskupení** (`otevreneSekce`): klíče sekcí jsou u data
  jiné než u tagů.

## Odkaz `?id=` na soukromý repozitář
GitHub vrací na nedostupný soukromý soubor **404, ne 403** — schválně, aby se soukromé
repozitáře nedaly vyzvídat. Dřív z toho byl jen toast, ten za 2,5 s zhasl a zůstal prázdný
Inbox bez vysvětlení; cesta z adresy byla pryč a token se neměl kde zadat.

`loadFromGitHub(ghPath,{zAdresy:true})` proto při neúspěchu otevře `ukazGhTokenDialog`
(`#dlgghtoken`) s cestou z odkazu a polem na token. **Na opakovaný pokus se `zAdresy` předává
dál** — když token nestačí, musí se dialog nabídnout znovu, ne nechat člověka zase na prázdnu.
Token jde jako vždycky **jen do localStorage**, nikdy do dat projektu.

## Automatické ukládání na GitHub
Přepínač v hlavičce vedle Uložit. Stav drží `ghAutoStav` **jen v paměti stránky** a do dat
projektu nepatří: „posílám svoji práci ven" je věc toho, kdo u počítače sedí, ne vlastnost
projektu, který si lidé posílají mezi sebou.

**Jestli se má po načtení zapnout samo, drží předvolba v prohlížeči** (`dkm-gh-autosave`,
Nastavení → Obecné) — tedy tam, kde je token i jméno pro komentáře. Výchozí je vypnuto.

- Uplatňuje ji `ghAutoPodleNastaveni()` a **jednou za načtení stránky** (`ghAutoVychoziResen`).
  Volá se z `bootstrap()` **i z `otevriVychoziZalozku()`**, protože při startu GitHub nastavený
  být nemusí — projekt se dotahuje až potom. Kdo přidá další cestu k načtení projektu, ať to
  udělá stejně.
- **Ruční přepnutí předvolbu přebije** (`ghAutoPrepni` nastaví `ghAutoVychoziResen`). Kdo si
  autosave v průběhu vypne, nechce ho zpátky, jen co se načte další projekt.
- **Zaškrtnutí v nastavení nepřepíná běžící Auto.** Je to předvolba pro příště, ne druhý
  vypínač; dva vypínače na jednu věc jsou past.
- Zapnutí z předvolby **se ohlásí** (se zpožděním, ať nepřebije hlášku o načtení projektu).
  Odesílání práce ven nemá probíhat potichu.

- Spouští ho `setDirty(true)` přes `ghAutoNaplanuj()`; mezi změnou a odesláním je
  **2,5 s ticha** (`GHAUTO_PRODLEVA`), jinak by každé písmeno v editoru dělalo commit.
- `saveToGitHub(tiche)` — s `tiche` bez „Ukládám…" a bez hlášky o úspěchu. **Tón zní dál**:
  je to jediná zpětná vazba tichého ukládání vedle zhasnutého ukazatele změn.
  **Chyba se hlásí vždycky.**
- **Po chybě se autosave vypne.** Opakovat po každé změně by u špatného tokenu znamenalo
  nekonečnou řadu chybových hlášek.
- Souběh hlídá `ghAutoStav.bezi` + `znovu`: dvě ukládání naráz by si přepsala `sha`.
- `visibilitychange` čekání nedodrží a odešle hned — odchod ze záložky na ticho nepočká.

## Výběr a filtry přežívají
**Hromadný výběr se po akci nemaže.** `bulkFinish` z něj vyhodí jen entity, které už
neexistují; `renderBulkToolbar` ořezává **na existenci, ne na viditelnost** — entita, která
jen vypadla ze seznamu (archivace), zůstává vybraná a lišta hlásí, kolik jich je mimo seznam.
Dřív se ořezávalo na `getList()`, takže archivace výběr vyprázdnila a nešlo ho hned obnovit.

**Návrat na uložený pohled nesmí přepsat filtry.** `applySavedView(sv,zalozkaId,zachovejFiltry)`
— se třetím parametrem obnoví jen zobrazení a `state.filters` nechá být. Používá ho
`applyNavEntry` (cesta zpět); otevření pohledu filtr naopak nastaví, o to jde.

`resetFiltru()` vrací seznam do výchozího stavu **té záložky**, ze které se přišlo
(`state.view.tabId` → `otevriZalozku`), ne do prázdna — u tagu tedy tag zůstane a u pohledu
se vrátí jeho vlastní filtr. Filtry čistí napřed, protože `otevriZalozku` nastavuje obsah,
ne filtry.

## Uložené pohledy
`zobrazeniProUlozeni()` je jediný zdroj toho, co se do pohledu uloží jako zobrazení —
používá ho ukládání i „Přepsat aktuálním". Čte snímek `posledniZobrazeni`, který bere
`renderListEl()` (tedy i při částečném překreslení po kliku na hlavičku tabulky).

**Proč snímek a ne `state.view`:** do nastavení se jde přes `navigateTo`, a to `state.view`
přepíše výchozími hodnotami. „Přepsat aktuálním" tak dřív ukládalo `displayMode:'list'`,
`tableCols:null`, `tab:'inbox'` — tedy pohled rozbilo. Když snímek není, zobrazení se
nepřepisuje vůbec.

Tlačítko **⭐** patří do lišty seznamu (`renderList`), ne do panelu pokročilých filtrů —
tam bylo navíc podmíněné existencí pravidla, takže kdo si seznam vyladil lištou a sloupci,
neměl ho čím uložit.

## Export: výchozí rozsah
**Uložený pohled je čtvrtý rozsah** (`sv:<id>` v `exportScopeEntities` i v
`jsonExportEntities`, obojí přes `entityRozsahuPohledu`). Entity pohledu umí jedině
`entityUlozenehoPohledu(sv)` — **spustí jeho filtr**, protože pohled je uložený filtr,
ne uložený seznam; `pocetUlozenehoPohledu` z ní jen počítá délku. Podstrčené
`state.filters` / `state.view` se vrací ve `finally` a `state.view` se **kopíruje**
(`getList` si do něj u záložky „naposledy" zapisuje ořez). Zobrazení pohledu (sloupce,
režim) se **nebere** — rozsah je seznam entit, ne obrazovka; co se vypíše, řeší cíl.
Pohled, který zmizel, dá **prázdný rozsah**, nikdy celý projekt (proto `entityRozsahuPohledu`
vrací `null` jen pro „tohle není pohled"). Nabídka je na dvou místech, protože průvodce
JSON/XML jde otevřít i mimo dialog Export (tlačítko `{ }` v liště seznamu) — jedna otázka
nesmí mít dvě odpovědi podle dveří.

`exportPredvyber()` je jediné místo, které rozhoduje, co Export nabídne jako výchozí —
výběr v režimu výběru, jinak otevřená entita, jinak nic. Volá ho tlačítko v hlavičce
i paleta; nový vstup do `openExportHub` má jít přes něj, ne přes `bulkSelectedEntities()`.
Druhý parametr `openExportHub(entity, popisVyberu)` mění popisek volby „výběr", aby
u jedné otevřené entity nestálo „Vybrané entity (1)".

`getList()` mimo seznam vrací **Inbox**, protože `navigateTo` vrací `state.view.tab` na
výchozí. Proto se rozsah „zobrazený seznam" nabízí jen při `state.view.name==='list'`
a u rozsahů se vypisuje počet entit.

## Víc oken, víc projektů
`BroadcastChannel` slyší **celý origin**, takže jeden společný kanál by znamenal, že si
dva projekty otevřené ve dvou oknech navzájem přepíšou `state.data`. Proto se synchronizuje
jen uvnitř **pracovního prostoru**: kanál se jmenuje `dkm-sync-<workspaceId()>`.

- Prostor = jedno hlavní okno + samostatná okna, která z něj vzešla. Identita žije
  v `sessionStorage['dkm-workspace']` (přežije F5, ne nové okno) a do samostatného okna
  se předává v adrese (`?ws=`).
- **Nikdy nepřepisuj rozdělanou práci potichu.** Příchozí `data-updated` se zahodí ve
  prospěch banneru, když je okno v `edit`/`new` **nebo** je `state.dirty`. Výjimkou je
  `syncVynuceno`, které nastaví tlačítko „Načíst aktuální" — bez něj by si banner
  odpovědí na `request-sync` znovu vyvolal sám sebe a nikdy by se nic nenačetlo.
- Handoff (`dkm-handoff-…`) nese celý projekt v localStorage. Je jednorázový; co nikdo
  nespotřeboval, uklidí `uklidHandoffy()` při startu.
- Nová úložná položka patří do tabulky v dokumentaci (kap. 34.2 cs i en).

## Sekce v seznamu
`collectColumnAttrCandidates(proSekce)` je jediný zdroj cílů; `proSekce` odděluje sekce
seznamu od sloupců Kanbanu — data ani tagy se jako sloupce nenabízejí, protože přetažení
karty znamená „přepiš hodnotu". Podle tagů se seskupuje **po soustavách** (`tagset|<id>|`),
ne po atributech, protože tag je značka napříč atributy.

**Entita může patřit do víc sekcí.** Klíče dává `entityColumnKeys` (množné číslo);
`entityColumnKey` zůstává pro Kanban, kde je karta vždy v jednom sloupci. Kdo sahá na
sekce, musí počítat s tím, že `renderCard` se pro tutéž entitu zavolá vícekrát — karta
proto nese `data-eid` a zaškrtávátka v režimu výběru se mezi svými kartami dorovnávají.

## Řazení zobrazených seznamů
Entity a tagy se v zobrazení řadí **abecedně, case-insensitive, s `numeric:true`** —
jedna funkce `porovnejNazvy` / `serazPodleNazvu`, nikde vlastní `localeCompare`. Týká se
vazeb, Odkazuje sem, hodnot vazebních atributů, strukturálního pohledu, odznáčků tagů,
karty Tagy, výběru entit i textových exportů (Markdown, HTML, DOCX, tabulky, PlantUML).
Platí to i pro **nabídky** — kdekoli se vybírá tag (zaškrtávátka v editoru, rozbalovátka
filtru i nastavení záložek), jde seznam abecedně.

**Data se obecně nepřerovnávají** — pořadí vazeb v `attributes` zůstává, jak ho uživatel
uložil, a strukturovaný export (JSON, XML) ho vydává tak, jak je. Řadí se až to, co je
vidět. **Výjimkou jsou tagy**: tam pořadí nikdy nic neznamenalo (tag může vzniknout
rychlým přidáním zevnitř kterékoli entity), takže `attrTagValues` vrací soustavu
abecedně a `buildTagEditor` ukládá vybrané tagy taky abecedně.

## Záložky (`state.data.settings.tabs`)
Lišta nahoře je obyčejný seznam položek. Každá nese druh (`kind`) a cíl; **Inbox, Vše ani
Archiv nejsou výjimka** — nic v liště není napevno. Druhy: `inbox`, `all`, `archive`, `type`
(pole `typeIds`, klidně víc typů najednou), `aspect`, `tag`, `view`, `entity`, `comments`,
`new` (založí entitu daného typu) a `sep` (jen čárka).

- **Jediné místo, kde druh znamená chování**, je čtveřice `zalozkaNazev` / `zalozkaIkona` /
  `zalozkaPocet` / `otevriZalozku` + `zalozkaOdpovida`. Nový druh se přidá tam a do
  `ZALOZKA_DRUHY`, ne rozsypaně po kódu.
- **Zvýrazněná je záložka, ze které se přišlo** (`state.view.tabId`); po skoku odjinud
  (odkaz, paleta) první, která odpovídá obsahu — proto `zalozkaOdpovida`.
- **Adresa zůstává podle obsahu**, ne podle záložky (`#type/x`, `#types/a,b`, `#tag/…`),
  takže staré odkazy platí dál a dvě záložky na totéž si nepřekáží.
- **Počet u uloženého pohledu se počítá spuštěním jeho filtru** (`pocetUlozenehoPohledu`
  přes `getList`), proto je dobrovolný. U ostatních druhů je to prosté počítání entit.
- **Migrace ze starších dat** (`migrujZalozky`) čte `visibleTypeTabs`, `visibleAspectTabs`
  a `savedViews[].pinned` a klíče z dat zahodí. Čte se ze **vstupu**, ne ze sloučeného
  nastavení — `emptyData` má základní lištu a ta by starší klíče přebila.
- **Uklízení**: smazání typu, aspektu, pohledu, soustavy tagů či entity v aplikaci volá
  `uklidZalozky()`. Rozbitá záložka z cizích dat zůstává vidět s ⚠ a klik nabídne smazání.
- Prohlížeč čte tutéž sadu a vynechává druhy, které neumí (`view`, `comments`, `new`).
- **Limit u druhu `recent` patří k záložce, ne do projektu** — je to vlastnost zobrazení,
  dvě záložky můžou chtít jiný počet. Ořez dělá `getList` až úplně nakonec, po filtrech
  i řazení, a kolik toho bylo předtím, hlásí `state.view._orezano` do řádku nad seznamem.
  Ten řádek patří **dovnitř** seznamu, jinak by po změně filtru zůstal starý.
- **Sekce podle data** (`collectColumnAttrCandidates(true)`) se nabízejí jen pro seskupení,
  ne pro Kanban: přetažení karty tam znamená „přepiš hodnotu", a přepisovat datum úpravy
  nedává smysl. Granularitu drží `state.view.groupDate`, klíč přihrádky nese předponu
  (`d:`, `w:`, `m:`, `y:`), aby se přihrádky různých granularit nepotkaly.

## Moduly jsou složky záložek, nic víc
`state.data.settings.modules` = `[{id,name,icon?}]` a `zalozka.modulId`. **Žádný filtr,
žádné vlastní chování** — modul jen rozhoduje, které záložky jsou v liště vidět.

- **Seam je `viditelneZalozky()`**, která nově filtruje i podle modulu. Tím se o moduly
  samy postaraly výchozí záložka i Alt+1…9; `zalozkyPodleHideEmpty()` je tatáž funkce
  **bez** filtru modulu a slouží jen tomu, co musí vidět napříč moduly.
- **Záložka bez `modulId` je společná** a vidí se v každém modulu. Je to to, co dělá
  zavedení modulů bezmigrační: dosavadní lišta zůstane, jak je.
- **„Otevírat na této" je jedno pro celý projekt**, takže `vychoziZalozka()` hledá označenou
  **napříč všemi moduly** a když leží v modulu, **přepne i modul** (uživatel si to vyžádal).
  Kdyby se hledala jen v aktivním modulu, označená záložka v jiném by nikdy nevyhrála.
- **Aktivní modul je stav okna** (`_aktivniModul`), ne nastavení projektu — stejné pravidlo
  jako u rozbalení sekcí. Do dat jde jen seznam modulů a příslušnost záložek.
- **Index pro přetahování zůstává skutečný index v `tabs`**, ne pořadí po filtru; jinak by
  se přesouvalo něco jiného, než na co člověk sáhl. Moduly mají vlastní skupinu (`modul`).
- **Bez modulů se řádek nekreslí vůbec**, s jedním ano. Nově vytvořený modul by se jinak
  nedal kliknutím najít.
- **Záložka nesmí zmizet kvůli neexistujícímu modulu.** `migrujModuly` v `mergeEmpty`
  uvolní `modulId`, který na nic neukazuje, a zahodí prvky bez id i bez názvu (jinak by
  z `{nesmysl:1}` vznikla prázdná karta). Totéž dělá mazání modulu v nastavení.
- `normalizujZalozku` **nese `modulId` dál** — jinak by ho přepnutí druhu záložky zahodilo.
- **Prohlížeč to zrcadlí** (vlastní kopie `moduly`/`aktivniModulId`/`zalozkaVModulu`
  a vlastní CSS tokeny). Když měníš jedno, projdi druhé.
- `modules` i `modulId` jsou v `dkmdata-scheme.json`; **balíček záložky nenese**, takže
  `dkmpkg-scheme.json` se nemění.

## Zkratky v markdownových polích
`pripojZkratkyMd(ta)` visí na **té konkrétní textarei**, ne v globálním `keydown`. Musí to
tak být: globální větev pro Ctrl+K (vyhledávání) se nekouká na Shift, takže by Ctrl+Shift+K
spadlo do téhož. Obsloužená zkratka proto volá i `stopPropagation` — jinak by se provedlo
obojí. Mimo markdownová pole obě zkratky zůstávají, jak byly.

- **Vkládá se přes `document.execCommand('insertText')`** (`vlozDoPole`). Metoda je zastaralá,
  ale jako jediná zachová Ctrl+Z prohlížeče a vyvolá událost `input` — a **právě z ní se
  hodnota atributu ukládá**. Přímý zápis do `ta.value` by změnu tiše zahodil. Kdo bude
  cokoli vkládat do pole programově, ať jde tudy.
- **Znaky (`>`, `+`, `-`, `=`) se čtou z `ev.key`**, ne z fyzické klávesy: `+` je na české
  klávesnici bez Shiftu, na americké se Shiftem. Písmena naopak přes `ctrlKlavesa`.
- Obalování je párové (`mdObal`): druhé stisknutí značku sundá, a to i když je výběr jen
  vnitřek. `jeObal` hlídá, aby kurzíva (`*`) nesundala půlku tučného (`**`).
- Pole jsou dvě: `buildFieldInput` (atributy typu, aspektu i vlastní) a rychlé přidání
  do Inboxu. Kdo přidá další markdownové pole, ať zavolá `pripojZkratkyMd`.

## Paleta jako widget
`otevriPaletu(o)` je **jeden overlay pro dvě věci** — příkazovou paletu (`openCommandPalette`)
a výběr entity pro wiki odkaz (`otevriWikiPaletu`, Ctrl+Shift+K). Liší se jen `zdroj` voleb
a tím, co udělá `action`. Další takový seznam přidávej jako `zdroj`, ne jako druhý overlay;
id `cmdp` a `cmdp-in` zůstávají příkazové paletě, protože se o ně opírá `screens.md` i testy.

Do nabídky wiki odkazu se nedostane entita, jejíž název nese `]` nebo zalomení řádku —
takový odkaz zapsat nejde, stejně jako ho neumí přepsat `prejmenujWikiOdkazy`.
`poZavreni` vrací kurzor do textu přesně tam, kde byl, když se nic nevybralo.

## Paleta příkazů (`collectPaletteCandidates`)
Otevírá ji Ctrl+Shift+P, F1 a tlačítko v hlavičce; **Ctrl+P patří prohlížeči na tisk**,
Shift+F1 skáče do Nápovědy. Nad otevřeným `<dialog>` se neotevírá.

**Hledá `fuzzyMatchCandidates` a hledá v `label` i `sublabel`** — u entity je podtitulek
typ, u příkazu kategorie, takže „činnost" najde i všechno toho typu. Text obou stran jde
přes `hledaciKlic` (malá písmena, bez diakritiky, sražené mezery — táž normalizace jako
`dupeKey` a jako párování podle názvu při importu).

**Shoda v názvu musí přebít shodu v podtitulku.** Stupně skóre (3000 přesně / 2000 začíná /
1000 obsahuje) jsou schválně daleko od sebe, aby je odečet délky názvu nepřebil. Dřív
rozhodovala jen délka, takže se hledaná entita utopila mezi desítkami entit téhož typu —
a protože se výsledek ořezává na 60, z nabídky rovnou vypadla.

**Tag je navigační cíl, ne položka modelu** — v `collectPaletteCandidates` proto stojí hned
za záložkami, ne až za typy, aspekty a pohledy. Tam skončil kolem stovté položky a z náhledu
bez dotazu vypadl úplně: k tagu se dalo dostat jen tak, že člověk jeho název znal a napsal ho.
Počet entit jde do `kbd`, ne do názvu — v názvu by se na číslo dalo hledat.

**Ořez náhledu (`PALETA_NAHLED`) nesmí umlčet celou kategorii.** Pořadí samo o sobě nestačí:
při plné liště záložek se tagy za šedesátou položku posunou tak jako tak. `fuzzyMatchCandidates`
proto u prázdného dotazu hlavu seznamu nechá být a kategorie, které v ní chybí, doplní na konec
po jedné. Kdo přidá další skupinu příkazů, nemusí na pořadí myslet.

Je to **jediné místo, kde se skládá seznam příkazů** — co přibude jako tlačítko, přidej
i sem. Kontextové skupiny (příkazy k otevřené entitě, příkazy k seznamu) se přidávají jen
v odpovídajícím pohledu; sekce nastavení čte ze sdíleného `SETTINGS_SEKCE`, ať se seznam
nerozejde s levým sloupcem nastavení.

## Klávesové zkratky
Alt-zkratky (L, S, M, N, I, A, B, R, U a Alt+1…9 na záložky) jsou **na jednom místě
v globálním `keydown`**, ne na `accesskey` u tlačítek. Dřív fungovaly jen tam, kde zrovna to tlačítko
bylo — Alt+N tedy na detailu ani v nastavení vůbec ne. `accesskey` v aplikaci nepoužívej.

**Alt-zkratku čti z `ev.code` (`altZnak`), nikdy z `ev.key`.** S Altem rozložení klávesnice
mění, jaký znak vyjde — na české klávesnici je Alt+U „¨" a Alt+2 „ě", macOS pošle „Dead".
Prosté klávesy (n, e, r, c…) naopak `ev.key` chtějí, ty rozložení respektovat mají.
Ctrl-zkratky berou obojí (`ctrlKlavesa`): znak kvůli zvyku, fyzickou klávesu kvůli
Caps Locku a rozložením, kde Ctrl+S pošle „ы". Nikdy neporovnávej jen `ev.key==='s'`.

**Navigační zkratka má mít obě podoby.** Inbox měl prosté `i`, ale Alt+I ne, zatímco
záložka Vše měla `a` i Alt+A — kdo si zvykl na Alt+A, zkusil Alt+I a nestalo se nic
(hlášeno od uživatele). Kdo přidá navigační klávesu, ať ji dá do obou větví a do
`helpKeyboard` v obou jazycích.

**Výjimka jsou markdownová pole** — tam zkratky visí na samotné textarei a událost
zastaví, protože Ctrl+K i Ctrl+Shift+K globálně znamenají něco jiného. Viz „Zkratky
v markdownových polích" výš.

**Zkratka se ptá na stav, ne na jméno obrazovky.** Alt+U (a prosté U) se řídilo
`state.view.name==='edit'`, jenže editor je i na `new` — při zakládání nové entity tedy
nedělalo nic, přestože tlačítko Uložit bylo na svém místě a fungovalo. Podmínka je nově
`state.view.edit`, tedy totéž, na co se ptá sám `commitEdit`; rozejít se tak nemají kde.
Táž past byla v paletě: rozepsaná nová entita v datech ještě není, `findEntity` ji nenajde
a celý blok příkazů k entitě se přeskočil i s Uložit.

Zkratka, která míří do něčeho schovaného v kartě detailu, musí **nejdřív přepnout kartu** —
do skrytého prvku se zaostřit nedá. Viz `fokusNovyKomentar` u klávesy C.

## Tagy (`state.data.tagSets`)
Soustava tagů je pojmenovaná zásoba značek (`{id,name,tags:[]}`), atribut typu `tags` se na
ni váže přes `tagSetId`. Hodnota u entity je **vždy pole řetězců**, i když je tag jeden.

Pravidla, na která se dá narazit:

- **Tag je značka napříč atributy.** Táž hodnota z téže soustavy znamená u dvou různých typů
  entit totéž — proto se filtruje přes `entityHasTag(e,tagSetId,tag)`, ne přes jeden atribut.
- `entityTagAttrs(e)` skládá tagy z modelových i z vlastních atributů entity;
  `collectUsedTags()` vrací opravdu použité tagy s počty (na entitu se tatáž dvojice
  započítá jednou).
- **Pořadí drží abeceda**, ne pořadí řádků v soustavě ani pořadí klikání — `attrTagValues`
  soustavu řadí a `buildTagEditor` výběr při ukládání přerovná. Pořadí řádků v soustavě je
  tedy jen zápis, ne nastavení. Tag, který v soustavě není, se nesmí ztratit: zůstává
  vybraný, řadí se mezi ostatní a značí se `⚠`.
- **Hodnota tagu není identifikátor entity.** `deleteEntity` proto tagové atributy
  z úklidu vynechává — jinak by mazání entity ukusovalo tagy.
- **Uzavřená soustava** (`ts.uzavrena`) znamená, že nový tag smí vzniknout jen v Nastavení.
  Brána je jedna — `lzePridatTag(ts)` — a prochází jí editor entity i import z tabulky.
  Příznak je **záporný schválně**: chybějící klíč i `false` znamenají otevřenou soustavu,
  takže starší data i cizí balíčky se chovají jako dřív. Zaškrtávátko v UI je naopak
  **kladné** („Povolit přidání…"), protože o tom lidé přemýšlejí tímhle směrem.
- **Uzavření nesmí polykat data.** Import z tabulky soustavu nerozšíří, ale hodnotu u entity
  nechá — tag mimo soustavu aplikace odjakživa umí (značí ho `⚠`) — a po importu vypíše,
  čeho se to týká. Zahodit hodnotu by znamenalo tiše přijít o data kvůli nastavení,
  o kterém ten, kdo import pouští, nemusí vědět.
- Odkaz na tag je `#tag/<soustava>/<tag>` (`tagHash`); adresu čte `parseHash` a nastaví
  `state.filters.tagFilter`, takže je sdílitelná. Zrušení filtrů (`zrusFiltry`) musí i tu
  adresu opustit, jinak by se filtr po načtení vrátil.
- Do modelu i do balíčku patří soustavy stejně jako číselníky (`orezProjekt` sbírá
  `usedTS`, IR má `ir.tagSets`). V generátorech je tag **vícehodnotový**: vlastní spojovací
  tabulka v SQL, pole s výčtem v JSON Schema a XSD, SKOS koncepty v OWL/SHACL bez
  `sh:maxCount`, násobnost `0..*` v XMI.

## Identifikátory obrazovek
Každá obrazovka i dialog nese krátké interní id (`#scrallview.table`, `#dlgimppkg.step3`).
Vypisuje se v patičce a leží v `data-scr` na `<body>` a na `<dialog>` — odtud ho čtou
AI, testy i hlášení chyb.

**Závazný seznam a návod, jak označit novou obrazovku, je v `dkm/screens.md`.**
Přečti si ho, než přidáš obrazovku nebo dialog; nová obrazovka bez identifikátoru
je nedodělaná. Dialog bez něj se v ladicím režimu sám ohlásí.

Id vzniká na jednom místě — `idObrazovky()` ze `state.view`, dialog přes `idDialogu()`
na řádku těsně před `showDialog`. Nerozsypávej ho po kódu.

## Souborové formáty a jejich schémata
Vedle aplikace leží `dkm/dkmdata-scheme.json` (celý projekt) a `dkm/dkmpkg-scheme.json`
(přenosný balíček) — JSON Schema 2020-12, závazný popis obou formátů pro cizí nástroje
a pro AI. Kapitola 37 dokumentace na ně navazuje slovním popisem toho, co schéma
zachytit neumí (referenční integrita, identita při importu, tvar hodnoty podle typu
atributu).

**Když měníš tvar dat, uprav obě schémata i kapitolu 37.** Kanonickým zdrojem pravdy
je `mergeEmpty` — co projde jím, to je platný `.dkmdata`.

**Slovní popis formátů je v `dkm/dkm-formats-cs.md` a `dkm/dkm-formats-en.md`**, ne
v příručce. Příručka je pro uživatele a pro ty, kdo si navrhují model; kapitola 37 v ní
zůstala jako rozcestník (co ty dva soubory jsou, že v nich nejsou tajemství, kam jít dál).
Programátorský popis včetně toho, co schéma neuhlídá, patří do `dkm-formats-*`. Při změně
tvaru dat uprav **obě schémata, oba formátové dokumenty i rozcestník v kap. 37** —
a `dkm-sync-*`, pokud se změna dotkne slučování.

Dvě věci na nich nerozbíjej:
- **Jsou samonosná.** Neodkazují na sebe navzájem ani na síť, aby se dalo jedno
  zkopírovat celé a validovat offline nebo vložit AI do rozhovoru. Sdílené definice
  jsou proto v obou souborech duplicitně a **musí zůstat totožné**.
- **`additionalProperties` má na každé úrovni jiný smysl, a je to záměr.** Na nejvyšší
  úrovni `.dkmdata` je `false`, protože `mergeEmpty` neznámé klíče doopravdy zahodí.
  Uvnitř entit je `true`, protože ty projdou načtením i uložením beze změny. Schéma
  tím popisuje skutečné chování čtečky, ne přání.

Ověřuj je proti skutečným souborům z aplikace (`state.data` a `buildPackageObj`),
oběma validátory (python `jsonschema` i `ajv` ve strict režimu) a **vždy i negativně** —
že vadná data opravdu propadnou. Samotné „nula chyb" nedokazuje nic.

## Pohledy na data
Pět režimů v `state.view.displayMode`: `list` (**výchozí a musí jím zůstat**), `table`,
`kanban`, `calendar`, `timeline`; dispatch je v `renderListEl`. Nový režim přidej tam
a do pole `modes` v liště, ne jako další stránku.

**Tabulka se needituje** — je to pohled, ne formulář. Sloupce bere `tableColumns()`, tedy týž
zdroj jako export do tabulky; když to změníš, změní se obojí naráz, a to je záměr. Výběr
sloupců drží `state.view.tableCols`, řazení `state.view.tableSort` (klik cykluje asc → desc →
zpět na řazení z lišty).

**Sekce** (`state.view.groupBy`) staví na `collectColumnAttrCandidates` a `entityColumnKey` —
tytéž funkce jako kanban, jen do `<details>` místo sloupců.

**Kanban skrývá prázdné sloupce jen v zobrazení** (`state.view.kanbanSkrytPrazdne`). Nabídka
„Přesunout do" na kartě dostává `vsechnySloupce`, ne `columnsToShow` — jinak by se do prázdného
sloupce nedalo nic přesunout a zůstal by prázdný napořád. Hláška „všechny sloupce jsou prázdné"
visí na zapnutém přepínači, aby nelhala, když je vypnutý; prázdný seznam se sem nedostane,
řeší ho `renderListEl`.

**Náhled** (`state.view.preview`) je režim: `previewOn()` mění chování kliku na entitu
v kartě, v tabulce i v kalendáři. `renderDetail(id,{embedded:true})` vynechá navigaci zpět.
Detail má vlastní dvousloupcový layout (`.detail-grid`), který se v úzkém panelu **musí**
složit do jednoho sloupce — jinak hlavní sloupec spadne na nulovou šířku a hodnoty se lámou
po písmenech. Kdo přidá další úzké místo, ať na to myslí.

Všechny nové volby se ukládají do pohledu (`openSaveViewDialog` i `applySavedView`) — když
přidáš další, doplň je na obě místa, jinak se uložený pohled bude chovat jinak než živý.

## Filtry, pohledy, hromadné operace
Pravidlový filtr (`evalRule`, `applyAttrFilters`, `opsForType`, `renderRuleRow`) s uloženými
pohledy (`openSaveViewDialog`, `applySavedView`). Zobrazení: seznam / kanban
(`renderKanbanEl`, `moveEntityKanban`) / timeline (`renderTimelineEl`) / karty.
Hromadné akce `bulk*` (změna typu, aspekty, atributy, vazby, archivace, mazání, sloučení
`bulkMerge`/`doMerge`, export balíčku). Sloučení má strategie řešení konfliktů — respektuj je.

## Nabídka wiki odkazů při uložení
`commitEdit()` se dělí na kontrolu a `finishCommitEdit()`; mezi ně se vklíní
`findWikiCandidates()` + `openWikiSuggestDialog()`. Uživatel rozhoduje vždy — nic se nepřepisuje
samo, a „Zpět k editaci" nechá entitu rozeditovanou.

Hledání stojí na dvou pojistkách, které neobcházej: `wikiProtectedRanges()` vyřízne existující
`[[…]]`, kód, markdown odkazy, HTML značky a URL (bez toho by druhé uložení zanořovalo odkazy
do sebe), a delší názvy se zpracovávají první, aby si zabraly rozsah dřív než jejich podřetězce.
Hranice slova se testuje přes `\p{L}` — `\b` by na diakritice selhalo. Nahrazuje se odzadu kvůli indexům.

## Zpětné odkazy a wiki
`countBacklinks` / `collectBacklinks` sbírají tři zdroje: klasické vazby, atributy typu
`relation` a **wiki odkazy `[[Název]]` skenované v textech** (`scanForWikiLink`).
Při změně názvu entity nebo formátu textových hodnot na to pamatuj.

**Oba směry musí počítat stejně.** `collectLinksOut(e)` je odchozí protějšek
`collectBacklinks(id)` a staví na `getLinksFrom`; obě plní textové výstupy (sloupec tabulky
`__relations`/`__backlinks` a `m.relationsOut`/`m.relationsIn` v dokumentu). Dokud
`collectLinksOut` nebyla, braly výstupy směrem ven jen `e.relations` — vazba udělaná
**vazebním atributem** se v XLSX ani v dokumentu neobjevila, přestože z druhé strany vidět
byla, a karta Vazby v detailu ji přitom ukazovala. Asymetrie mezi směry je vždycky chyba,
ne volba.

**Popisek odkazu je jeden: `popisOdkazu(r,zpet)`.** Tři druhy (vazba / vazební atribut /
wiki zmínka) a dva směry; `zpet` přepíná jméno typu vazby na opačné. Větev pro `wikilink`
tam dlouho chyběla, takže wiki zmínka propadala do `'?'` a v exportu i v dokumentu svítil
otazník místo zdroje odkazu. Tvar `[[Atribut]] (Zdroj)` je týž jako v kartě Vazby.

## Lokalizace
`I18N = {cs:{…}, en:{…}}` s **1301 klíči**, přístup přes `t(k, v)`, jazyk v `dkm-lang`.
Každý nový text = klíč v obou jazycích. Do UI nikdy nepiš řetězec natvrdo.
Řetězce jsou **prostý text, ne HTML** — vkládej je přes `textContent`. `importTSVDesc` byl
psaný se značkami a nasazovaný přes `innerHTML=esc(...)`, takže se `<br>` a `<b>` uživateli
ukazovaly jako text; strukturu dělej DOM prvky, ne značkami v překladu.

## Konvence
- **`<dialog id="dlg">` nenese `aria-labelledby`** a nemá ho dostat zpátky (uživatel si ho
  nechal sundat — dělalo problémy). Jméno dialogu se tím ztratilo, ale **nadpis zůstává
  uvnitř** (`.dlg-h > h3#dlg-t`), takže se obsah přečte i tak; `dlg-t` se dál plní
  v `showDialog` a jeho `id` drží kód, ne přístupnost. Kdo přidá na ten element aria
  atribut, ať se zeptá.
- **Dialog se staví do odpojeného `<div>`.** Dokud ho `showDialog()` nevloží do stránky, `document
  .querySelector`/`getElementById` na jeho prvky **vrací null**. Drž si na ně odkazy — `bulkExportPackage`
  na tomhle dlouho tiše padal a export balíčku vůbec neotevřel dialog. Platí i pro první výpočet náhledu.
- Pomocníci `esc(s)`, `uid(p)`, `toast(m)`, `announce(m)` (odečítač), `dbg(m, err)`.
- Panely (`getPanelSnapshot`, `applyPanelSnapshot`, `addPanel`, `switchToPanel`) a navigace
  přes hash (`parseHash`, `navigateTo`, `pushNav`, `goBackSkipEdits`) — nové pohledy zapoj sem.
- Command palette (`openCommandPalette`, fuzzy hledání) a klávesové zkratky bez modifikátoru
  (F, O, P, S, T, W, K…) — novou zkratku doplň do nápovědy v nastavení (`rsHelp`) i do kap. 28 dokumentace.
- Vedle nich běží **přístupové klávesy** (`accesskey`): L a S v hlavičce, N na tlačítku nové entity,
  A na záložce „Vše", B na tlačítku Zpět, R u přidání vazby, U u uložení editace. Fungují i v polích —
  novou vždy doplň i s titulkem ve tvaru `… (Alt+X, nebo X)` přes `t('keyAlt')` / `t('keyOr')`.
- **Každý ovládací prvek musí mít jméno a `label[for]` musí na něco ukazovat.** Nedefinované
  `for` je horší než žádný label — pole pak nemá jméno vůbec. Nesedělo to u vazby, ano/ne
  a výběru bez číselníku (ty nevyrábějí jeden prvek s předaným `lid`), proto `buildField`
  visící `for` odstraní a jméno nese skupina (`role=group` / `radiogroup` s `aria-label`).
  Kontrola je skript: projdi pohledy a dialogy a vypiš prvky bez přístupného jména.
- **Skupina prvků potřebuje jméno na každém prvku.** U vazby by odečítač jinak řekl jen
  „Filtr typu" a uživatel netuší, který atribut vyplňuje — proto `buildEntitySelector` bere
  `opts.label` a předřazuje ho do `aria-label` všech svých prvků.
- **Když překreslíš kus DOMu, focus v něm zemře a spadne na `<body>`.** Po odebrání křížkem
  proto focus vždy někam pošli (další křížek, jinak seznam nebo tlačítko). Platí pro
  `refreshCur` i `rebuildRels`.
- Název entity vypisuj **vždy** přes `appendEntityLabel(el, entita[, fallback])` — doplní emotikonu typu
  a název. Nikdy nepiš `el.textContent = getTitle(e)`, jinak se ikona v novém pohledu ztratí.
- **Barvu ber jen z existujícího tokenu a ověř, že token existuje.** Nedefinovaný token v `var()`
  tiše propadne na dědění, takže se nic nerozbije — jen to nevypadá, jak má. Takhle se v CSS
  nasbíralo pět neexistujících jmen ve 38 výskytech (`--bg-t`→`--acb`, `--er`→`--dg`, `--fg`→`--tx`,
  `--ac-fg`→`--acf`, `--wn-bg`); lišta hromadného výběru třeba vůbec neměla podbarvení.
  Kontrola je jednořádková: posbírej `var(--x)` a odečti definice na `:root`.
- `--dg` je v tmavém i Matrix motivu **světlá**, takže se nehodí jako plocha pod bílý text;
  tónovaná plocha pro nebezpečí je `--dgb`. Kontrast měř, neodhaduj — a měř proti **skutečně
  vykreslenému** pozadí, ne proti tomu, které si myslíš, že tam je.
- Odebrání vazby v editaci je `.rel-x` — dřív to bylo průhledné `×` v barvě odkazu bez `title`,
  takže ho uživatel nenašel. Ovládací prvek musí vypadat jako ovládací prvek.
- Karta v seznamu (`renderCard`) je `<div>`, ne `<a>`: obsahuje odkazy a tlačítko samostatného okna,
  klik kamkoliv jinam otevře detail. Nové interaktivní prvky uvnitř karty proto nemusí volat
  `stopPropagation` jen kvůli navigaci — handler ignoruje `a, button, input, select, textarea`.
- Seznam se ořezává na `MAX = 100` položek — při změně renderu tuto pojistku zachovej.
- Při startu se odregistrovává Service Worker a čistí cache (pozůstatek starší verze).

## Ověření změny
Vytvoř typ, aspekt, atributy všech typů a vazbu → entity, vazby, komentáře, objekty →
pravidlový filtr a uložený pohled → kanban (přetažení) a timeline → hromadné operace včetně
sloučení → export balíčku a jeho import průvodcem do jiného projektu (ověř simulaci i zálohu) →
export MD, DOCX (otevři ve Wordu, zkontroluj revize a tabulky), XLSX, PlantUML →
statický prohlížeč → GitHub uložení/načtení → dvě záložky současně (BroadcastChannel) →
samostatné okno entity → přepnutí CS/EN.

## Editor datového slovníku (`editordatovehoslovniku.html`)
Samostatný jednosouborový editor nad týmž `.dkmdata`, zúžený na datový slovník:
Objekt, Subjekt, Vlastnost (vazba „vlastnost prvku“), Číselník a Položka (vazba
„položka číselníku“ + atribut „v číselníku“), obecné vazby a aspekty. Typy a vazby
pozná **podle názvu**, atributy vykresluje z definic v souboru; všechno ostatní
v projektu nechává beze změny. Má rychlý textový zápis, export slovníku jako text
a kontrolu úplnosti.

**Datové slovníky** (typ „Datový slovník“) se spravují jako ve Správě dat SFDI:
zařazení se zapisuje **souběžně** vazbou „Ve slovníku“ a atributem „Slovník“ v aspektu
„Formální popis dat“ (aspekt se záznamu doplní). Vlastnosti se zařazují a vyřazují
automaticky se svým objektem či subjektem, **položky se svým číselníkem** (`assignDict`
/ `unassignDict`, nová položka přebírá slovníky číselníku přes `autoDict`). Položka se
samostatně nezařazuje. Hromadně se slovník plní zaškrtávátky v jeho detailu
(`#fDictAdd`, skupiny `DICT_ADD_GROUPS`: objekty, subjekty, určené vazby, číselníky).
Chybí-li definice, editor je doplní podle SFDI (`addDictDefs`) **s id ze Správy dat
SFDI** (`SFDI_ID`) — náhodná id by rozbila sjednocení modelů napříč soubory.
Pracovní slovník (`S.workDict`) zařazuje nově zakládané záznamy. Ukazuje ho **lišta
`#workBar` nahoře na stránce (sticky, mimo `<header>`)** — stav, přepnutí, vypnutí,
odkaz na slovník a filtr „jen jeho záznamy“; název je i v titulku okna. Měnit ho jen
přes `setWorkDict(id)`. Volba se pamatuje v `localStorage['dkm-slovnik-pracovni']`
zvlášť pro každý soubor (klíč `ghPath`, jinak název souboru) a `loadData` ji obnoví.

**Cizí uložení se dohání samo, jako v DKM**: `zkontrolujVzdalene` (poslední commit,
20 s při práci / 2 min v klidu, jen viditelné okno) → `automatickeSlouceni` →
`slucSVzdalenym(…,{tiche:true})`. Při ohnisku v textovém poli se čeká (`pisuDoPole`),
překreslení by rozepsaný text zahodilo. **Obnovení relace záložky (F5 bez `?id=`) se
hned dorovná z repozitáře** — dřív editor ukazoval starou kopii, dokud se neuložilo.
Čtení z GitHubu/GitLabu jde s `cache:'no-store'`: API vrací `max-age=60` a prohlížeč
by po uložení ještě minutu podával starou verzi.

Práce s GitHubem / GitLabem je **převzatá z `index.html` beze změny chování**
(`parseGhPath`, `ghNactiSoubor`, `ghUlozitVelke`, `glUlozit`, `slucProjekty`,
`saveToGitHub`, AutoSave) a používá **tytéž klíče v localStorage**
(`dkm-github-token`, `dkm-gitlab-tokens`, `dkm-username`, `dkm-gh-autosave`,
`dkm-sound`) — na téže doméně tak sdílí tokeny a předvolby s DKM. Relace záložky
je pod vlastním klíčem `dkm-slovnik-session`. Odkaz `?id=` má stejný formát jako
v DKM. Při změně sloučení nebo ukládání v `index.html` uprav i tento soubor.
