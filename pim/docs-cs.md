# PIM — osobní informační manažer

Webová aplikace pro správu osobních a profesních informací v jediném HTML souboru. Žádná instalace, žádný server — vše běží v prohlížeči a ukládá se lokálně. Volitelně synchronizace s GitHubem.

- **Online verze**: <https://egdilna.github.io/nastroje/pim>
- **Zdrojový kód (open source)**: <https://github.com/egdilna/nastroje/blob/main/pim>
- **Stažení a offline použití**: stáhněte soubor `pim.html`, otevřete v moderním prohlížeči (Chrome, Firefox, Safari, Edge). Aplikace běží i bez připojení k internetu (kromě některých externích služeb jako PlantUML server nebo Korektor).
- **Changelog (historie změn)**: <https://nastroje.egdilna.cz/#pim>

## Hlavní koncept

Aplikace pracuje s **entitami**. Entita může být cokoli — úkol, projekt, osoba, dokument, myšlenka, schůzka, diagram, plán. Místo aby každá entita měla pevný typ, přiřadíte jí jeden nebo více **aspektů**. Aspekty určují, jaké **atributy** entita zná: úkol má termín a stav, osoba má e-mail a telefon, projekt má dashboard. Jedna entita může být současně Úkol *a* Dokument, nebo Osoba *a* Kontakt.

Entity se propojují **wiki odkazy** (`[[Název]]`), **include odkazy** (`{{include:Název}}`), **typovanými vazbami** (je součástí, blokuje, zmiňuje, souvisí…) a **placeholdery atributů** (`((URL))`). Společně tvoří síť, kterou lze procházet, filtrovat, vyhledávat a — pro ty nejcitlivější — i šifrovat.

## Začínáme

**Hlavní navigace** v záhlaví:

- 🏠 **Nástěnka** — pracovní přehled (po termínu, dnes, tento týden, trackery, rychlé akce)
- **Inbox** — nezpracované entity (bez aspektu)
- **Vše** — kompletní seznam s řazením a pokročilým filtrováním
- **Úkoly** — entity s aspektem Úkol
- 📅 **Kalendář** — sbalovací po měsících, dnes a nadcházejících 7 dnů rozbaleno
- **Tagy** — přehled tagů s počty
- 🏳️‍🌈 **Příznaky** — přehled emoji příznaků (viditelné jen pokud máte definované)
- **Nástroje** — import/export, hledání odkazů, hromadné operace, hledání duplicit
- **Nastavení** — vzhled, vlastní aspekty, GitHub, statický prohlížeč

**V záhlaví** (rychlé akce dostupné odkudkoli):

- 🔍 **Hledání** (klávesa `/` nebo `h`) — full-text s navigací šipkami v rychlých výsledcích
- ⚡ **Rychlé zachycení** (`q` nebo `Alt+Shift+Q`) — dočasný dialog pro zápis nápadu do inboxu (vrátí vás zpět tam, kde jste byli)
- ✓ **Rychlý úkol** (`t` nebo `Alt+Shift+T`) — dočasný dialog: název s přirozeným termínem + select projektu
- ➕ **Nová entita** (`n`) — vytvořit prázdnou entitu a otevřít k editaci
- 📋 **Z šablony** (`Shift+N`) — vytvořit z předdefinované nebo vlastní šablony
- 📌 **Odkládací prostor** (`Alt+Shift+V`) — dočasný textový buffer pro práci mezi entitami
- ❔ **Nápověda** — kompletní přehled kláves, syntaxe textu a ikon u entit

## Nástěnka — pracovní centrum

Nástěnka (`Alt+Shift+D`) je první obrazovka, kterou byste měli vidět ráno. Obsahuje:

1. **⚡ Rychlé akce** — dvě kartičky bok po boku:
   - **📥 Rychlé zachycení do Inboxu** — jediná textarea, první řádek = název, zbytek = tělo poznámky
   - **✓ Rychlý úkol** — název (s přirozeným termínem typu „zítra v 15:00") + volitelný select projektu, na který se úkol naváže přes `partOf`

2. **Statistiky** — Inbox / Otevřené úkoly / Hotové (s procentem) / Po termínu (červené)

3. **🚨 Po termínu** (pokud je co) — červený box s 10 nejstaršími prošlými úkoly a zaškrtávátky pro rychlé hotovo

4. **📌 Dnes — středa 20. května 2026** — žlutý box s dnešními úkoly, událostmi, narozeninami, připomínkami. Zaškrtávátka u úkolů pro rychlé hotovo.

5. **📅 Tento týden** — zítra + 6 dnů, první 2 rozbalené, ostatní sbalené

6. **📊 Trackery** — kartičky s aktuální hodnotou a progress barem pro každou entitu s aspektem Tracker

7. **❓ Nezodpovězené otázky** — top 5

8. **🕐 Naposledy změněné** — top 10 podle `updated_at`

## Aspekty, atributy, tagy

### Aspekty

Aspekt je „role" entity. Můžete jich přiřadit libovolný počet:

| Aspekt | Co přidá |
|---|---|
| **Úkol** | Termín, stav, datum dokončení, priorita, energie |
| **Událost** | Začátek, konec, místo, program — **plus sekce „Úkoly schůzky"** |
| **Projekt** | Stav (Aktivní, Plánovaný, Pozastavený, Dokončený, Archivovaný), začátek, termín, cíl, rozpočet. Dashboard se sekcemi pro úkoly, cíle, dokumenty atd.; je-li projekt v portfoliu, nahoře cesta *Portfolio › nadřazený projekt › projekt* |
| **Portfolio** | Poslání, druh, vlastník, stav, období od–do, rytmus revize, příští a poslední revize, rozpočet. Sdružuje související projekty i jejich podprojekty: souhrn, signály, karty projektů, cíle, časová osa, revize (viz kapitola Portfolio) |
| **Plán** | WBS tabulka úkolů s termíny, předchůdci, stavy, propojením s entitami |
| **Tracker** | Hodnota, jednotka, cíl, historie změn. V detailu se hodnota mění tlačítky −10, −1, +1, +10 (násobky kroku) a zapíše se až tlačítkem „💾 Uložit hodnotu" — volitelně s poznámkou; „Zahodit" změnu zruší. Pod grafem jsou **📈 Statistiky** z historie: shrnutí několika větami, vývoj za 7 a 14 dní, měsíc, čtvrtletí, půlrok, rok a celé sledování (změna v hodnotě i v %, přírůstky a úbytky, min–max, tendence), průměrné tempo za den až rok, srovnání s předchozím obdobím, trend a jeho pravidelnost, série, cíl (zbývá, odhad dosažení, potřebné tempo do konce měsíce, čtvrtletí a roku), rekordy, charakter změn, aktivita zapisování a prognóza |
| **Diagram** | PlantUML zdroj + náhled, kopírovací akce |
| **Strukturovaný dokument** | Outline editor s vlastními styly, číslováním (arabsky/písmena/římsky, víceúrovňové), nadpisy H1–H6, sbalitelnými sekcemi a Markdown bloky; export do MD i DOCX (revize z CriticMarkup) |
| **Prezentace / Slide** | Slide-by-slide režim s timer (T/R klávesy, MM:SS / H:MM:SS) |
| **Cíl, Otázka, Rozhodnutí, Nápad** | Specifická pole |
| **Poznámka, Dokument, Zdroj, Záložka** | URL (s tlačítky 📋 URL / 📋 Markdown), autor, datum |
| **Osoba, Organizace** | Kontaktní údaje, vazby |
| **Komunikace** | Směr, kanál (e-mail, telefon, schůzka…), předmět, výsledek |
| **🔒 Zabezpečené** | AES-GCM 256 šifrování obsahu, per-entity heslo |

**Vlastní aspekty**: v Nastavení můžete definovat vlastní aspekty s libovolnými poli těchto typů: text, textarea (markdown), číslo, datum, datum+čas, URL, e-mail, telefon, checkbox, select, vazba na jinou entitu, **složený text/markdown** (vyhodnocuje se ze vzorce), **zdrojový kód** (sbalitelný blok s 📋 Kopírovat). Vlastnímu aspektu lze přiřadit **ikonu (emoji)**, která se pak zobrazuje u entity i v seznamech.

V Nastavení se u vestavěných i vlastních aspektů v seznamech zobrazuje jejich **ikona** — u vestavěných v seznamu se zaškrtáváním, u vlastních v samostatném sloupci tabulky.

### Atribut typu „Zdrojový kód"

Speciální atribut bez markdown nástrojů — uloží přesně to, co tam dáte (JSON data, snippet kódu, šablona, libovolný text). V čtení se zobrazí ve sbalitelném `<details>` s tlačítkem 📋 **Kopírovat**.

### Placeholdery `((Atribut))` v textu

Kdekoli v markdown obsahu nebo v textarea atributu můžete použít `((Atribut))` nebo `((Aspekt/Atribut))` — při zobrazení se nahradí hodnotou. Funguje rekurzivně: při `{{include:B}}` z entity A se placeholdery v body B vyhodnocují podle B (její vlastní atributy).

Speciální placeholdery:
- `((Název))` — název entity
- `((Aspekty))` — seznam aspektů
- `((Tagy))` — seznam tagů

Pod každou markdown textarea je tlačítko **📎 Vložit…** otevírající dialog se všemi dostupnými placeholdery z entity, abyste je nemuseli psát ručně.

Hodnota placeholderu se bere jako **údaj, ne jako zápis**: když datum `15. 3. 2026` nebo hodnota začínající na `- `, `# `, `>` či `|` stojí na začátku řádku, nezaloží odrážku, nadpis ani citaci. Formátování uvnitř řádku (například `**tučně**`) funguje dál a víceřádkové hodnoty vypočítaných polí se pořád vykreslují jako plnohodnotný Markdown.

Placeholder, který PIM nezná, zůstane v textu tak, jak je napsaný — překlep v názvu pole tedy poznáte na první pohled. Totéž platí pro `((deník))` a `((dokument))` u entity, která příslušný aspekt nemá.

### Inline-select `(!a/b/|c!)`

Šablona `(!ano/|ne/možná!)` se v read modu vyrenderuje jako `<select>` se žlutým chipem. Klik změní hodnotu → debounce save (přepíše `|` na novou pozici). Vedle selectu je tlačítko **🔒 Zafixovat výběr**, které vybraný text vloží jako prostý text (nahradí celé `(!...!)`).

V exportu / include / tisku / kopírování se inline-select převede na `(!c!)` (jen vybraná hodnota mezi vykřičníkovými závorkami). V JSON exportu se zachová kompletní formát pro přenos.

### Tagy

Volné štítky, ke kterým může entita patřit. V Inboxu, Nástěnce a Vše lze filtrovat. V „Pokročilých filtrech atributů" lze vytvořit komplexní podmínky s 15 operátory.

## Markdown obsah

Tělo entity je v markdownu s rozšířeními:

- **CommonMark + GFM** — nadpisy H1–H6, tučně, kurzíva, ~~přeškrtnuté~~, ==zvýrazněné==, kód, citace, seznamy, tabulky, obrázky
- **Wiki odkazy**: `[[Název entity]]` nebo `[[id:abc-123|popisek]]`
- **Odkaz podle čísla entity**: `#42` — číslo najdete v sekci Meta v detailu entity
- **Include (transkluze)**: `{{include:Název entity}}` — vloží obsah jiné entity (s rekurzivním placeholderem)
  - Podle vnitřního ID: `{{include:id:<id entity>}}` — nerozbije se při přejmenování cílové entity
  - **Úrovně nadpisů se srovnají podle místa vložení** — viz níž
- **Markdown úkoly**: `- [ ] úkol`, `- [x] hotovo` (s tlačítkem **→ Entita** v anotačním režimu pro převod na samostatný Task s vazbou `partOf`)
- **CriticMarkup**: `{++přidat++}`, `{--smazat--}`, `{==zvýraznit==}`, `{>>poznámka<<}`, `{~~staré~>nové~~}` (substituce) — editor revizí s krok-za-krokem
- **Private bloky**: `~~~private … ~~~` — viditelné jen v aplikaci, ne v exportu/include
- **Footnotes**: `[^1]` + `[^1]: text`
- **Placeholdery**: `((Atribut))` — viz výše

### Úrovně nadpisů při includu

Vložená entita se chová jako **podúroveň toho místa, kam ji vkládáte**. Její nejvyšší
nadpis dostane úroveň o jednu hlubší, než je **nejbližší nadpis nad includem**, a ostatní
nadpisy si proti němu udrží rozestupy.

Příklad — v entitě *Hlavní dokument* máte:

```
# Hlavní dokument
## Kapitola
{{include:Část}}
```

a v *Části* jsou nadpisy úrovní 1 a 2. Zobrazí se jako **3 a 4**, tedy jako podkapitoly
té *Kapitoly*.

**Počítá se z toho, co ve vložené entitě opravdu je**, ne z pevného čísla. Když má *Část*
jen nadpisy úrovní 4 a 5, zobrazí se na témže místě taky jako **3 a 4**. Dokument
sestavený z částí, které někdo psal od `#` a jiný od `####`, tak vyjde srovnaný.

Co z toho dál plyne:

| Situace | Co se stane |
|---|---|
| Include pod nadpisem 1 | vložené začne na 2 |
| Include pod nadpisem 3 | vložené začne na 4 |
| **Nad includem žádný nadpis** | **neposouvá se nic** — vložená entita si nechá vlastní úrovně |
| Dva includy pod jedním nadpisem | oba začnou na téže úrovni, druhý se nezanoří pod první |
| Nadpis napsaný **za** includem | zůstává tam, kde jste ho napsali |
| Include v includu | skládá se dál o úroveň hlouběji |
| Přetečení za úroveň 6 | slije se do 6 — hlubší nadpis HTML nemá |

Dvě věci, které se **nemění**: zdrojový text vložené entity (srovnání je jen zobrazovací,
do dat nikdo nepíše) a `#` uvnitř bloků kódu (tam je to komentář, ne nadpis).

Platí to **všude stejně** — na obrazovce, v exportu, v tisku, při kopírování zdroje,
v podkladech pro umělou inteligenci, při pushi na GitHub i ve vygenerovaném offline
prohlížeči.
- **Automatické čítače**: `((#))` = úroveň 1, `((##))` = úroveň 2 atd.; `((#.##))` vypíše víceúrovňové číslo (např. `1.2`) — poslední úroveň se zvyšuje, vyšší se jen čtou, hlubší se při zvýšení vynulují. `((#jméno))` = pojmenovaný průběžný čítač pro celou entitu (každé jméno běží nezávisle)
- **Vložení strukturovaného dokumentu**: `((dokument))` vloží na dané místo v těle obsah aspektu „Strukturovaný dokument" této entity (jako Markdown)
- **Vložení deníku**: `((deník))` vloží na dané místo v těle deník této entity od nejstaršího záznamu (jen u aspektu „Deník")
- **Inline-select**: `(!a/b/|c!)` — viz výše
- **Inline anotace**: `(>text)` — zůstává ve zdroji, zobrazí se jako anotační bublina; do exportu/tisku/kopírování nejde (viz sekce Anotace)
  - Text anotace smí obsahovat závorky, typicky odkazy na odstavce: `(>viz odstavec (2) zákona)`. Musí být **vyvážené** — osamocená `(` nebo `)` způsobí, že se zápis za anotaci nepovažuje a zůstane v textu tak, jak je napsaný.

## Nástroje nad textovým polem

Pod každým markdownovým polem (tělo entity, textové atributy) je lišta s nástroji:

- **📎 Vložit…** — vloží dynamický prvek: wiki odkaz, include (transkluzi), status chip, příznak nebo (v entitě) placeholder atributu
- **📥 Vložit z HTML** — vezme formátovaný text ze schránky (např. zkopírovaný z webové stránky) a **převede ho na Markdown** vložený na pozici kurzoru. Zvládá nadpisy, tučné/kurzíva/přeškrtnuté, odkazy, obrázky, seznamy (i vnořené a úkoly), tabulky, citace a kód. Když ve schránce HTML není, vloží prostý text
- **📝 Revize** — správce CriticMarkup revizí (krok za krokem přijmout/odmítnout)
- **🔍 Korektor** — kontrola pravopisu (Korektor ÚFAL). Návrhy oprav lze přijmout jedním kliknutím; opravy se zapisují přímo do textu a spolehlivě i v textech s diakritikou a emoji
- **🧹 Lint** — kontrola syntaxe markdownu

Když v poli **označíte text**, objeví se lišta „Z označeného textu" s dalšími akcemi:

- **📤 Do nové entity…** — výběr přesune do nové entity (jako její obsah) a místo něj vloží **wiki odkaz**, **include** nebo **status**. Jako návrh názvu se předvyplní **celý první řádek výběru**, ať je jakkoli dlouhý (z nadpisu se odeberou mřížky); název jde v dialogu přepsat. V dialogu můžete rovnou zaškrtnout, do kterých **projektů** (převzatých ze zdrojové entity) má nová entita patřit
- **➕ Critic vložení / ➖ Critic odstranění / 🔄 Critic náhrada** — obalí výběr značkou CriticMarkup
- **🖍 Zvýraznění** — obalí výběr do `{==…==}`
- **💬 Komentář** — přidá za výběr komentář `{>>…<<}` (kurzor rovnou uvnitř komentáře)
- **🔗 Jako odkaz** — z výběru udělá text markdownového odkazu a jako URL vloží obsah **schránky**. Postup: zkopírujte si někde URL (Ctrl+C), pak označte text a klikněte — vznikne `[text](URL ze schránky)`

Každá akce s výběrem se navíc **ohlásí odečítači obrazovky** (přes aria-live), takže i bez zraku víte, co se stalo.

### Klávesové zkratky při editaci markdownu

Když píšete v markdownovém poli (tělo entity, sekce, odkládací prostor), fungují zkratky (na Macu ⌘ místo Ctrl):

| Klávesa | Akce |
|---|---|
| `Ctrl+B` | Tučné `**text**` |
| `Ctrl+I` | Kurzíva `*text*` |
| `Ctrl+K` | Odkaz — je-li ve schránce URL, vloží `[text](url)` a kurzor dá na název; jinak `[text]()` a kurzor mezi závorky |
| `Ctrl+H` | Nadpis stejné úrovně jako poslední nadpis nad kurzorem (jinak H2) |
| `Ctrl++` | Označené jako Critic vložení `{++…++}` |
| `Ctrl+-` | Označené jako Critic odstranění `{--…--}` |
| `Ctrl+.` | Označené jako Critic náhrada `{~~…~>…~~}` |
| `Ctrl+=` | Označené jako zvýraznění `{==…==}` |
| `Ctrl+Shift+K` | Vložit wiki odkaz na entitu |
| `Ctrl+Shift+E` | Vložit include `{{include:…}}` |
| `Ctrl+Shift+S` | Vložit status `{{status:…}}` |
| `Ctrl+Shift+I` | Vložit příznak (nabídka emoji) |
| `Ctrl+Shift+M` | Z označeného textu vytvořit novou entitu |
| `Ctrl+Shift+A` | Přejít na lištu akcí s označeným textem |
| `Ctrl+Shift+G` | Označený text poslat umělé inteligenci s vlastním zadáním |

### Skrytí hotových úkolů

Pokud má obsah (nebo markdownový atribut) zaškrtnuté úkoly `- [x]`, objeví se tlačítko pro jejich **skrytí v náhledu** — text se nezmění, jen se přehledně schovají splněné položky.

## Tagy při zakládání entity u schůzky a u projektu

Když zakládáte úkol nebo entitu **u schůzky** (sekce Úkoly schůzky → *+ Přidat úkol*)
nebo **u projektu** (dashboard projektu → *+ Nový úkol / + Nová entita do tohoto
projektu*), nabídnou se vedle voleb projektů i **zaškrtávátka s tagy**:

- **tagy té schůzky či projektu** — ty jsou **předzaškrtnuté**;
- **tagy věcí, které na ni mají vazbu** (úkoly, dokumenty, nadřazený projekt…) —
  ty se jen nabízejí, samy se nepřidají. U každého je počet výskytů v okolí.

U schůzky je seznam přímo v kartě, u projektu v **rozbalovacím bloku 🏷 Tagy**,
protože formulář je na dashboardu vidět pořád. **V hlavičce bloku je vidět, kolik
tagů je zaškrtnutých** („2 z 6 zaškrtnuto") a číslo se mění, jak zaškrtáváte —
takže i se sbaleným blokem víte, co nová entita dostane. Použité tagy jsou
nakonec i v hlášce po vytvoření.

Když v okolí není ani jeden tag, blok se vůbec nezobrazí.

## 🏷 Rychlá úprava tagů entity

Tlačítko **🏷 Tagy** v liště detailu, klávesa <kbd>l</kbd> (v detailu i nad
označeným řádkem v tabulce entit) nebo příkaz **🏷 Tagy entity…** v paletě otevřou
seznam tagů se zaškrtávátky.

- **Nahoře jsou tagy, které entita má** (zaškrtnuté), pod nimi ostatní **seřazené
  podle četnosti** — nejpoužívanější první. U každého je v závorce, kolikrát se
  v bázi používá.
- **Filtr nahoře** hledá bez ohledu na diakritiku a velikost písmen.
  <kbd>Enter</kbd> přepne jedinou nalezenou položku (takže jde i odebírat).
  Když filtru nic neodpovídá, <kbd>Enter</kbd> nebo **+ Přidat** z napsaného textu
  udělá **nový tag** — rovnou přiřazený. Prázdný filtr a <kbd>Enter</kbd> uloží.
- **Pořadí seznamu se zaškrtáváním nepřeskládává.** Zaškrtnutý tag nevyskočí
  nahoru, takže položky neujíždějí pod kurzorem a druhý klik trefí to, na co
  míříte.
- **Do dat se nesahá, dokud nedáte Uložit.** Dole běží počítadlo („3 přiřazeno ·
  +2 −1") a **Zrušit beze změn** nechá tagy přesně tak, jak byly. Escape se na
  zahození rozdělané práce zeptá; když jste nic nezměnili, zavře se rovnou.

Uloží se jen to, co se opravdu změnilo: beze změn se entitě nezvedne ani
`updated_at`. Tagy se ukládají malými písmeny.

Je to úprava tagů **jedné** entity. Na hromadnou práci nad jejím okolím je
matice níž.

## ✅ Panel úkolu v detailu

Má-li entita aspekt **Úkol**, je nad seznamem atributů proužek, ve kterém se dá
úkol odbavit bez otevírání editace:

| Co | K čemu |
|---|---|
| **Stav** (rozbalovací pole) | přepnout K udělání / Probíhá / Čeká / Hotovo / Zrušeno |
| **Termín** | vypsaný i s tím, jak je naléhavý („Po termínu (2 dny)", „Dnes", „Zítra"). **Ukazuje se i když žádný není** — napsáno „bez termínu" |
| **⏰ Nastavit termín / Přeplánovat** | otevře dialog, kde jde termín zadat **slovy** („zítra", „do pátku", „za 3 dny"), vybrat z kalendáře, nebo ho **vymazat** |

Nabídka stavů se bere z definice aspektu Úkol, takže vlastní stav přidaný
v Nastavení se tu objeví sám.

Přepnutí na **Hotovo** doplní čas dokončení (a zastaví případný běžící časoměr);
návrat zpátky ho zase zruší. Hotový i zrušený úkol je v panelu poznat zešednutím.

Stav a termín se proto **už neopakují v seznamu atributů** pod panelem — jsou
jednou, nahoře. Ve vygenerovaném offline prohlížeči panel není (needituje se
tam), takže tam stav i termín zůstávají mezi atributy jako dřív.

## 🧩 Rychlá úprava aspektů entity

Totéž pro aspekty: tlačítko **🧩 Aspekty** v liště detailu, klávesa <kbd>k</kbd>
(v detailu) nebo příkaz **🧩 Aspekty entity…** v paletě.

Proč zrovna <kbd>k</kbd>: <kbd>a</kbd> v detailu přepíná anotační režim
a <kbd>Shift+A</kbd> je navigace na pohled „Vše". <kbd>k</kbd> je volné, je ve slově
„as**pek**t" a leží hned vedle <kbd>l</kbd> pro tagy. **Nad označeným řádkem
v tabulce entit** otevírá aspekty pořád <kbd>a</kbd>, jako dřív.

Chová se stejně jako seznam tagů — přiřazené nahoře, ostatní podle četnosti, filtr,
počítadlo, zápis až na Uložit. Dva rozdíly:

- **Nové aspekty tudy nevznikají.** Vybírá se z nabídky; vlastní aspekt se zakládá
  v Nastavení, kde se mu dají pole. Proto tu není tlačítko **+ Přidat**.
- **Odebráním aspektu se hodnoty jeho polí nesmažou**, jen se přestanou zobrazovat.
  Když si aspekt vrátíte, hodnoty tam pořád jsou.

## 📁 Rychlá úprava projektů entity

Tlačítko **📁 Projekty** v liště detailu, klávesa <kbd>p</kbd> (v detailu i nad
označeným řádkem v tabulce entit) nebo příkaz **📁 Projekty entity…** v paletě otevře
seznam všech projektů se zaškrtávátky. **Zaškrtnutý projekt = entita je jeho součástí**
(vazba „je součástí"), odškrtnutím se vazba odebere.

Chová se stejně jako seznam aspektů — přiřazené nahoře, ostatní podle počtu položek,
filtr, zápis až na Uložit. Dialog sahá **jen na vazby „je součástí" k aktivním projektům**;
vazba ke schůzce, k nadřazenému úkolu nebo k archivovanému projektu zůstává. Projekt
nenabízí sám sebe ani své podprojekty. Nové projekty tudy nevznikají.

Mimo detail skáče <kbd>p</kbd> dál na první panel; v detailu na panel vede
<kbd>Alt+Shift+P</kbd>.

## 🏷 Tagy vazeb (matice)

Tlačítko **🏷 Tagy vazeb…** v sekci **Vazby** v detailu entity (a stejný příkaz
v paletě) otevře tabulku, ve které jsou:

- **řádky** — entita sama a **všechny entity na ni navázané oběma směry**:
  strukturované vazby, relace v atributech i odkazy v textu (wiki, include).
  **Včetně těch, které nemají žádný tag** — právě ty se při ručním tagování
  nejčastěji přehlédnou;
- **sloupce** — **jen tagy, které se v tomhle okolí někde vyskytují**, ne všechny
  tagy databáze. U každého je počet („4/19"), takže je hned vidět, co má skoro
  všechno a co jediná entita.

Zaškrtáváním se tagy přidávají a odebírají. **Do dat se nesahá, dokud nedáte
Uložit** — změněné buňky jsou zvýrazněné, dole běží počítadlo („+3 tagy, −1 tag
u 3 entit") a **Zrušit beze změn** nechá data přesně tak, jak byla. Uloží se jen
entity, které se opravdu změnily.

Záhlaví řádků i sloupců se při posouvání drží na místě a po mřížce se dá chodit
**šipkami**. Archivované entity se v matici nezobrazují.

### Filtr „jen bez" v hlavičce sloupce

Pod názvem každého tagu je zaškrtávátko **„jen bez"**. Zapnete ho a v tabulce
zůstanou jen entity, které ten tag **nemají** — přesně ty, u kterých ho nejspíš
chcete doplnit.

**Nepřepočítává se průběžně.** Filtr se použije ve chvíli, kdy ho zapnete, a pak
drží: co si zaškrtáte, zůstane vidět, takže se dá pokračovat. Když chcete seznam
srovnat s aktuálním stavem, je na to tlačítko **↻ Přepočítat**; **✕ Zrušit filtr**
vrátí všechny řádky.

Zapnout jde víc sloupců naráz — pak zůstanou entity, které nemají **ani jeden**
z vybraných tagů. Entita, ze které matice vychází (první řádek), zůstává vidět
vždycky; je to kotva, ze které se tag rozšiřuje. Šipky skryté řádky přeskakují.

## Víc řádků v názvu = víc položek

Do políčka s názvem jde vložit (nebo napsat přes <kbd>Shift+Enter</kbd>) **víc řádků**
a z každého vznikne vlastní položka. Každý řádek se vyhodnotí **zvlášť**, přesně jako
kdybyste ho zadali sám: termín z názvu, pravidlo úkol/událost, markdown odkaz.
Společné nastavení formuláře — **zvolený projekt, zaškrtnuté tagy, vybraný aspekt** —
dostanou všechny.

Funguje to v pěti formulářích:

| Kde | Co vznikne |
|---|---|
| ✓ **Rychlý úkol** (dialog) | úkoly/události, všechny do projektu ze selectu |
| **+ Nový úkol** u projektu | úkoly/události v tom projektu, se zaškrtnutými tagy |
| **+ Nová entita** u projektu | entity zvoleného aspektu v tom projektu |
| **+ Přidat úkol** u schůzky | úkoly/události, zmíněné schůzkou a v zaškrtnutých projektech |
| **+ Nová entita** u schůzky | entity zvoleného aspektu, zmíněné schůzkou |

Příklad — do Rychlého úkolu s vybraným projektem vložíte:

```
odeslat fakturu zítra
Porada úterý 10:00
zavolat Petrovi
```

a vzniknou tři položky: úkol s termínem na zítřek, **událost** v úterý 10:00–11:00
(protože je tam čas) a úkol bez termínu. Všechny tři jsou součástí vybraného projektu.

Prázdné řádky se přeskakují. U jednoho řádku se nic nemění — i hláška je stejná
jako dřív; u víc řádků přijde jedna souhrnná místo deseti přes sebe.

**<kbd>Enter</kbd> formulář odešle, <kbd>Shift+Enter</kbd> přidá další řádek.** Je to
napsané u každého z těch pěti políček. Platí to i na telefonu a tabletu: klávesa pro
nový řádek na softwarové klávesnici formulář odešle stejně jako Enter, takže se víc
řádků zadává vložením ze schránky (to se nijak neomezuje), ne psaním.

### Markdownový seznam jde vložit, jak je

Z každého řádku se sundá **značka seznamu a mezery na obou koncích**, takže vložený
seznam se nemusí předem uklízet:

| Řádek | Vznikne položka |
|---|---|
| `- zavolat Petrovi` | zavolat Petrovi |
| `* zavolat Petrovi` | zavolat Petrovi |
| `+ zavolat Petrovi` | zavolat Petrovi |
| `• zavolat Petrovi` | zavolat Petrovi |
| `1. napsat zápis` | napsat zápis |
| `2) napsat zápis` | napsat zápis |
| `- [ ] odeslat fakturu zítra` | odeslat fakturu — s termínem na zítřek |
| `[x] nachystat podklady` | nachystat podklady |

Zaškrtnutý úkol (`[x]`) se zahodí stejně jako nezaškrtnutý — vznikne obyčejný úkol
ve stavu *K udělání*, zaškrtnutí se nepřenáší.

**Datum na začátku řádku se neodřezává.** `1. října odevzdat` i `15. 3. 2027 odevzdat`
zůstanou celé, takže se z nich termín pořád rozpozná; pořadové číslo se sundá jen tam,
kde za ním žádné datum nenásleduje. Cena za to je, že název, který opravdu začíná
pořadovým číslem (`2. kolo jednání`), o něj přijde. Takový název zadejte jinak
(`Druhé kolo jednání`, `Jednání – 2. kolo`) nebo pořadí doplňte po založení.

Odrážka musí mít za sebou mezeru, takže `-5 °C naměřeno` ani `*tučně* v názvu` se
nijak nemění.

## Úkol, nebo událost? Rozhoduje čas v názvu

Všude, kde se entita zakládá **jen z názvu** — ✓ Rychlý úkol (nástěnka i dialog),
*+ Nový úkol* u projektu, *✓ Nový úkol* u schůzky — platí jedno pravidlo:

| Co napíšete | Co vznikne |
|---|---|
| `odeslat fakturu 30.6.` — **jen den** | **Úkol** s termínem 30. 6. |
| `porada úterý 10:00` — **den a začátek času** | **Událost** v úterý 10:00–11:00 |
| `porada úterý 10:00–12:00` — **den a rozsah** | **Událost** v úterý 10:00–12:00 |

Když je zadaný jen začátek, událost trvá **hodinu**. Rozsah jde napsat několika
způsoby: `10:00–12:00`, `10:00-12:00`, `od 10 do 12`, a za dnem i zkráceně `10-12`.
Samotný čas bez dne znamená **dnes**. Rozsah přes půlnoc skončí správně až druhý den.

**Neurčitá část dne událost nedělá.** `schůzka ve středu ráno` je pořád úkol
s termínem na středu a slovo „ráno" zůstane v názvu — není to začátek času a nikam
by se neuložilo.

Tam, kde aspekt vybíráte sami — *+ Nová entita* v navigaci, u projektu i u schůzky
— se nic nehádá: platí, co jste zvolili. Datum z názvu se ale doplní i tam, do toho
pole, které zvolený aspekt má:

| Zvolený aspekt | Kam se datum doplní |
|---|---|
| **Úkol** | termín (jen datum; případný čas zůstane v názvu, protože termín čas neumí) |
| **Událost** | začátek, a je-li v názvu čas, i konec |
| ostatní | nikam — datum se z názvu **nevyřízne**, nebylo by kam ho uložit |

U *+ Nová entita* se název píše do editoru, takže datum se doplní **až při
ukončení editace** — a je jedno, jestli odejdete tlačítkem **Hotovo**, Escapem
nebo klávesou `U`. Co se doplnilo, oznámí hláška („Z názvu doplněn termín 9. 10.").

Doplňuje se **jen do prázdného pole**. Úkol, který termín už má, se při další
editaci nezmění — a nezmění se mu ani název.

### Kde se datum z názvu doplní

| Jak entitu zakládáte | Co rozhoduje |
|---|---|
| ✓ **Rychlý úkol** (dialog, `t`, `Alt+Shift+T`) | čas v názvu → Úkol, nebo Událost |
| *+ Nový úkol* u projektu, *✓ Nový úkol* u schůzky | totéž pravidlo |
| *+ Nová entita* — v navigaci, u projektu, u schůzky | zvolený aspekt |
| **Vytvořit související entitu** | zvolený aspekt |
| **Entita z vybraného textu** (`Ctrl+Shift+M`) | zvolený aspekt |
| **→ Entita** z markdown úkolu | vždy Úkol |
| **Nová entita ze šablony** | aspekty šablony (termín, který nastaví sama, má přednost) |
| + **Rychlé zachycení** do Inboxu | nikde — vzniká Poznámka |

U cest, které vkládají do textu **wiki odkaz** (→ Entita z markdown úkolu, entita
z vybraného textu), míří odkaz na **uklizený** název — tedy na ten, pod kterým
entita opravdu vznikla.

**Zachycení do Inboxu** termín záměrně neparsuje: vzniká Poznámka, která pole na
datum nemá, a vyříznout datum z názvu by znamenalo ztratit ho.

### Co se dá napsat do názvu

**Den v týdnu** v prvním, druhém i čtvrtém pádě, s předložkou i bez ní:
`středa`, `ve středu`, `v sobotu`, `do pátku`, `od středy`, `na pátek`,
`do pondělka`, `příští úterý`, `nejpozději v pátek`. Druhý pád (`do pátku`) je
u termínů nejčastější tvar — dokud ho parser neznal, úkol zůstal bez termínu
a `udělat do pátku 10:00` si navíc sedlo na dnešek.

**Relativní den:** `dnes`, `zítra`, `pozítří`, `včera`, a ve druhém pádě taky
`do zítřka`, `do pozítřka`. Dál `za 3 dny`, `za týden`, `za 2 týdny`, `za měsíc`,
`za 3 měsíce`.

**Konec týdne a měsíce:** `do konce týdne` je nejbližší **pátek** (v sobotu
a v neděli ten příští), `do konce měsíce` je **poslední den** tohoto měsíce.

**Konkrétní datum:** `15.6.`, `15.6.2026`, `2026-07-01`, a také se **jménem
měsíce**: `1. října`, `15. března 2027`, `do 3. června`. Bez roku se bere
nejbližší budoucí výskyt.

Předložka (`do`, `od`, `na`, `k`, `v`, `ve`) i slovo `nejpozději` se vyřezávají
spolu s datem, takže z `odeslat fakturu do 30.6.` zbude `odeslat fakturu` a v názvu
nezůstane viset osamělé „do".

**Čas:** `10:00`, `v 10:00`, `ve 14.30`, `10h`, `v 10 hodin`, `v 9`, `ve 14`,
`od 9` a rozsahy výše. U holé hodiny je **předložka podmínkou** — bez ní by se za
čas bralo každé číslo v názvu, takže `Kapitola 10 dopsat` ani `Objednat 3 ks`
žádný čas nemají. Ze stejného důvodu `v 1. kapitole` není 1:00: tečka za číslem
čas vylučuje.

Co parser schválně **nerozpozná**: číslo bez předložky a bez dvojtečky
(`Kapitola 10`), rozsah bez rozpoznaného dne (`verze 2-3`, `Porada 9-11`),
samotný rok (`Rozpočet na rok 2026`, `Projekt Horizont 2030`) a vypsané řadové
číslovky (`prvního října`).

## Sekce v detailu entity

Pod obsahem entity jsou sekce, které se počítají z jejího textu. Čtyři z nich jsou
**rozbalené hned** — mají být vidět, ne se k nim proklikávat:

| Sekce | Co je v ní |
|---|---|
| **Nedokončené položky (N)** | Nezaškrtnuté `- [ ]` úkoly z obsahu a textových polí, seskupené podle pole a nadpisu |
| **Příznaky (N)** | Výskyty sledovaných příznakových emoji, s tlačítky na změnu a odstranění |
| **💬 N komentářů v textu** | CriticMarkup komentáře `{>>…<<}` z obsahu |
| **Anotace** | Inline anotace `(>…)` z obsahu |

Sbalení nebo rozbalení si aplikace pamatuje, dokud jste u entity — po překreslení
zůstanou tak, jak jste je nechali.

### Odškrtávání úkolů ze seznamu

V **Nedokončených položkách** má každý úkol **zaškrtávátko**. Zaškrtnutím se úkol
označí za hotový přímo ve zdrojovém textu (`- [ ]` → `- [x]`) — nemusíte kvůli tomu
otevírat obsah entity. Klepnout jde i na text úkolu, ne jen na čtvereček.

Hotový úkol ze seznamu zmizí (je to seznam *nedokončených*) a počet v hlavičce klesne.
Zapisuje se přesně na ten řádek, ze kterého úkol pochází, takže dva stejně znějící
úkoly se nepletou — a úkol z textového atributu se zapíše do atributu, ne do obsahu.
Když se text mezitím změní tak, že úkol na svém řádku není, aplikace **nezapíše nic**
a řekne to.

## Přílohy 📎

Entita může mít soubory. Ukládají se do prohlížeče (IndexedDB) a když je nastavený
GitHub, při nejbližší synchronizaci se nahrají do repozitáře — v seznamu to poznáte
podle stavu: ⏳ čeká na nahrání, ☁ na GitHubu, 💾 jen v prohlížeči.

**Přidat přílohu jde dvěma způsoby:**

| Odkud | Jak |
|---|---|
| **z režimu čtení** | tlačítko **📎 Přidat přílohu** v sekci Přílohy, nebo týž příkaz v paletě (`F1`) |
| **z editace entity** | dropzona „Přetáhněte soubory sem" — umí i přetažení myší a víc souborů najednou |

Obě cesty se chovají stejně: ptají se na název (pokud už entita nějakou přílohu má,
dá se **použít název existující přílohy** a nahrát tak novou verzi téhož souboru)
a soubor uloží stejným způsobem.

Jeden rozdíl tu je, a je záměrný: **přidání z režimu čtení se rovnou uloží**
a naplánuje nahrání na GitHub. V editaci se neukládá, protože tam na to navazuje
tlačítko **Uložit entitu**, které uloží všechno najednou.

Tlačítko v sekci je vidět jen u entity, která **už nějakou přílohu má** — bez příloh
se celá sekce nevykresluje. Pro první přílohu použijte příkaz z palety nebo editaci.

Odebrat přílohu jde dál jen v editaci; v režimu čtení se dá stáhnout, u obrázku je
náhled a u zvuku přehrávač.

### Přílohy v balíčcích: offline prohlížeč a přenos mezi PIMy

Soubory příloh se dají poslat ven ve třech balíčcích a **všechny tři mají stejnou
vnitřní cestu** `attachments/<id>/<název souboru>`. To `<id>` je identifikátor
přílohy, takže se dvě přílohy se stejným jménem nikdy nepřepíšou — a je to tatáž
cesta, jakou přílohy mají v repozitáři na GitHubu.

| Balíček | Kde se dělá | Co je uvnitř |
|---|---|---|
| **Offline prohlížeč s přílohami** | Stáhnout statický prohlížeč → „Soubory příloh" | HTML prohlížeče, `attachments/…`, ČTI-MĚ |
| **Přenos entit mezi PIMy** | Export dat → JSON → „I soubory příloh" | `pim-export.json`, `attachments/…`, ČTI-MĚ |
| **Prohlížeč jen z části entit** | Export dat → HTML prohlížeč → „I soubory příloh" | HTML prohlížeče, `attachments/…`, ČTI-MĚ |
| **Záloha celé báze** | Nastavení → Data → Stáhnout ZIP | `pim.json`, `attachments/…`, README |

**Co jde do JSON exportu a balíčku pro přenos.** V dialogu Export dat jsou u formátu JSON
dvě zaškrtávátka, obě výchozí zapnutá:

- **Exportovat i s komentáři** — vypnuto: entity odejdou bez komentářů.
- **Exportovat sledování času** — vypnuto: odeberou se záznamy sledování času
  i aspekt Sledování času; ostatní aspekty a atributy zůstanou.

**Tagy v exportu.** Pod výběrem rozsahu dialog vypíše **všechny tagy, které entity
v exportu nesou** (s počtem entit), všechny zaškrtnuté. Odškrtnutý tag se z exportovaných
entit odebere a nebude ani v seznamu tagů balíčku — **entity samy v exportu zůstanou**.
Takhle jde poslat ven jen některé tagy, třeba bez interních. Seznam se přepočítá při každé
změně rozsahu. Platí pro JSON, balíček s přílohami i HTML prohlížeč.

**Souhrn před exportem.** Nad tagy je věta *Do exportu půjde N entit* — prázdný export se
tak pozná dřív, než se cokoli stáhne.

**Podle tagů: všechny, nebo aspoň jeden.** U exportu podle tagů se volí, jestli entita musí
mít **všechny zaškrtnuté tagy** (výchozí), nebo stačí **aspoň jeden z nich**. Při „všechny"
a víc zaškrtnutých tagech často nevyhoví nic — souhrn to řekne předem. Excel, JSON
i HTML prohlížeč se teď řídí stejným pravidlem.

**HTML prohlížeč jako formát exportu.** Třetí formát v dialogu Export dat vyrobí
statický prohlížeč (samostatné HTML jen pro čtení) **jen z vybraných entit** — z jedné,
z aktuálního pohledu, podle tagů nebo ručně vybraných. Platí pro něj „Tagy v exportu",
komentáře a „I soubory příloh" (pak se stáhne ZIP). Z jediné entity se prohlížeč otevře
rovnou na ní. Vazby mimo výběr se z něj vypustí.

Volby mění jen export; vaše data zůstávají beze změny.

**Archiv rozbalte celý do jedné složky.** Prohlížeč hledá soubory vedle sebe;
když se HTML přesune jinam a složka `attachments/` zůstane, přílohy přestanou jít
otevřít. Fungují ale obráceně i bez rozbalování: když prohlížeč nahrajete do
kořene svého GitHub repozitáře, kde přílohy už leží, odkazy sednou samy.

V prohlížeči je u přílohy **přímý odkaz na soubor**: název i tlačítko Stáhnout
vedou na soubor v archivu, obrázek se zobrazí jako náhled a zvuk má přehrávač.
Když prohlížeč stáhnete **bez** příloh, je u přílohy napsané „soubor není součástí
tohoto exportu" — místo tlačítka, které by jen zahlásilo chybu.

**Soubory zabezpečených entit se do prohlížeče nebalí.** Šifrují se jen atributy,
samotný soubor zašifrovaný není a příjemce by ho dostal čitelný. Kolik souborů to
bylo, se po stažení napíše. V záloze celé báze tyhle soubory naopak jsou — ta je
pro vás, ne pro cizího.

**Přílohy, které jsou jen na GitHubu** a v tomhle prohlížeči jste je ještě neotevřel,
se při skládání balíčku stáhnou (chvíli to trvá, průběh je vidět ve stavovém řádku).
Co se stáhnout nepodaří, se vypíše — žádná příloha nezmizí potichu.

**Import balíčku do druhého PIM** pozná ZIP i prostý JSON. U ZIPu se soubory obnoví
do cílového PIM a náhled před importem řekne, kolik jich v balíčku je. **Opakovaný
import téhož balíčku nic nezdvojí** — přílohy i entity se poznávají podle svého
identifikátoru. Při strategii „Vytvořit nové ID" dostane kopie entity i nové
identifikátory příloh a soubory se obnoví pod nimi.

**Definice aspektů a atributů jdou s entitami.** Balíček nese definice vlastních aspektů,
které exportované entity používají, a import si je bere **vždycky — i u volby „Jen entity“**.
Hodnoty atributů se tak v cílovém PIM ukážou pod svými poli, ne jako vlastní atributy entity:

- aspekt, který cílový PIM nemá, se přidá celý,
- aspekt, který už má, se **doplní** o chybějící pole a u výběrů o chybějící volby —
  místní popisky a typy se nepřepisují; pole s jiným typem se jen nahlásí,
- vestavěný aspekt, který máte v Nastavení vypnutý, se zapne,
- volba **„Vše“** k tomu přidá i ostatní vlastní aspekty z balíčku, uložené pohledy a šablony.

Co se s definicemi stalo, řekne hlášení po importu. U strategie „Vytvořit nové ID“ se
odkazy (vazby i atributy typu relace) přepíšou na nové kopie **jen v importovaných
entitách** — vaše stávající entity dál ukazují tam, kam ukazovaly.

Když balíček soubory nenese (prostý JSON, nebo se soubor nepodařilo zabalit),
dostane příloha stav **„Soubor chybí (nebyl v balíčku)"** — její údaje zůstanou,
ale nepředstírá se, že soubor je k dispozici. Pokud tentýž soubor v cílovém PIM
pod stejným identifikátorem už je, nechá se být.

## 📁 Filtr podle projektu

Pohledy **Úkoly**, **Kalendář**, **Tagy**, **Příznaky**, **Vazby** a **Komentáře** mají
nahoře rozbalovací seznam **📁 Projekt**. Vyberete jeden z **nearchivovaných** projektů
a pohled ukazuje jen to, co k němu patří.

**Volba je společná pro všechny tyto pohledy.** Nastavíte ji jednou a projdete si
podle ní úkoly, kalendář, tagy i komentáře, aniž byste ji pokaždé vybírali znovu.
Že je zapnutá, je vidět v selectu a ve větě pod nadpisem. Vypnete ji volbou
**— všechny projekty —**, nebo z palety příkazů (**Zrušit filtr projektu**);
v paletě je i **Filtrovat na projekt: …** pro každý projekt.

**Co všechno patří k projektu**: projekt sám a všechno, co je do něj zařazené vazbou
**je součástí** — a to i přes mezičlánky. Úkol pod schůzkou pod projektem se tedy
započítá. Ve **Vazbách** se ukáže vazba, jejíž aspoň jeden konec k projektu patří,
aby nezmizely právě ty, které projekt spojují s okolím.

Ve filtrech pohledu **Vše** (a tedy i v **Posledních 100 změněných**, což je tentýž
pohled) najdete konkrétní projekty ve filtru **Projekt** vedle voleb
*Není v žádném projektu* / *Je v nějakém projektu*. Ten filtr se dá uložit do
vlastního pohledu.

Když projekt smažete nebo archivujete, filtr se sám vypne — pohled tedy nezůstane
tiše prázdný.

## Úkoly a interaktivní prvky v komentářích

Komentáře se vykreslují jako Markdown, takže v nich fungují i **markdownové úkoly**
`- [ ] něco`: zaškrtávátko jde zaškrtnout přímo v komentáři a stejně tak funguje
**inline výběr** `(!a/|b!)` i tlačítko **→ Entita**.

**Je to změna komentáře.** Zaškrtnutí přepíše `[ ]` na `[x]` v textu komentáře
a komentář se označí jako upravený (u data se objeví „(upraveno …)"). Jiného
komentáře ani obsahu entity se to nedotkne.

Komentáře v sekci **💬 Komentáře v okolí entity** patří jiným entitám a vypisují
se jen jako text — zaškrtnout se v nich nedá nic. Upravte je v detailu té entity,
ke které patří.

## Sekce Nadpisy — obsah dokumentu

Nad sekcí **Obsah** v detailu entity je sbalená sekce **Nadpisy**: obsah dokumentu
poskládaný z nadpisů obsahu. Položky jsou odsazené podle úrovně nadpisu a klepnutím
se skočí na příslušné místo v textu (a sbalená sekce se cestou rozbalí).

Seznam se staví z toho, co je na obrazovce — jsou v něm tedy i nadpisy z vloženého
obsahu (`{{include:…}}`). Když má entita méně než dva nadpisy, sekce se vůbec
nezobrazuje.

## Odkládací prostor

Rychlé poznámky, výstřižky a dočasné nápady mimo databázi. Otevřete tlačítkem **📌 Odkládací prostor** nebo zkratkou `Alt+Shift+V`. Obsah se ukládá automaticky do prohlížeče a přetrvává mezi sezeními (není součástí databáze ani exportu).

Má vlastní lištu nástrojů: **📎 Vložit…**, **📥 Vložit z HTML** (převod formátovaného textu ze schránky na Markdown), mazání hotových úkolů a — po označení textu — akce nad výběrem včetně CriticMarkup, zvýraznění, komentáře a **🔗 Jako odkaz** (URL ze schránky). Fungují tu i klávesové zkratky pro editaci markdownu. Korektor, Revize a Lint jsou celoobrazovkové režimy dostupné přímo u entit, v odkládacím prostoru nejsou.

## Anotace

Anotace jsou krátké poznámky k jednotlivým řádkům či odstavcům obsahu. **Žijí přímo ve zdrojovém textu** jako zápis `(>text anotace)` na konci daného řádku — text je tak jediným zdrojem pravdy a anotace je vždy pevně svázaná se svým odstavcem (nemůže se „odpojit" ani přemapovat).

**Zápis přímo v textu**: napište `(>poznámka)` kamkoli na řádek. Při zobrazení a při `{{include:…}}` se z toho stane žlutá anotační bublina. Anotace je **prostý text** (ne markdown).

**Panel anotací** pod tělem entity vypisuje všechny anotace, ukazuje, ke kterému odstavci patří, a umožňuje je spravovat: **Upravit** (jednoduché jednořádkové pole, Enter uloží) a **Smazat** — obojí přímo mění `(>text)` ve zdroji.

**Zapnutí anotačního režimu**: klávesa `a` v read modu detailu nebo tlačítko **📝 Anotace**. V režimu se u každého řádku objeví tlačítko **+ Anotace**, které přidá `(>…)` na konec toho řádku.

**Jednotka anotace = jeden řádek**. Pro normální odstavec to znamená celý odstavec; pro **bullet/ordered list** je to **jednotlivá `<li>`**; pro **tabulku** je to **jednotlivý `<tr>`**. U řádku tabulky se anotace vkládá **do poslední buňky**, aby řádek zůstal řádkem tabulky.

**Kam anotace nejde**: **blok kódu** (ohradníky ```` ``` ````) a **vodorovná linka** (`---`) tlačítko **+ Anotace** nenabízejí — vložení `(>…)` by z nich udělalo obyčejný odstavec a obsah by se vykreslil jinak, než jak je napsaný. Anotaci připojte k okolnímu odstavci.

**Kde se anotace zobrazí a kde ne**:
- **Zobrazení a include** (`{{include:…}}`) — anotace se vyrenderuje jako bublina
- **Export, tisk, kopírování zdroje i formátovaného** — anotace se **vynechá** (do výstupu nejde)

**Migrace**: pokud máte ještě staré anotace uložené odděleně (z dřívější verze), při prvním uložení entity se automaticky převedou do textu jako `(>text)` u svého odstavce.

## Editor sekce a nástroje nad ním

V **section-edit režimu** (přepínač `d` v read modu nebo tlačítko „Editovat sekce") otevře
tlačítko ✏️ u nadpisu editor zdroje té jedné sekce. Pod textovým polem jsou stejné nástroje
jako u editace celé entity — **Vložit…**, **Smazat hotové úkoly**, **📝 Revize**,
**Korektor** a **Lint**.

**Lint se v editoru sekce nenabízí.** Kontroluje strukturu celého markdownového
dokumentu — úrovně nadpisů, číslování seznamů, odkazy — a nad výřezem jedné sekce
hlásí nesmysly, protože zbytek těla nevidí. Nad celým obsahem entity funguje dál.

Revize a Korektor jsou celoobrazovkové režimy: detail se překreslí a editor sekce,
který žije jen v otevřené stránce, tím zanikne. Aplikace si proto pamatuje, ze které sekce
jste přišli, a po tlačítku **← Zpět na úpravy** editor sekce **znovu otevře i s textem,
se kterým jste v nástroji skončili**. Úpravu pak uložíte do entity tlačítkem
**💾 Uložit sekci** — teprve tím se zapíše do těla, takže pořád platí, že **✕ Zrušit**
nic nezmění.

**Smazat hotové úkoly** v editoru sekce odstraní zaškrtnuté úkoly jen z té sekce. Před
smazáním se zeptá na potvrzení (stejně jako u celého obsahu) a číslo v závorce se přepočítá
při psaní, takže vždycky ukazuje, kolik úkolů se smaže.

## Pořadí výsledků hledání

Hledá se pořád ve všem — v názvu, tazích, aspektu, atributech, obsahu i komentářích —
ale **výsledky se řadí podle toho, kde se hledaný výraz našel**:

| Pořadí | Kde se výraz našel |
|---|---|
| 1. | na **začátku názvu** |
| 2. | na **začátku slova v názvu** |
| 3. | kdekoli v názvu |
| 4. | v tagu nebo v názvu aspektu |
| 5. | v atributu |
| 6. | v obsahu nebo v komentáři |

U víceslovného dotazu se sčítá nejlepší nález za každé slovo, takže entita, která má
v názvu celý dotaz, je nad tou, co ho má rozesetý po textu. Při stejném skóre rozhoduje
čas poslední změny (novější napřed).

Platí to pro **rychlé hledání v záhlaví**, pohled **Hledání**, pohled **Vše**, hledání
uvnitř uloženého pohledu i pro **paletu příkazů** (tam navíc shoda v názvu přebije shodu
v tagu nebo aspektu).

V seznamech, které mají řazení podle sloupců (Vše, uložené pohledy), platí relevance jen
**dokud si sami nezvolíte řazení** — kliknutí na hlavičku sloupce má přednost. Změna
hledaného textu se vrátí k relevanci. Bez hledaného textu se nic nemění, řadí se jako dřív.

## Odznaky u názvu entity

Kdekoli se entita zobrazuje jako odkaz, můžou být za názvem dva malé odznaky:

| Odznak | Význam |
|---|---|
| `☐N` | počet **nedokončených markdownových úkolů** (`- [ ] …`) |
| `💬N` | počet komentářů |

Úkoly jsou vždy první. Počítají se z těla entity i z textových atributů — stejně jako
filtr *Má nedokončený MD úkol*, takže odznak a filtr nikdy neukazují něco jiného.
Když je vše hotové, odznak zmizí.

## Editor seznamu

V **section-edit režimu** se pod každým markdownovým seznamem objeví tlačítko pro jeho
úpravu. Editor ukazuje seznam i s vnořením a u každé položky nabízí posun, odsazení,
vložení, rozdělení, sloučení a smazání.

- **▾ / ▸** u položky, která má podřízené, je sbalí nebo rozbalí. Je to jen stav zobrazení
  v editoru, do uloženého markdownu se nijak nepromítne a sbalené položky se uloží taky.
- **☐ úkol** udělá z položky markdownový úkol — doplní jen `[ ] ` na začátek textu.
  Odrážku ani odsazení neřeší, ty si drží editor sám. U položky, která už úkol je
  (`[ ]` i `[x]`), se tlačítko nenabízí.

## Editor tabulky

V **section-edit režimu** (přepínač `d` v read modu nebo tlačítko „Editovat sekce") se pod každou markdown tabulkou objeví tlačítko **📊 Upravit tabulku**. Otevře přístupný dialog s gridem:

- Editovatelné záhlaví sloupců + zarovnání (auto/vlevo/střed/vpravo)
- Editovatelné buňky
- Posun řádků ▲ ▼ a sloupců ◀ ▶
- Mazání řádků a sloupců
- Přidávání řádků a sloupců

Po uložení se markdown ve zdrojovém textu nahradí novou tabulkou. Přístupné pro screen readery (každý input má `<label>` s pozicí, tlačítka mají `aria-label`).

## Plán 📋 — tabulka WBS a její editor

Entita s aspektem **Plán** drží úkoly ve **WBS tabulce**: číslo (1, 1.1, 1.2…), název,
stav, začátek, trvání, konec a předchůdce. Úrovně se dělají odsazením, takže z úkolu
se stane rodič tím, že se pod něj něco zařadí. Termíny a trvání rodiče i stav rodiče
**počítá aplikace z podúkolů**; u úkolu s předchůdcem se počítá i začátek.

V detailu entity je tabulka ke čtení. Editor se otevře tlačítkem **✏ Upravit plán**
a přidává u každého řádku akce: ✏ upravit, ▲ ▼ posunout, → ← odsadit a vrátit,
➕ vložit úkol pod tento a 🗑 smazat (i s podúkoly).

### Příznak a stav rovnou v tabulce

Dvě věci, se kterými se pracuje nejčastěji, nepotřebují otevírat dialog úkolu:

- **Tlačítko příznaku před názvem.** Prázdná vlaječka 🏳️ znamená „úkol je bez
  příznaku"; kliknutí nabídne emoji ze seznamu příznaků (Nastavení → Příznaky)
  a vybrané se zapíše **na začátek názvu**. Má-li úkol příznak už teď, je na tlačítku
  vidět a nabídka slouží ke **změně**; navíc je v ní **Bez příznaku**, které ho odebere.
  V řádku je emoji jen jednou — z názvu se vyjme a ukáže se na tlačítku. Dokud nejsou
  v Nastavení žádná příznaková emoji, tlačítko se nezobrazuje: nebylo by co nabídnout.
- **Select stavu ve sloupci Stav.** Změna se uloží hned. U **rodičovského** úkolu je
  select zamčený a je u něj napsané proč — jeho stav se počítá z podúkolů, takže by se
  jakákoli ruční změna hned vrátila.

Obojí tabulku překreslí (mění se souhrn nad ní i stav rodiče), ale **fokus zůstane na
prvku, se kterým jste pracovali**, takže se dá pokračovat klávesnicí.

Příznak je obyčejné emoji v názvu, takže se přenese do kopie Markdownu, do CSV
i do nabídky Předchůdce — a **pohled Příznaky ho najde** stejně jako příznak v textu
(viz níže).

## Příznaky 🏳️‍🌈

Příznaky jsou **emoji uvnitř textu**, která fungují jako vizuální značky. Nejsou součástí markdownu — jsou to obyčejné znaky, které aplikace umí najít a zobrazit přehled.

**Použití**: do těla nebo textarea atributu napište emoji ze seznamu příznaků (definujete v Nastavení → Příznaky). V navigaci se objeví karta **🏳️‍🌈 Příznaky** s přehledem všech výskytů: kde se emoji objevuje, v jakém typu řádku (nadpis, odrážka, úkol…), a s kontextem.

**Kde se příznaky hledají**: v těle entity, v jejích textových (textarea) atributech
a v **názvech úkolů v plánu**. U úkolu plánu se v přehledu píše jeho číslo WBS
(„Úkol plánu 1.1") a obě akce níž fungují i tam — příznak se u něj nejpohodlněji
nastaví tlačítkem přímo v tabulce plánu.

**Akce u každého výskytu**:
- **✕** — odstranit emoji z textu (uloží entitu)
- **🔄** — změnit emoji na jiné ze seznamu příznaků (grid s alternativami)

Příznaky jsou ideální pro **vlastní systém značek**: 🔴 urgentní, 🤔 k zamyšlení, 💡 nápad, ⏳ čeká, atd. Můžete je hromadně vyhledat a procházet napříč všemi entitami.

## Téma 🌳

Aspekt **Téma (Topic)** je „virtuální entita", která automaticky sbírá obsah do jednoho rozcestníku. Entity do tématu spadají třemi způsoby:

- **podle tagu** — nastavíte téma `topic_tag` a všechny entity s tímto tagem se objeví v tématu
- **ručně připnuté** — vyberete konkrétní entity do pole klíčových entit
- **přes vazbu „je součástí"** — každá entita, která má na téma vazbu `partOf`, se v tématu objeví (z pohledu tématu jako „obsahuje")

Entita, která spadá víc způsoby najednou, se v tématu ukáže jen jednou. Archivované entity se ignorují.

## Sekce Odpovědi na otázku 💡

U entity s aspektem **Otázka** je sekce s odpověďmi a tlačítkem na vytvoření nové.
Zeptá se jen na název — zbytek se doplní sám:

- vazba **`answers`** na otázku,
- **všechny tagy otázky**,
- **vazba `partOf` na každý projekt, jehož je otázka součástí** (archivované projekty se nededí),
- datum zodpovězení.

Odpověď tak rovnou patří tam, kam otázka, a neztratí se z filtrů a pohledů, ve
kterých otázka je. Co se zdědilo, je vidět v hlášce po vytvoření.

## Sekce Účastníci schůzky 👥

Sourozenecká sekce k „Úkoly schůzky" pro entity s aspektem **Událost (Event)**. Také vždy editovatelná v read i edit modu.

**Seznam účastníků** ukazuje:
- 👤 Osoby / 🏢 Organizace s odkazem na detail
- Tlačítko ↗ otevřít v novém panelu
- Tlačítko ✕ odebrat z účastníků

**Pod seznamem** je rozbalovací **+ Přidat účastníky** s **multi-selectem** všech osob a organizací z databáze, které ještě nejsou účastníky. Stiskněte Ctrl/Cmd pro vícenásobný výběr a tlačítko **+ Přidat vybrané jako účastníky** přidá všem najednou vazbu `attendedBy` (label „má účastníka" / „účastní se").

Toto je oproti běžnému `r` (přidat vazbu) podstatně rychlejší pro mítinky se mnoha lidmi — vyberete je všechny najednou a jedním klikem propojíte.

Vazby se zobrazují i v normální sekci **Vazby** (inverzní: u osoby vidíte „je účastníkem schůzky X").

## Sekce Úkoly schůzky 📋

Tohle je vlajková funkce pro **sekretářky a projektové vedoucí**. Pokud má entita aspekt **Událost (Event)**, automaticky se u ní objeví sekce „📋 Úkoly schůzky" — v read i edit modu, vždy editovatelná.

**Tabulka úkolů** ukazuje:
- **Vazba**: 🔗 součást schůzky (`partOf`) · 📎 zmíněn na schůzce (`mentions`) · 🔸 historická vazba
- **Úkol** se zaškrtávátkem pro rychlé hotovo + tlačítkem **↗** otevřít v novém panelu
- **Termín** (červený, pokud po termínu)
- **Stav**
- **Poslední komentář** (zkrácený)
- **Akce**: 🔗✕ odpojit úkol od schůzky

**Pod tabulkou** je rozbalovací **+ Přidat úkol** se dvěma variantami:

### ✓ Nový úkol
Vytvoří úkol z přirozeného textu (název + případně „zítra", „v pátek", „30.6.").
Když je v názvu i čas („úterý 10:00"), vznikne místo úkolu **událost** — viz
„Úkol, nebo událost?".
Vazby:
- Úkol → projekty schůzky: **partOf** (úkol je opravdu součástí projektu)
- Schůzka → úkol: **mentions** (úkol byl na schůzce zmíněn)

Schůzka může být ve **více projektech současně** — úkol bude součástí všech.

### ➕ Nová entita (jiný aspekt)
Vedle nového úkolu lze rovnou založit entitu **libovolného aspektu** (poznámka, dokument, osoba…): zadáte název, vyberete aspekt a volitelně zaškrtnete, do kterých projektů schůzky má entita patřit. Entita dostane vazbu `mentions` ze schůzky a `partOf` na vybrané projekty — bez ručního vytváření a vázání.

Totéž je k dispozici i v **detailu projektu**: pod rychlým úkolem je pole „+ Nová entita do tohoto projektu" (název + výběr aspektu), které založí entitu s vazbou `partOf` na projekt.

### 📎 Existující úkol z projektu
Select se všemi úkoly z projektů schůzky, které ještě nejsou propojené. Přidá schůzce vazbu `mentions` → úkol (úkol zůstává součástí svého projektu, jen je teď zmíněn na této schůzce).

Logika vazeb je tedy:
- Úkol „patří" projektu (přes `partOf`)
- Úkol je „zmíněn" na schůzce (přes `mentions` ze schůzky)

Vazby se zobrazují i v normální sekci **Vazby** entity (oboustranně — `zmiňuje` / `je zmíněn v`).

## Aspekt Zabezpečené 🔒

Pro citlivý obsah, který chcete šifrovat ještě před uložením na disk (a tedy i před sync na GitHub).

**Jak funguje**:
- Přidáte aspekt **Zabezpečené (Secured)** k entitě
- Při uložení edit modu se zobrazí dialog: zadejte heslo (a potvrzení při prvním nastavení)
- **Šifruje se**: tělo (body) + všechny `textarea` a `code` atributy
- **Nešifruje se**: název, ostatní atributy (text, číslo, datum, URL, e-mail, telefon, select, checkbox, vazby, tagy, aspekty)
- Plain text se vymaže, na disku zůstane jen šifrovaná verze
- **Algoritmus**: PBKDF2-SHA256 (100 000 iterací) → AES-GCM 256-bit přes Web Crypto API

**Ikony u názvu**: 🔒 (zamčená) / 🔓 (odemčená v této session)

**Při čtení**: pokud je entita zamčená, místo obsahu se zobrazí výzva s tlačítkem **🔓 Odemknout**. Po zadání správného hesla se plain text uloží **jen do paměti** (`_unlockedSecured[id]`) — nikdy se nezapisuje. Při refreshi stránky se automaticky znovu zamkne.

**Hledání** v zabezpečených entitách: prohledává se jen název, tagy, aspekty a veřejné atributy.

**Include** zabezpečené entity:
- Zamčená → placeholder „🔒 Obsah je zamčený a nelze ho vložit"
- Odemčená → vloží plain body s 🔓 hlavičkou

**Bezpečnostní poznámka**: Heslo se neuloží **nikde** — ani v paměti, ani v localStorage, ani na disku. Pokud ho zapomenete, obsah už nikdo nezíská (ani Anthropic, ani autor aplikace).

## Pokročilé filtry atributů

V kartě **Vše** je v sekci „Filtry" rozbalovací podsekce **Pokročilé filtry atributů**. Klikem na **+ Přidat filtr atributu** otevřete dialog:

1. **Atribut** — výběr z globálních polí + atributů aktivních aspektů (skupinový select)
2. **Operátor** — 15 typů (automaticky filtrované podle typu pole):
   - `=`, `≠`, `obsahuje`, `neobsahuje`, `začíná na`, `končí na`
   - `>`, `<`, `≥`, `≤`, `mezi` (s dvojicí inputů)
   - `je prázdné`, `není prázdné`, `je zaškrtnuto`, `není zaškrtnuto`
3. **Hodnota** — adaptivní podle typu (text, číslo, datum, select s options, checkbox)

### Má vazbu z / Má vazbu na

Dva filtry, které se ptají na vazbu ke **konkrétní entitě**. Vyberete ji tlačítkem (otevře se
obvyklý dialog *Vybrat entitu*), křížkem vedle filtr zrušíte.

| Filtr | Najde |
|---|---|
| **Má vazbu na** | entity, které ukazují vazbou na vybranou entitu — typicky *všechno, co patří k projektu* |
| **Má vazbu z** | entity, na které ukazuje vybraná entita |

Počítají se vazby ze sekce **Vazby** a atributy typu *relation*. Textové zmínky (wiki odkazy,
include) ne — ty aplikace vede zvlášť jako *Odkazy*.

Hlavní důvod, proč to existuje: vyfiltrovat si všechno k jednomu projektu a pustit na to
**hromadné operace** (archivovat, exportovat, poslat umělé inteligenci). Filtr se dá uložit
jako pohled a funguje i ve statickém prohlížeči.

### Nemá žádný tag, Není v žádném projektu

Dva filtry na úklid — najdou, co někam nezapadá.

- **Nemá žádný tag** je volba v selectu *Nemá tag* (hned pod „bez omezení"). Najde entity,
  které nemají ani jeden tag. Vyloučení konkrétního tagu funguje ve stejném selectu dál.
- **Projekt** je vlastní select s volbami *Není v žádném projektu* a *Je v nějakém projektu*.
  Počítá se vazba **„je součástí"** na entitu s aspektem *Projekt* — tedy stejná úvaha, jakou
  používá dashboard projektu. Vazba „souvisí s" na projekt tedy nestačí.

Filtry se kombinují logikou **AND**.

Všechny zapnuté filtry jsou vidět i bez rozbalení — v hlavičce „Filtry" a hned vedle počtu nalezených entit (např. *Nalezeno 12 entit. Filtr: Projekt: Web · Tag: klient*).

**Uložené pohledy** uchovají kompletní filtr — aspekt, tagy (včetně „nemá tag"), stav úkolu, prioritu, termín i pokročilé filtry atributů. Filtr přežije i zapnutí režimu výběru. Porovnání tagů nerozlišuje velikost písmen.

Nad výsledky pohledu je pole **Hledaný text**, které je filtruje rovnou při psaní — stejně jako v pohledu Vše a se stejným dosahem (název, tělo, atributy, tagy). Nemění uložený filtr pohledu, jen ho dočasně zužuje; text si pohled pamatuje po dobu sezení, takže po návratu do něj zůstane.

Vedle je select **Zobrazit** s volbami 100, 300, 500, 1000, 2000 a *vše*; výchozí je **100**. Stejný select je i v pohledu **Vše** (vedle pole Hledaný text), takže se stejně chová i obyčejné filtrování. Je to prostý strop na počet vykreslených řádků, ne stránkování — zbytek se zobrazí zvýšením limitu. Počet nad tabulkou vždycky hlásí, kolik entit se našlo celkem, a při oříznutí i kolik jich je vykresleno. Řazení i filtrování se počítá z celého výsledku, teprve pak se ořízne, takže po seřazení sestupně uvidíte skutečně prvních 100 — a hlavně se do stránky nikdy nevykreslí víc řádků, než kolik je zvoleno. Volbu si pohled (i pohled Vše) pamatuje po dobu sezení; tlačítko Reset filtrů ji nemění.

Pozor: hromadný výběr (a tím i export nebo chat nad vybranými) pracuje jen s tím, co je vykreslené — při limitu 100 nelze zaškrtnout entitu, která se nezobrazila.

## ⌘ Paleta příkazů

Jedno místo, odkud jde spustit cokoli — pohledy, akce nad otevřenou entitou, nástroje,
přepínače nastavení i skok na konkrétní entitu nebo tag. Smysl je v tom, že si nemusíte
pamatovat zkratky ani vědět, ve které nabídce věc leží: prostě začnete psát.

**Otevření:** `F1`, `Ctrl+Shift+P`, tlačítko **⌘ Příkazy** v záhlaví (`Alt+Shift+K`),
nebo položka *Paleta příkazů…* v nabídkách Zobrazení a Nápověda. Nápověda se přesunula
na `Shift+F1` (klávesa `?` funguje dál).

> `Ctrl+Shift+P` si ve Firefoxu bere prohlížeč na anonymní okno. Proto je paleta i na `F1`
> a na tlačítku — jedna z cest vždycky projde.

**Ovládání:** `↑` `↓` pohyb, `PageUp`/`PageDown` po osmi, `Home`/`End` na kraj,
`Enter` spustí, `Esc` zavře. Myší stačí kliknout. Po zavření se fokus vrací tam, odkud
jste paletu otevřeli.

**Prázdná paleta** nabídne naposledy použité příkazy, akce ke kontextu (v detailu entity
akce nad ní, v seznamu akce nad seznamem), hlavní pohledy, **nejpoužívanější tagy**
a **posledních 100 změněných entit**.

**Psaním** se hledá zároveň v příkazech, entitách i tazích. Na diakritice ani velikosti
písmen nezáleží — `ukoly` najde *Úkoly*. Víc slov se chová jako AND (`zah ukol` najde
*Úkoly na zahradě*). Předsazený znak hledání zúží:

| Předpona | Hledá jen |
|---|---|
| `>` | příkazy (bez předpony se vypíšou jen ty podstatné, s `>` celý katalog) |
| `@` | entity |
| `#` | tagy (samotné `#` vypíše všechny) |

**Co v paletě je:**

- **Přejít** — všechny pohledy: Nástěnka, Doručeno, Vše, Úkoly, Kalendář, Tagy, Připomenutí,
  Příznaky, Sledování času, Témata, Uložené pohledy, Šablony, Vazby, Komentáře,
  Hledat a nahradit, Související, Koš, Data, Nastavení, Zpět — a **Posledních 100 změněných**.
- **Pohledy** — každý uložený pohled zvlášť.
- **Vytvořit** — nová entita, ze šablony, rychlé zachycení, rychlý úkol, odkládací prostor.
- **Entita** (jen když je otevřená) — úpravy, přejmenování, obsah, pokročilý editor,
  anotační režim, editace sekcí, vazba, související entita, komentář, export/tisk, osnova,
  umělá inteligence nad obsahem, timer, duplikace, Inbox, archivace, smazání,
  **📤 Exportovat jen tuto entitu…** a **🌐 HTML prohlížeč jen z této entity…** (dialog
  Export dat s předvybranou touto entitou).
- **Seznam** (v pohledu Vše a uložených pohledech) — režim výběru, uložení filtru jako pohled,
  počet zobrazených řádků, řazení podle času změny / vzniku / názvu,
  **📤 Exportovat zobrazené entity (N)…** a **🌐 HTML prohlížeč ze zobrazených entit (N)…** —
  jen entity, které teď vyhovují filtru, včetně všech rozšířených filtrů a rychlého hledání
  v uloženém pohledu (do exportu jdou všechny nalezené, i ty za limitem zobrazených řádků).
- **Nástroje** — diagnostika aspektů, osiřelé atributy, migrace, statický prohlížeč.
- **Data a GitHub/GitLab** — **📤 Export dat…** a **📥 Import dat…** (otevřou rovnou dialog, bez cesty přes obrazovku Data; nabízí je i prázdná paleta), obrazovka Data, uložit, načíst, sloučit, autosave.
- **Nastavení** — motiv, styl navigace, otevřít nastavení.
- **Nápověda** — klávesové zkratky.
- **Tagy** — skok na entity daného tagu: otevře pohled **Vše** s filtrem na ten tag a ostatní
  filtry vyčistí. U každého tagu je vidět, kolik entit má; bez napsaného dotazu se nabídnou
  nejpoužívanější, s předponou `#` všechny. Archivované entity se do počtu nepočítají.
- **Entity** — skok na konkrétní entitu (otevře detail).

Nabídka je **kontextová**: co zrovna nedává smysl, se nezobrazí. Akce nad entitou jen
v detailu, akce nad seznamem jen v seznamu, GitHub jen když je nastavený, umělá inteligence
jen když je vyplněný klíč.

Vykreslí se nejvýš 50 položek a pod nimi je poznámka, kolik dalších výsledků zbývá —
nad databází o tisících entit by jinak psaní v paletě trhalo.

### 🕒 Posledních 100 změněných

Vlastní příkaz (a položka v nabídce Zobrazení): otevře pohled **Vše** bez filtrů, seřazený
podle času poslední změny sestupně a omezený na **100 řádků**. Je to zkratka k „co jsem
naposledy dělal"; dál se v něm dá normálně hledat a filtrovat.

## ⏰ Termín úkolu

V pohledu **Úkoly** je u každého úkolu tlačítko **⏰ Termín**. Otevře stejný dialog jako
přeplánování v Připomenutích — včetně pole pro zadání termínu slovy. U úkolu, který termín
už má, je navíc tlačítko **Vymazat termín**; u úkolu bez termínu se nenabízí. Po uložení se
seznam překreslí (řadí se podle termínu, takže úkol může skočit jinam) a fokus se vrátí na
tlačítko u téhož úkolu.

## 🔔 Připomenutí

Pohled se všemi entitami, které mají vyplněný atribut **Připomenutí (datum)**, seřazenými
podle data. U každé je vidět entita, datum, stav (*Po termínu* / *Dnes* / *Budoucí*) a akce.

Datum je v tabulce jen vypsané. Změnit ho jde tlačítkem **📅 Přeplánovat**, které otevře
dialog s výběrem nového data — potvrdíte tlačítkem *Změnit* nebo Enterem, `Esc` a *Zrušit*
nezmění nic. **Odstranit** připomenutí u entity zruší (samotná entita zůstane).

V dialogu jsou dvě cesty, jak termín zadat. Nahoře je pole **Termín slovy**, kam se píše
přirozeně — `zítra`, `pondělí`, `za 3 dny`, `za 2 týdny`, `15.6.`, `2026-07-01`. Jak píšete,
text se rovnou vyhodnocuje, plní pole s datem pod ním a zobrazí se náhled (`→ 15. 6. 2026`),
takže je vidět, jak byl pochopen; nesrozumitelnému zadání to řekne a nic neuloží. Pod tím je
běžné pole **Nebo datum z kalendáře**, když je pohodlnější vybrat.

Vyhodnocuje to stejný parser jako přeplánování v Kalendáři, takže obojí rozumí témuž.

Po obou akcích se seznam překreslí a fokus se vrátí na tlačítko u téže entity, takže jde
plynule pokračovat klávesnicí. Řádek se po přeplánování přesune podle nového data.

### Připomenutí přímo z detailu entity

V liště tlačítek v detailu každé entity je **🔔 Připomenutí**. Otevře tentýž dialog
(tedy i s polem **Termín slovy**), takže připomenutí jde nastavit, aniž byste chodili
do pohledu Připomenutí.

Když už je připomenutí nastavené:

- tlačítko ukazuje **jeho datum** (`🔔 24. 12. 2026`) a klepnutím se dá změnit — dialog
  má datum předvyplněné,
- vedle přibude **🔕 Zrušit připomenutí**, které ho odstraní rovnou, bez otevírání dialogu,
- zrušit ho jde i v dialogu tlačítkem *Vymazat termín*.

Totéž je v paletě příkazů jako **🔔 Připomenutí**.

## Klávesové zkratky

### Globální (kdekoliv kromě editačních polí)

| Klávesa | Akce |
|---|---|
| `q` / `Alt+Shift+Q` | Rychlé zachycení do Inboxu |
| `t` / `Alt+Shift+T` | Rychlý úkol |
| `n` | Nová prázdná entita |
| `Shift+N` | Nová ze šablony |
| `Alt+Shift+D` | Nástěnka |
| `Alt+Shift+H` | Hledání v záhlaví |
| `Alt+Shift+V` | Odkládací prostor |
| `Alt+Shift+S` | Uložit na GitHub |
| `/` | Skok do pole hledání |
| `F1` / `Ctrl+Shift+P` / `Alt+Shift+K` | **Paleta příkazů** (funguje i v editačních polích) |
| `Shift+F1` / `?` | Nápověda |
| `F10` | Hlavní nabídka (v režimu klasického menu) — dál šipky, Enter otevře, Esc zavře |
| `p` / `Alt+Shift+P` | Skok na první otevřený panel |
| `Esc` | Zavřít dialog / opustit edit / zpět |

### V detailu entity

| Klávesa | Akce |
|---|---|
| `e` | Přepnout edit ↔ čtení |
| `Shift+E` | Přepnout pokročilý editor ↔ čtení (jen u entit, které ho mají zapnutý) |
| `u` | V edit módu: uložit a zpět na čtení |
| `r` | Přidat vazbu na existující entitu |
| `Shift+R` | Vytvořit novou související entitu (lze rovnou zaškrtnout projekty zdrojové entity) |
| `c` | Přidat komentář |
| `d` | (read, pokud má nadpisy) Přepnout režim editace sekcí; režim si pamatuje panel, takže po návratu na něj zůstane zapnutý |
| `a` | (read) Přepnout anotační režim |
| `o` | Otevřít jediný vyplněný atribut typu **URL** (jako kliknutí na odkaz) |
| `x` / `Alt+Shift+X` | (read) Otevřít Export / tisk |
| `Alt+Shift+G` | (read) Poslat obsah entity umělé inteligenci (jen s nastaveným klíčem) |
| `z` | (u entity s aspektem „Sledování času") Spustit/zastavit timer |
| `Shift+Z` | Přidat aspekt „Sledování času" (pokud chybí) a rovnou spustit timer |
| `Esc` | Zpět na read mode (uloží quick anotace a změny) |

V tabulce entit (pohled **Vše** a uložené pohledy) je **hned za názvem** — vedle
odznaků s počty markdownových úkolů a komentářů — tlačítko **↗**, které entitu
otevře v **novém panelu**. Je to i v menu ⋮ na konci řádku, ale tohle je na jeden
klik.

### Navigace

| Klávesa | Akce |
|---|---|
| Šipky ↑↓ v rychlých výsledcích hledání | Skákání mezi výsledky |
| Šipky ↑↓ v tabulce entit | Pohyb mezi řádky |
| `e` na řádku tabulky | Přímá editace entity |
| `o` na řádku tabulky | Otevřít v novém panelu (totéž umí tlačítko **↗** hned za názvem) |
| `l` na řádku tabulky | Rychlá úprava štítků |
| `r` na řádku tabulky | Úprava data připomenutí |
| `a` na řádku tabulky | Úprava aspektů |
| `Enter` na řádku tabulky | Otevřít entitu |
| Šipky ↑↓ v search results | Skákání mezi výsledky |

## Vazby mezi entitami

Dialog **Vybrat entitu** (výběr cíle vazby, vložení wiki odkazu přes `Ctrl+Shift+K`, include
i status chip) hledá zároveň v **názvu, tazích, typu (aspektu) a v popisku za názvem** —
tedy v **organizaci u osoby** a ve **stavu u úkolu**. Platí jednoduché pravidlo: *co je
v řádku vidět, podle toho jde hledat*. Napsat `xy` tedy najde i všechny osoby, které
pracují ve Firmě XY, a `hotovo` hotové úkoly.

Každá položka seznamu **začíná názvem entity**. Značka výběru (`○` / `●`, ve vícenásobném
výběru `☐` / `☑`) je jen vizuální a odečítač obrazovky ji nečte, takže jde v seznamu hledat
po písmenech. Stav výběru nese `aria-selected`, zvýraznění šipkami se hlásí přes
`aria-activedescendant` — projet seznam šipkami tedy neznamená „vybráno".
 U typu se hledá jak
podle popisku, tak podle klíče aspektu, takže „Činnost" najde nejen entity, které to slovo
mají v názvu, ale i všechny entity toho typu. Nezáleží na velikosti písmen **ani na diakritice** —
`cinnost` najde totéž co `Činnost`. Víc slov se chová jako AND.

Vazby jsou typované odkazy mezi entitami. Definované typy:

| Typ | Inverzní popis |
|---|---|
| `partOf` (je součástí) | obsahuje |
| `blocks` (blokuje) | je blokován |
| `relatedTo` (souvisí) | souvisí |
| `references` (odkazuje) | je odkazován |
| `mentions` (zmiňuje) | je zmíněn v |
| `dependsOn` (závisí na) | je závislost |
| `dueTo` (kvůli) | je důvod pro |
| `answeredBy` (zodpovězeno) | je odpověď na |
| `attendedBy` (zúčastnil se) | byl účastníkem |

**Vazby se zobrazují v obou směrech**: u entity vidíte své outgoing vazby v sekci Vazby a incoming v Inverzních vazbách.

**Sjednocený výběr entity**: při přidávání vazby (i jinde, kde se vybírá entita — účastníci a úkoly schůzky apod.) se používá jeden společný dialog s hledáním a **filtrem podle aspektu**. U osob se v závorce zobrazuje organizace, kde pracují, u úkolů jejich stav — pro snazší orientaci ve výběru. **Hledání jde i podle toho, co je v závorce**: `xy` najde osoby z Firmy XY, `hotovo` hotové úkoly. Organizace se bere z vazby `worksAt` té osoby, takže kdo ji nemá vyplněnou, se podle firmy najít nedá.

## Přidávání nové entity rovnou do projektů

Když vytváříte novou entitu **z existující** — přes wiki odkaz na neexistující entitu, přes `Shift+R` (nová souvislost), nebo přes „📤 Do nové entity…" z označeného textu — nabídne se vám seznam **projektů zdrojové entity** jako předzaškrtnutá políčka. Co necháte zaškrtnuté, do těch projektů nová entita rovnou dostane vazbu `partOf` (je součástí). Když zdrojová entita v žádném projektu není, políčka se nezobrazí.

## Rozpoznání názvů entit v textu

Když v textu napíšete název existující entity a neudělali jste z něj wiki odkaz,
aplikace se nabídne ho odkazem nahradit. Ptá se po jednom nálezu a u každého máte
**Ano, nahradit** / **Přeskočit** (jen teď) / **Ignorovat** (natrvalo).

**Kdy se to spustí:**

| Akce | Spustí |
|---|---|
| **Hotovo (uložit a zpět)** v editaci | ✓ |
| **Escape** v editaci | ✓ |
| klávesa **U** v editaci (mimo editační pole) | ✓ |
| uložení **komentáře** | ✓ (jen v tom komentáři) |
| uložení **sekce** | ✓ |
| odchod na jiný pohled, „Uložit verzi" | ne — editaci to neukončuje |

**Co se prohledává:** obsah entity, textová pole typu *textarea* z aspektů
a komentáře. Jednořádkové texty, URL, e-maily a vlastní atributy ne — markdown
v nich stejně nefunguje, takže by tam wiki odkaz nebyl k ničemu.

**Hledá se přesný název.** Čeština skloňuje, takže „mluvil jsem s *Janem
Škaroupkou*" se nenajde, zatímco „mluvil jsem s *Jan Škaroupka*" ano.

**Uvnitř zápisů se nic nenabízí** — název ve wiki odkazu `[[…]]`, ve stavovém
chipu `{{status:…}}`, v includu `{{include:…}}`, v databázi `{{database:…}}`
(i v jejích parametrech), v placeholderu `((…))`, v inline výběru `(!…!)`,
v kódu (`` `…` `` i bloky ``` a ~~~), v markdownovém odkazu `[text](adresa)`,
v adrese URL ani v HTML značce. Odkaz se vloží přesně na místo, které dialog
ukázal, ne na první výskyt jména v textu.

**Natrvalo ignorovaná jména** se ukládají do prohlížeče pod klíčem
`pim_detect_ignored_v1` (nejsou součástí databáze). Když jste něco omylem dali
**Ignorovat**, smažete to v konzoli prohlížeče:
`localStorage.removeItem('pim_detect_ignored_v1')`.

## Databázové direktivy `{{database:…}}` a `{{databasetext:…}}`

U entity s aspektem **Databáze** lze její záznamy vložit do textu jiné (nebo téže) entity:

- `{{database:Název}}` — vloží záznamy jako **Markdown tabulku**
- `{{databasetext:Název?format=…}}` — vloží záznamy jako **text** podle vlastní šablony (`format` s placeholdery `<<Sloupec>>`)

Za název lze přidat parametry oddělené `&`: `columns` (výběr sloupců), `filter` (podmínky), `sort` (řazení).

**Filtr** podporuje operátory `=`, `*` (obsahuje), `!=`, `<`, `>`, `<=`, `>=` a prázdnou hodnotu (nevyplněno). Víc podmínek oddělených čárkou se kombinuje logikou **A** (AND).

**OR seznam přes `|`**: u `=`, `*` a `!=` můžete uvést víc hodnot oddělených svislítkem — `filter=Kód=A|B|C` znamená „Kód je A **nebo** B **nebo** C". Funguje i na **počítaných sloučených polích**. (Pozn.: `Kód=A, Kód=B` je AND a nevrátí nic, protože buňka nemůže mít dvě hodnoty zároveň — pro „jednu z hodnot" použijte `|`.)

## URL atributy — kopírovací tlačítka

V detailu entity otevře klávesa **`o`** jediný vyplněný atribut typu URL — stejně, jako
byste klikli na jeho odkaz (nové okno, `noopener`). Když entita žádný takový atribut nemá
nebo jich má víc, nic se neotevře a aplikace jen řekne proč; mezi víc adresami schválně
nehádá. Počítají se jen atributy typu URL, ne odkazy v obsahu.

U každého URL atributu (např. `url` u Záložky) jsou v read modu vedle samotné URL dvě tlačítka:
- **📋 URL** — zkopíruje čistou URL
- **📋 Markdown** — zkopíruje formát `[Název entity](URL)` použitelný v markdownu

Závorky v názvu se v markdown linku správně escapují.

## Calendar

Kalendář (Alt+Shift+`Šipka`) je redesignovaný do přehledných sekcí:

- **Statistiky** nahoře: celkem / dnes / po termínu
- **📌 Dnes a následujících 7 dnů** — rozbalené detaily
- **⏪ Poslední 3 dny** — rozbalené detaily
- **🔮 Další měsíce** — sbalené po měsících, klikem rozbalit jednotlivé dny
- **🗄 Minulost** — sbalené po měsících, novější nahoře

Ikony podle typu položky: ⏰ termín, ▶ začátek, ⏹ konec, 🎯 cíl, 🔍 revize, 🎂 narozeniny, 📌 rozhodnuto.

## Project dashboard

U entity s aspektem **Projekt** se automaticky generuje dashboard se sekcemi:
- 🎯 Cíle (s manual progress barem a relativním datem)
- ✓ Úkoly (s rychlým zaškrtáváním)
- 📅 Schůzky
- 📄 Dokumenty
- 📚 Zdroje
- atd.

Pod každou sekcí je rychlá akce pro přidání nového dítěte projektu.

Je-li projekt součástí portfolia (přímo, nebo přes nadřazený projekt), ukazuje se nad dashboardem
cesta *🗂️ Portfolio › nadřazený projekt › projekt* s odkazy — viz kapitola Portfolio.

### Kanban úkolů

Úkoly projektu jsou nad sekcemi ve čtyřech sloupcích — *K udělání*, *Probíhá*, *Čeká*, *Hotovo*.
Nad sloupci je zaškrtávátko **Skrýt prázdné sloupce**, ve výchozím stavu zapnuté: sloupec,
ve kterém nic není, se nevykreslí. V závorce za popiskem je vidět, kolik sloupců je zrovna
schovaných. Odškrtnutím se zobrazí všechny čtyři; volba se pamatuje v nastavení.

Prázdný sloupec už taky není vysoký šedý blok — mřížka sloupce nenatahuje na výšku toho
nejvyššího, takže když je zobrazený, je to jen proužek s nadpisem.

Ve **statickém prohlížeči** se prázdné sloupce vynechávají vždy; přepínač by v jednom
vygenerovaném souboru nebylo kam dát.

## 🗂️ Portfolio

**Portfolio** sdružuje související projekty — jednoho klienta, jednu oblast (Dům, EGdílna),
jeden program. Na rozdíl od nadřazeného projektu samo nekončí a nemá vlastní úkoly: dává
projektům pořadí a ukazuje, jak se jim daří.

Portfolio je entita s aspektem **Portfolio**. Do portfolia se zařazuje obyčejnou vazbou
**„je součástí"** — projekt, cíl i podklad (dokument, poznámka…) stejně. Projekt může být
ve víc portfoliích najednou. **Podprojekt** (projekt, který je součástí projektu v portfoliu,
i přes víc úrovní) patří do portfolia sám od sebe a ukazuje se v něm jako každý jiný projekt —
s vlastní kartou, v souhrnu, na časové ose i v revizi. Zařazovat ho zvlášť není potřeba.

### Atributy

| Atribut | K čemu je |
|---|---|
| Poslání | jedna dvě věty, proč portfolio existuje |
| Druh | Klient, Oblast, Program, Zásobník nápadů, Jiné |
| Vlastník | odkaz na osobu |
| Stav | Aktivní, Pozastavené, Uzavřené |
| Od, Do | období; prázdné *Do* = trvale |
| Rytmus revize, Příští revize, Poslední revize | jak často a kdy portfolio projít |
| Rozpočet | porovná se se součtem rozpočtů projektů |

Projekt má kvůli portfoliu tři věci navíc: stav **Plánovaný**, **Začátek** (pro časovou
osu) a **Rozpočet**.

### Detail portfolia

- Poslání, vlastník, stav a období jsou v atributech nahoře; v portfoliu je navíc **příští
  revize** vztažená k dnešku (prošlá je zvýrazněná).
- **Souhrn** — kolik projektů běží, je plánovaných, pozastavených a hotových, otevřené
  úkoly, úkoly po termínu a nejbližší termín. Pod tím součet rozpočtů projektů proti
  rozpočtu portfolia.
- **Co chce pozornost** — projekt bez dalšího kroku (žádný otevřený úkol), projekt bez
  aktivity 21 a víc dní, projekt nebo úkoly po termínu, cíl, ke kterému nepřispívá žádný
  projekt, a prošlá revize.
- **Karty projektů** ve skupinách *Běží / Plánované / Pozastavené*. Na kartě je stav,
  u podprojektu jeho nadřazený projekt, počet podprojektů, postup (hotové **vlastní** úkoly
  projektu — úkoly podprojektů se počítají na jejich kartách, ne dvakrát), termín,
  **další krok** (vlastní otevřený úkol s nejbližším termínem, a když žádný není, úkol
  z podprojektu), poslední aktivita (i v podprojektech) a rozpočet.
  Šipkami ↑ ↓ se projekty řadí podle priority; pořadí se uloží do portfolia.
- **Cíle** — cíle zařazené do portfolia a projekty, které k nim přispívají. Projekt
  přispívá k cíli, když mezi nimi vede **jakákoli vazba** (kterýmkoli směrem). Postup cíle
  je ručně zadaný, jinak průměr postupu přispívajících projektů.
- **Časová osa** — projekty s termínem jako pruhy od začátku (nebo založení) do termínu;
  svislá čára je dnešek, pozdní projekty jsou červeně, hotové zeleně.
- **Napříč projekty** — nejbližší úkoly, nadcházející události, lidé a organizace (v kolika
  projektech figurují) a naposledy změněné věci ze všech rozběhnutých projektů.
- **Podklady** — dokumenty, poznámky a další entity zařazené přímo do portfolia.
- **Historie revizí** a **Hotové projekty** — sbalené na konci.

Nahoře v detailu jde rovnou založit **nový projekt, cíl, dokument nebo poznámku** do
portfolia (víc řádků = víc položek) a **zařadit existující projekt** ze seznamu.

### Revize portfolia

Tlačítko **🔍 Provést revizi portfolia…** (i v paletě) projde rozběhnuté projekty jeden po
druhém: u každého zvolíte *beze změny / Aktivní / Plánovaný / Pozastavit / Dokončit*
a připíšete poznámku. Revize se uloží jako **poznámka v portfoliu s tagem
`revize-portfolia`** (najdete ji v Historii revizí), změněné stavy se propíšou do projektů
a datum příští revize se posune podle rytmu.

### Kde dál se portfolio projeví

- **Detail projektu** ukazuje nahoře cestu *🗂️ Portfolio › Nadřazený projekt › Projekt*.
- **Přehled 🗂️ Portfolia** — karta v navigaci (jakmile nějaké portfolio existuje),
  v nabídce Zobrazení a v paletě. Dlaždice s posláním, počtem projektů, revizí a počtem
  věcí, které chtějí pozornost; tlačítko **+ Nové portfolio**.
- **Paleta příkazů** — *🗂️ Portfolio: …* pro každé portfolio a *+ Nové portfolio*.
- **Rychlý úkol** — projekty ve výběru jsou seskupené podle portfolií.
- **📁 Projekty entity** — u projektu je vidět, ve kterém portfoliu je.
- **Statický prohlížeč** ukazuje detail portfolia i cestu v projektu, jen bez editace.

## Tisk / Export / Kopírování

Tlačítka **📋 Zkopírovat zdroj** a **✨ Zkopírovat formátované** (pod tělem entity) i export a tisk vykreslují direktivy `{{include:…}}`, `{{database:…}}`, `{{status:…}}`, placeholdery a čítače — do schránky/exportu se tedy nedostane surová direktiva, ale její výsledek. **Inline anotace `(>text)` se do exportu, tisku ani kopírování nedostanou** (zůstávají jen ve zdroji a při include). Kopírování do schránky i stahování souborů funguje i v prostředích bez zabezpečeného kontextu (má spolehlivou záložní cestu).

Z detailu entity tlačítko **🖨 Export / tisk…** otevírá dialog s checkboxy pro každou sekci a výběrem formátu:

- **MD** — markdown (s expandováním include i `{{database:…}}` na tabulku a `{{status:…}}` na textový souhrn, vyhodnocením placeholderů a čítačů `((#))`, zjednodušením inline-selectů na `(!c!)`)
- **HTML** — pro tisk přímo z prohlížeče (Ctrl+P)
- **DOCX** — pro Word, Outlook, e-mailové klienty
- **PDF** — přes systémový tisk

Sekce **Úkoly schůzky** se vykresluje do MD/HTML/DOCX/PDF, ale **ne** do include (aby se schůzka v jiné entitě nezahrnula s celou tabulkou úkolů).

U entit s aspektem **Projekt** nabízí dialog navíc volbu **Úkoly po kategoriích** — do exportu (MD/HTML/DOCX) se vloží úkoly projektu seskupené do kanbanových kategorií (K udělání, Probíhá, Čeká, Hotovo) jako nadpisy se seznamem úkolů. Hodí se jako report o stavu projektu.

### Odkaz na konkrétní entitu

V detailu entity je tlačítko **🔗 Kopírovat odkaz**, které do schránky uloží odkaz vedoucí přímo na tuto entitu (drží databázi i konkrétní entitu přes parametry `?id=…&e=…`). Po otevření odkazu se načte databáze z GitHubu nebo GitLabu (podle toho, kde leží) a skočí se rovnou na danou entitu. Adresní řádek navíc tento odkaz průběžně udržuje aktuální podle otevřené entity, takže jde zkopírovat i přímo odtud.

## Archivované položky v detailu

Archivace slouží k tomu, aby hotové a neaktuální věci zmizely z každodenní práce, ale zůstaly dohledatelné. V detailu entity se proto archivované položky **nezobrazují v běžných sekcích**:

- **Vazby** ukazují jen odchozí a příchozí vazby na aktivní entity,
- **Dashboard projektu** (včetně kanbanu úkolů, cílů, lidí a organizací) obsahuje jen aktivní podřízené entity,
- **Úkoly schůzky** a **Účastníci schůzky** ukazují jen aktivní položky.

Všechno archivované se místo toho sesbírá do jediné sbalené sekce **🗄 Archiv** úplně na konci detailu (nad technickou sekcí Meta). V závorce je počet položek; sekce je rozdělená na **archivované odchozí vazby** a **archivované příchozí vazby**, takže je u každé položky vidět, jakým vztahem k entitě patří — archivovaný úkol projektu se ukáže jako „je součástí", archivovaný účastník schůzky jako „účastní se" a podobně.

Archivovat a obnovovat se dá i odsud stejně jako odjinud; tlačítko pro odebrání vazby (×) funguje v sekci Archiv také.

## Hromadné operace

V seznamech se klávesou `x` zapíná **režim hromadného výběru** — u entit se objeví zaškrtávátka a nahoře lišta s akcemi: přidat aspekt, přidat/odebrat tag, přidat vazbu, změnit atribut, archivovat, smazat, 💬 chat s vybranými a **📤 Exportovat**.

**📤 Exportovat** otevře běžný dialog exportu s **předvyplněným výběrem** — přesně ty entity, které jste zaškrtl. Formát (JSON balíček pro přenos mezi bázemi, nebo Excel) i ostatní volby zůstávají na vás, jen odpadá ruční vybírání v dialogu. Volba **Zahrnout také navazované entity** funguje jako jindy.

Výběr se v dialogu drží nezávisle na seznamu, takže vydrží filtrování i to, že se seznam zobrazuje po dvou stech položkách; kolik je vybráno, ukazuje počitadlo pod ním a tlačítkem **Zrušit výběr** se vyprázdní.

## Umělá inteligence

Volitelná funkce: umožní poslat text jazykovému modelu s vlastním zadáním. Klíč zadáte v **Nastavení → Umělá inteligence** a ukládá se pouze ve vašem prohlížeči (`localStorage`, klíč `pim_ai_key`). Dokud klíč nezadáte, tlačítka se nikde nezobrazují.

**Tři cesty, kudy text poslat:**

- **Označený text** — v editaci obsahu označte text a stiskněte `Ctrl+Shift+G`, nebo použijte tlačítko **✨ Umělá inteligence…** v liště nad označeným textem.
- **Celý obsah entity** — tlačítko **✨ Umělá inteligence…** pod obsahem entity. Pošle vyrenderovaný obsah: s vloženými `{{include:…}}`, doplněnými placeholdery a čítači a bez anotací — tedy přesně ten text, který jde do exportu a na GitHub přes `ghpath`.
- **Vybraný export** — tlačítko **✨ Umělá inteligence…** v okně **🖨 Export / tisk**. Zaškrtáte si, co má být součástí výstupu, a pošle se přesně ten Markdown, který by se jinak zkopíroval nebo stáhl. Takhle jde zpracovat i atributy, vazby, komentáře nebo úkoly schůzky, ne jen samotný obsah.

**Okno** má pole na zadání (co se má s textem udělat), rozbalovací náhled **Co se odešle** a po odeslání odpověď — ta se ukáže **vysázená jako Markdown**. Tlačítkem **✏ Upravit** se přepnete do textového pole a stejným tlačítkem zpět na náhled. Pak zvolíte:

- **📋 Zkopírovat** — do schránky,
- **📤 Jako nová entita** — založí novou entitu, název se odvodí z prvního řádku odpovědi,
- **↻ Pokračovat s odpovědí** — vezme odpověď (i s vašimi ručními úpravami) jako nový vstup a čeká na další zadání. Text se tak dá dopilovat na několikrát; nahrazení výběru zůstává dostupné a pořád míří na tentýž úsek.
- **⤵ Na konec obsahu** — připojí odpověď za stávající text. Když jste vyšli z rozepsaného pole v editaci, připojí se na konec toho pole (aby se to při uložení editace nepřepsalo); jinde rovnou na konec obsahu entity a uloží se.
- **↩ Nahradit označený text** — jen u varianty s výběrem; obsah pole se přepíše až tímhle tlačítkem, samo se nic nemění.

Odeslat jde i klávesou `Ctrl+Enter` z pole se zadáním.

**Co se neodesílá:** entity s aspektem **Zabezpečené** (ani odemčené) a bloky `~~~private`, které se ze vstupu vyříznou — okno pak napíše, kolik jich bylo. Před každým odesláním si můžete v náhledu ověřit, co přesně odchází.

### Návrh atributů

Když okno otevřete nad entitou, je v něm rozbalovátko **Atributy entity** se dvěma sloupci zaškrtávátek:

- **Poslat** — hodnota atributu se přiloží k textu jako kontext. Zaškrtnout jde jen u vyplněných polí. Posílejte jen to, co je potřeba: každý atribut navíc prodlužuje (a prodražuje) dotaz.
- **Navrhnout** — umělá inteligence pro tenhle atribut navrhne hodnotu.

Nic není předzaškrtnuté — u aspektu s deseti poli by se jinak model ptal na všechna prázdná. Vybíráte si vždycky sami.

Tlačítkem **✨ Navrhnout atributy** se místo běžné odpovědi vrátí tabulka *atribut – stávající hodnota – návrh*. Návrh jde přepsat a zaškrtnout; teprve **Zapsat vybrané** ho uloží do entity. Prázdný návrh se zapsat nedá a nic se nepřepíše samo. Do pole se zadáním můžete přidat vlastní pokyn („shrnutí max tři věty", „piš úředně").

Typický postup: označíte odstavec v obsahu, vlevo přiložíte třeba Stav a Termín jako kontext, vpravo zaškrtnete Předmět, Shrnutí a Poznámky autora — a necháte si je navrhnout.

Nabízejí se pole ze všech aspektů entity, globální pole i vlastní pole entity, takže to funguje i pro aspekty, které si vytvoříte sami. Vynechaná jsou počítaná pole (mají vlastní vzorec), skrytá, technická a vazby na jiné entity. U výběrů dostane služba seznam povolených hodnot, takže nemůže vrátit nesmysl.

### Chat nad vybranými entitami

V kterémkoli seznamu zapněte režim hromadného výběru (klávesa `x`), zaškrtněte entity a klikněte na **💬 Chat s vybranými**.

Otevře se pohled s konverzací. Obsah vybraných entit se přiloží jako **podklady k první otázce** — v dalších kolech už se neposílá znovu, pokračuje se historií konverzace. Odpověď se **vypisuje průběžně**, jak přichází ze služby, takže nemusíte čekat na celý text.

- Podklady jsou nahoře jako odkazy a jde je jednotlivě odebrat křížkem; rozbalovátko **Co se odešle jako podklady** ukáže přesný text.
- **Nová konverzace** zahodí zprávy a nechá podklady.
- **💾 Uložit jako entitu** otevře dialog: zadáte **název** (předvyplněný z první otázky) a zaškrtnete **projekty**, do kterých se má konverzace zařadit — nabídnou se ty, do kterých patří podklady. Založí se entita s přepisem konverzace v Markdownu, vazbami `mentions` na podklady a `partOf` na zaškrtnuté projekty. Bez toho se konverzace **nikam neukládá** — žije jen do zavření stránky, aby databáze nerostla.

Uloženou konverzaci lze **vybrat jako podklad pro další chat**. Její obsah (přepis) se pak přiloží k první otázce nového chatu, takže model ví, co jste probírali. Není to ale pokračování téže konverzace: jde o nový chat, do kterého přepis vstupuje jako podklad, a **obsah původních zdrojových entit se s ním neposílá** — pokud ho chcete taky, zaškrtněte je při výběru znovu.

Zabezpečené entity se mezi podklady nedostanou vůbec (aplikace to při otevření oznámí) a soukromé bloky `~~~private` se z obsahu vyříznou.

Model je předvolený; pole **Model** v nastavení ho umí přepsat, když je potřeba. Tlačítkem **Ověřit spojení** si nastavení otestujete. Funkce je jen v aplikaci — vygenerovaný offline prohlížeč ji neobsahuje a klíč se nedostane do exportu, do synchronizace na GitHub ani do statického prohlížeče.

## Konce řádků

Aplikace pracuje s markdownem po unixovsku (`\n`). Data přicházející zvenčí — z GitHubu,
z importu JSON i ZIP — se proto po načtení srovnají. Text s windowsovými konci řádků
(`\r\n`) by se jinak nezpracoval vůbec: nadpisy, seznamy ani tabulky by se nevykreslily
a editace sekcí by v takovém obsahu nenašla ani jednu sekci.

## Datová synchronizace s GitHubem nebo GitLabem

V Nastavení → **Synchronizace s repozitářem** zvolte službu — **GitHub**, nebo **GitLab** (gitlab.com i vlastní server) — a cílový repozitář. Tlačítko **☁ Sync** (`Alt+Shift+S`) uloží aktuální stav (JSON) jako commit. Všechno ostatní funguje na obou službách stejně: autosave, slučování s prací ostatních (`Alt+Shift+M`), pojistka proti přepsání nenačtených dat, přílohy, tvrdé načtení, odkaz `?id=` i odkaz na entitu.

- **GitHub:** Personal Access Token (fine-grained, oprávnění „Contents – read & write"), vlastník, repozitář, větev, cesta k souboru.
- **GitLab:** server (`gitlab.com`, `git.firma.cz`, u nešifrovaného serveru `http://…`), **skupina** (smí mít podskupiny, např. `firma/tym`), **projekt**, větev (prázdná = výchozí větev projektu) a cesta. Token (Personal Access Token s rozsahem `api`, role aspoň Developer) patří **ke konkrétnímu serveru** — každý GitLab server má vlastní.

Pole **Vyplnit z adresy souboru** rozloží adresu zkopírovanou z prohlížeče (`https://github.com/…/blob/main/pim.json` i `https://gitlab.com/…/-/blob/main/pim.json`) a vyplní všechno ostatní.

Sekce **GitLab tokeny** drží tokeny pro všechny servery, se kterými pracujete (i pro atributy `glpath`/`glpngpath`, které mohou mířit jinam než báze). Tokeny se ukládají jen v prohlížeči (localStorage), nikdy do dat, exportu ani adresy. Tvrdé načtení je nemaže.

**Odkaz `?id=`** na bázi na GitLabu má uvnitř tvar `server/skupina/projekt/-/cesta/soubor.json`. Když pro ten server v prohlížeči není token (nebo je špatný), PIM nabídne dialog na jeho zadání — stejně jako u soukromého repozitáře na GitHubu.

Vlastní GitLab server musí povolovat přístup z prohlížeče (CORS) pro adresu, odkud PIM otevíráte; jinak se hlásí „server je nedostupný (síť, nebo CORS)".

Také je k dispozici **statický prohlížeč** — generuje samostatný HTML soubor s vašimi entitami v read-only režimu, vhodný pro sdílení.

### Ukládání jednotlivých souborů do repozitáře — `ghpath`, `ghpngpath`, `glpath`, `glpngpath`

Kromě synchronizace celé databáze umí PIM uložit **konkrétní soubor na konkrétní místo** v libovolném repozitáři na GitHubu nebo GitLabu. Slouží k tomu vlastní atributy entity — dva pro GitHub, dva pro GitLab:

| Atribut | Co uloží | Kde je tlačítko |
|---|---|---|
| `ghpath` | rozexpandované tělo entity (direktivy, placeholdery a čítače se vyhodnotí stejně jako při exportu) | **☁ Uložit na GitHub** pod obsahem entity |
| `ghpngpath` | vyrenderované **PNG diagramu** (jen u entit s aspektem Diagram) | **☁ Uložit PNG na GitHub** v nástrojové liště diagramu |

Hodnotou je cesta ve tvaru `owner/repo/cesta/soubor.ext` — první dva segmenty jsou vlastník a repozitář, zbytek cesta v něm. Například `egdilna/uilab/website.md` nebo `egdilna/uilab/img/architektura.png`.

Ukládá se do větve `main` a **existující soubor se přepíše** (PIM si sám dohledá jeho SHA); pokud soubor ještě neexistuje, vytvoří se. Používá se stejný GitHub token jako pro synchronizaci.

Na **GitLab** to dělají atributy `glpath` (tělo entity, tlačítko **☁ Uložit na GitLab**) a `glpngpath` (PNG diagramu, **☁ Uložit PNG na GitLab**). Hodnota má tvar:

```
[server/]skupina/…/projekt/-/cesta/soubor.ext
```

- `/-/` odděluje projekt od cesty (stejně jako ve webových adresách GitLabu) — skupina může mít libovolně podskupin.
- Server lze vynechat, pak je to `gitlab.com`: `egdilna/web/-/obsah/stranka.md`.
- Jde vložit rovnou adresa souboru z prohlížeče, např. `https://git.firma.cz/tym/dokumentace/-/blob/vyvoj/navod.md` — z ní se vezme i větev. Jinak se zapisuje do výchozí větve projektu.

Token se bere podle serveru ze sekce **GitLab tokeny** a **nezáleží na tom, kde leží samotná báze** — báze může být na GitHubu a tělo entity se přitom ukládá na GitLab (i na jiný server, než kde je báze). Existující soubor se přepíše, chybějící vznikne.

**Export do repozitáře — `ghexportpath`, `glexportpath`.** Cesta má stejný tvar jako u `ghpath` / `glpath`, ale neuloží se tam holé tělo, nýbrž **export entity v Markdownu** — přesně ten soubor, který by stáhlo **📥 Stáhnout MD**, včetně toho, co jste v dialogu zaškrtli (atributy, vazby, komentáře…), a s wiki odkazy převedenými na tučný název. V okně **🖨 Export / tisk** se pak objeví tlačítko **☁ Uložit MD na GitHub**, resp. **☁ Uložit MD na GitLab** (u entity s oběma atributy obě). Existující soubor se přepíše, chybějící vznikne.

Atributy jsou nezávislé: entita může mít kterýkoli z nich i všechny najednou — každým tlačítkem se uloží jiný soubor na jiné místo.

### Text entity v souboru — `sourcemd`, `sourceread`

Text (tělo) entity nemusí být uložený v databázi. Stačí entitě přidat jeden z těchto atributů:

| Atribut | Co dělá |
|---|---|
| `sourcemd` | Text entity se **ukládá do markdownového souboru** na GitHubu nebo GitLabu, ne do databáze. Upravuje se v PIMu jako obvykle (editor, revize, korektor, umělá inteligence) a soubor jde zároveň upravovat jinde, třeba ve VS Code. |
| `sourceread` | Text entity se **jen načítá** z libovolného markdownu — z GitHubu, GitLabu nebo z jakékoli veřejné adresy. Je jen ke čtení. |

**Hodnota** je adresa souboru. Poskytovatele i token PIM pozná z adresy sám:

- GitHub: zkratka `owner/repo/cesta/soubor.md` (výchozí větev repozitáře) nebo rovnou adresa souboru z prohlížeče, např. `https://github.com/egdilna/nastroje/blob/main/pim/README.md` (vezme se z ní i větev). Funguje i `raw.githubusercontent.com`.
- GitLab: stejný tvar jako u `glpath` — cokoli s `/-/`, např. `https://git.firma.cz/tym/docs/-/blob/main/navod.md`. Token se bere podle serveru ze sekce GitLab tokeny.
- Jen u `sourceread`: jakákoli jiná adresa `https://…` se stáhne jako veřejný soubor bez tokenu.

**Jak se chová `sourcemd`:**

- **Přepnutí textu do souboru.** Vyplňte `sourcemd` u entity, která už text má, a uložte. Při nejbližším uložení na GitHub / GitLab vznikne soubor s textem entity a z databáze text zmizí. Od té chvíle se bere ze souboru.
- **Připojení existujícího souboru.** Má-li entita text prázdný (nebo stejný jako soubor), převezme obsah souboru. Má-li jiný text, nic se nepřepíše a detail entity ohlásí **spor** s volbou **Převzít text ze souboru** nebo **Přepsat soubor textem entity**.
- **Ukládání.** Změněný text se zapíše do souboru commitem spolu s automatickým uložením databáze. Do souboru jde přesně to, co je v editoru, včetně `{{include:…}}`, statusů a dalších příkazů PIMu — ty se vyhodnocují až při zobrazení, stejně jako dřív.
- **Změna souboru jinde.** Když soubor mezitím upravíte jinde a v PIMu jste text neměnili, PIM novou verzi převezme (ověřuje to při otevření detailu, nejvýš jednou za minutu). Když jste změnili obojí, nic se nepřepíše, ohlásí se spor a váš text zůstane v databázi, dokud nevyberete.
- **Vrácení textu do databáze.** Smažte atribut `sourcemd` a uložte. Text se uloží zpátky do databáze; soubor v repozitáři zůstane, jak je.

**Jak se chová `sourceread`:** text se načte při načtení databáze a při otevření detailu (nejvýš jednou za minutu). V editaci je pole s textem jen ke čtení a nejde v něm ani odškrtávat úkoly. Do databáze se text neukládá. Když je u entity vyplněný `sourcemd` i `sourceread`, platí `sourcemd`.

**Bezpečnost dat.** Z databáze se text vynechá **jen tehdy, když je jisté, že je v souboru**. Když soubor nejde načíst nebo zapsat (chybí token, síť, soubor neexistuje), text zůstane uložený v databázi jako dřív a detail entity nad obsahem napíše, co se stalo, s tlačítkem **↻ Načíst znovu**. Nad obsahem je u takové entity vždy řádek s odkazem na soubor.

Pár omezení:

- U zašifrovaných entit (aspekt Zabezpečené) se atributy neuplatní.
- Některé weby prohlížeči nedovolí stáhnout soubor z cizí stránky (CORS). GitHub, GitLab i většina statických webů to dovolují; u ostatních načtení selže a detail to ohlásí.
- Vlastní GitLab server musí povolovat přístup z prohlížeče, stejně jako u `glpath`.
- Exporty, offline prohlížeč i balíčky obsahují text entity normálně, protože pracují s tím, co je načtené v aplikaci.

### Wiki odkazy v exportu: tučný název, aspekty kurzívou

Výstupy, které posíláte někomu jinému, **neobsahují interní odkazy**: wiki odkaz
`[[Entita]]`, odkaz podle id ani odkaz ze status chipu. V Markdownu by to byl nesmyslný
zápis a ve Wordu nebo v mailu mrtvý odkaz na `#`, který musíte ručně odklikat.

Místo odkazu se vysází **název entity tučně** a za ním **aspekty v závorce kurzívou**,
oddělené čárkou — tedy to, co u odkazu vidíte i na obrazovce:

| V entitě | Ve výstupu |
|---|---|
| `[[Cílová entita]]` | **Cílová entita** (*Projekt, Úkol*) |
| `[[Cílová entita\|jiný popisek]]` | **jiný popisek** (*Projekt, Úkol*) |
| `[[id:abc-123]]` | **název té entity** (*její aspekty*) |
| odkaz na entitu bez aspektů | **Název** (bez závorky, není z čeho) |
| odkaz na entitu, která neexistuje | **Název** (bez závorky) |
| `{{status:Entita}}` | celý chip jako text, i s typem a stavem |
| `#42` | `#42` (je to text, ne odkaz) |

Je to tak ve **všech formátech**: Kopírovat MD, Stáhnout MD, Kopírovat formátované,
Kopírovat formátované tělo, Tisk/PDF i **Export do Wordu (DOCX)** — ten měl odkazy
odjakživa jen jako kurzívu a aspekty v něm nebyly vůbec.

Jedna výjimka v podobě: v **komentářích v tiskové cestě** se závorka vysází bez tučného
a kurzívy (`Cílová entita (Projekt, Úkol)`), protože se tam text jen vypisuje a značky by
zůstaly vidět.

Co se **nemění**: externí odkazy (`http`) a odkazy na poznámky pod čarou — ty u příjemce
fungují. Zápis `[[…]]` uvnitř bloku kódu zůstává, protože je to ukázka. A **„Kopírovat
zdroj těla" odkazy nechává** — ten je na vložení zpátky do PIM.

### Dva lidé na jednom souboru

PIM počítá s tím, že na témž souboru dělá víc lidí. **Nepřepisuje se celý soubor** —
uložení pošle GitHubu i tu verzi souboru, ze které jste vyšli. Když mezitím uložil někdo
jiný, GitHub zápis odmítne a PIM ho **sloučí**: stáhne cizí verzi, porovná ji se svou
i s tou původní a uloží výsledek.

Slučuje se po jednotlivých polích, takže se dva lidé potkají opravdu jen tam, kde sáhli
na totéž:

| Situace | Výsledek |
|---|---|
| každý jinou entitu | obojí zůstane |
| každý jiný atribut téže entity | obojí zůstane |
| každý jinou vazbu téže entitě | obojí zůstane — vazba se pozná dvojicí *typ vazby + cíl* |
| každý jiný komentář, tag, aspekt, anotaci, přílohu | obojí zůstane |
| každý jiný řádek téže databáze | obojí zůstane |
| oba přidali entitu | obojí zůstane |
| druhý smazal, vy jste se nedotkli | smazání platí |
| druhý smazal, vy jste upravili | entita **zůstane** a řekne se vám to |
| **oba změnili totéž pole jinak** | vyhraje ten, kdo ukládá — a vypíše se to |

Střet a vrácená entita se hlásí **pruhem, který sám nezmizí**, a je v něm vypsané, kterých
entit a polí se to týká. Cizí hodnota není ztracená — je v historii commitů na GitHubu.

Dvě věci k číslům entit: `numericId` se rozdává jako nejvyšší + 1, takže dva lidé offline
dostanou stejné číslo. Protože `#42` je odkazovací syntaxe v textu, **přečíslují se při
sloučení ty entity, které přišly od druhého** — vaše čísla zůstanou, aby odkazy ve vašem
rozepsaném textu platily dál. Přečíslování se vypíše.

Obsah entity (Markdown tělo, dlouhý text) se slučuje jako jedno pole: když ho oba změnili,
vyhraje ten, kdo ukládá, a řekne se to. **Souběžné psaní do jednoho textu PIM neumí** —
na to by byl potřeba server.

#### Cizí změny přitečou samy

PIM se po očku dívá, jestli se souborem nehnul cizí commit — je to jeden levný dotaz, ne
stahování dat. Ptá se **každých 20 sekund**, když se u počítače pracuje, a **jednou za
dvě minuty**, když je klid. Na pozadí (jiná záložka) se neptá vůbec. Když někdo uložil,
PIM to **sloučí samo a nic se neptá**.

Ptát se totiž nemá proč: sloučení nikdy nesebere rozdělanou práci, jenom přidává. A když
zrovna nic rozdělaného nemáte, přebírá se cizí verze rovnou — spor tam nemůže vzniknout.

| Situace | Co se stane |
|---|---|
| nemáte nic rozdělaného, druhý uložil | **převezme se jeho verze, potichu** |
| máte rozdělané, druhý sáhl jinam | **sloučí se, potichu** |
| oba jste sáhli na totéž pole | sloučí se, vaše verze vyhraje — a **ukáže se pruh** |
| druhý smazal, vy upravili | entita zůstane — a **ukáže se pruh** |
| máte otevřený dialog | počká se, až ho zavřete |
| máte otevřenou editaci | sloučí se, ale obrazovka se nepřekreslí — nepřijdete o kurzor; co píšete dál, se uloží |
| druhý změnil tělo nebo název entity, kterou máte otevřenou (a vy jste na ně nesáhli) | jeho změna se doplní přímo do editoru, ať ji další stisk klávesy nepřepíše |
| druhý smazal entitu, kterou máte otevřenou | entita zůstane — a **ukáže se pruh** |
| okno je na pozadí | nic; sloučí se po návratu |
| na té cestě je **jiný soubor** (ani jedna společná entita) | **nesloučí se** a napíše se to do stavového řádku |

Řádky označené *potichu* opravdu nic nevypíšou — jediná stopa je krátký tón a popisek
tlačítka **↻ Sloučit**, ve kterém stojí, kdy se naposledy slučovalo. Informace, se kterou
stejně nejde nic dělat, nemá přerušovat práci.

#### Tlačítko ↻ Sloučit

V hlavičce vedle **☁ Sync** stáhne změny od ostatních a spojí je s vašimi — **neukládá**.
Zkratka **`Alt+Shift+M`** (funguje i `Alt+M`), stejné písmeno jako v DKM; je i v paletě
příkazů. Rozdělaná práce zůstane, jen se k ní přidá,
co mezitím udělali ostatní. Když nic nového není, řekne to a nic neudělá.

#### Autosave a spolupráce

Všechny prodlevy na jednom místě:

| Co | Jak dlouho |
|---|---|
| od poslední úpravy do nahrání (autosave) | **4 s** (nastavitelné, min. 1) |
| dotaz, jestli někdo uložil — při práci | **20 s** |
| dotaz, jestli někdo uložil — v klidu (90 s bez úhozu) | **120 s** |
| okno na pozadí | neptá se vůbec |
| odmítnutý zápis → sloučit a zkusit znovu | hned, nejvýš 3 pokusy |

V nejhorším případě tedy ostatní uvidí vaši práci do ~25 sekund (4 s na nahrání + 20 s
na jejich dotaz), při klidu u jejich počítače do ~2 minut.

Autosave čeká **4 sekundy** po poslední úpravě (dřív 15) — je to doba, po kterou ostatní
vaši práci nevidí. **Když něco změníte ve chvíli, kdy nahrávání právě běží** (u velké báze
to může být i desítky sekund), odešle se ta změna hned dalším zápisem po jeho dokončení —
v souboru skončí, i když se do právě odesílaného snímku nevešla. Interval se dá změnit v Nastavení. **V editaci detailu autosave
neběží**: nahraje se teprve po jejím ukončení, takže se do souboru nedostává rozepsaný
text. Konflikt autosave vyřeší sám a nevypne se.

### Pojistka proti přepsání dat

Dokud data v okně neprošla načtením z GitHubu, aplikace **nic nenahraje** — ani
přílohy. Bez té pojistky stačilo jedno neúspěšné načtení (okno zůstalo prázdné)
a autosave by tím prázdnem přepsal celý soubor.

Co se stane:

- **Autosave** se zastaví a důvod napíše do stavového řádku: *„Na GitHubu je
  soubor, který v tomhle okně nebyl načten."* Pomůže **Načíst z GitHubu**
  (menu Soubor).
- **Ruční nahrání** se zeptá, jestli opravdu přepsat obsah souboru daty z tohoto
  okna. Po potvrzení se nahraje — to je cesta například po importu JSON ze disku.
- Když soubor na GitHubu ještě **neexistuje**, není co ztratit a první nahrání
  proběhne bez ptaní.

### Samostatné okno entity a víc oken naráz

Tlačítko **Samostatné okno** (🪟) v detailu entity otevře tutéž entitu v novém
okně bez navigace, které jde používat vedle hlavního okna. Je to plnohodnotná
druhá instance aplikace — dá se v ní entitu i editovat.

**Data se berou z okna, které ho otevřelo, ne ze sítě.** Nové okno si od toho
původního vyžádá kopii databáze z paměti, takže otevření nic nestahuje a funguje
i bez připojení. Ze GitHubu se načítá jen tehdy, když původní okno není
k dispozici — typicky když si odkaz na samostatné okno zkopírujete a otevřete ho
jinde nebo později. Rozšifrovaný obsah zabezpečených entit se nepředává: nové
okno se na heslo zeptá samo.

**Obě okna se pak drží v synchronu.** Po změně v jednom okně si druhé okno data
převezme samo, během asi dvou sekund, a napíše to do stavového řádku. Okno, ve
kterém se právě edituje (detail v režimu editace nebo rozepsaná sekce), si
rozdělanou práci nepřepíše — ukáže místo toho pruh s tlačítkem **Převzít data**,
kterým si o převzetí řeknete sami.

Má to dvě meze, se kterými je dobré počítat:

- Synchronizace **neslučuje** souběžné změny. Když se v obou oknech změní něco
  během jedné sekundy, převáží ta pozdější změna.
- Okna si rozumí jen uvnitř jednoho prohlížeče a nad **týmž projektem** (týž
  parametr `?id=`). Dvě různé databáze se nikdy nepromíchají.

## Časté otázky

**Kde jsou moje data?** Trvale jedině v souboru na GitHubu. V prohlížeči běží jen
v paměti okna; v `localStorage` zůstává nastavení (včetně konfigurace GitHubu),
token a odkládací prostor — ne data. Proto po zavření okna bez uložení na GitHub
o změny přijdete.

**Mohu mít víc oddělených databází?** Ano, přes URL parametr `?id=NAZEV`. Každý ID má vlastní storage.

**Jak zálohovat?** Nástroje → Export → JSON. Nebo zapnout GitHub sync.

**Zvuky jsou krátké a odstupňované podle toho, co se stalo:**

| Co se stalo | Jak to zní |
|---|---|
| začíná nahrávání na GitHub | **dva rychlé tiky nízko** |
| **uloženo na GitHub** | **tři tóny vzhůru, výš a hlasitěji** — „hotovo, je to venku" |
| přitekly cizí změny (synchronizace) | dva tóny vzhůru, tiše |
| uloženo lokálně (entita, atribut) | jeden krátký tón |
| nepovedlo se | dva tóny dolů |
| dokončený úkol | fanfára (ta jediná je delší) |

Start nahrávání a úspěšné uložení se liší **čtyřmi věcmi zároveň** — počtem tónů, směrem,
výškou i barvou — abyste poznali, jestli se to ještě posílá, nebo už je venku, i při tiché
reprodukci. **Všechny tyhle zvuky hrají na plnou hlasitost**; ztišit je jde hlasitostí
systému, nebo úplně vypnout v Nastavení → Zvuková odezva.

**Hlášky o průběhu nahrávání se nepředčítají.** „Nahrávám na GitHub…" a „Uloženo na
GitHub (1,8 MB)" zůstávají vidět v bublině dole, ale odečítač obrazovky je nečte — při
automatickém ukládání po čtyřech sekundách by to bylo neúnosně ukecané a nedá se s tím
nic dělat. **Chyby se hlásí dál**, ty vědět potřebujete.

**Mohou ostatní vidět mé Zabezpečené poznámky?** Ne. Jejich obsah je AES-GCM šifrovaný heslem, které se nikam neukládá. Bez hesla nikdo nezíská plain text.
