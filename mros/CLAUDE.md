# CLAUDE.md — Virtuální pracovní prostředí (EGdílna)

Pokyny pro práci na tomto projektu. Přečti celý soubor před první změnou.

---

## 1. Co to je

Jednosouborová webová aplikace `prostredi.html` — osobní „virtuální operační systém":
plochy s dlaždicemi, plovoucí okna, boční panel, sada nástrojů. Slouží jako jednotné
rozhraní k ostatním aplikacím EGdílny (mrello, DMS, eSSL, PIM, RPP…), které se v něm
otevírají v oknech přes iframe.

**Autor a jediný uživatel:** Michal Rada. Prostředí je osobní nástroj, ne produkt —
upřednostňuj jeho konkrétní pracovní postupy před obecnou univerzálností.

---

## 2. Nepřekročitelná pravidla

Tato pravidla platí pro každou změnu. Porušení = vadné dodání.

1. **Jeden soubor.** Celá aplikace je jediné `.html` — HTML, CSS i JS uvnitř. Žádné
   externí skripty, styly, fonty, CDN ani build. Velikost a složitost nevadí.
2. **Žádné `position: fixed` ani `position: sticky`.** Rozvržení stojí na gridu a flexu;
   okna jsou `position: absolute` uvnitř `#okna`. Toto je tvrdý požadavek na přístupnost.
3. **Ladicí výstup nikdy do konzole.** Používej `log(zprava, detail)` — zobrazuje se
   v nástroji *Ladicí výpis*. `console.log` v kódu nesmí zůstat.
4. **Čeština všude.** UI, komentáře, názvy funkcí i proměnných. Anglicky jsou jen
   jazykové konstrukce a webová API.
5. **`node --check` před každým dodáním** (viz kapitola 12).
6. **Žádný předvyplněný obsah.** Prostředí startuje prázdné. Nevytvářej ukázkové
   dlaždice, poznámky ani „vzorové" plochy.
7. **`H1` je název obsahu, ne aplikace.** `#nazev-plochy` = název aktuální plochy.
8. **`aria-live` jen pro krátká potvrzení** — přes `hlas("Uloženo")`. Nikdy pro obsah,
   seznamy nebo dlouhé texty.
9. **Vizuální funkce mají vždy textovou alternativu.** Plocha má nástroj *Textový režim
   plochy* (vnořené `ul`). Když přidáš vizuální prvek, doplň i jeho textovou podobu.
10. **Nikdy `treeview`.** Hierarchie se dělá vnořenými `ul`/`li`.

---

## 3. Nasazení

Soubor patří na **`https://nastroje.egdilna.cz`**, vedle ostatních aplikací EGdílny.

Důvod je zásadní: aplikace otevřené v oknech běží ve `<iframe>`. Když prostředí běží
na stejné doméně jako ony, je iframe first-party a **sdílí jejich `localStorage`
i přihlášení**. Když poběží odjinud (`file://`, `egdilna.github.io`, jiná doména),
Safari (ITP) i Chrome (Storage Partitioning) přidělí vloženému webu oddělené prázdné
úložiště a aplikace se budou ptát znovu. Přesměrování nestačí — rozhoduje adresa
v adresním řádku.

---

## 4. Struktura souboru

Pořadí sekcí v `prostredi.html`:

```
<style>        CSS proměnné → kostra → panel → plocha → dlaždice → okna →
               formuláře → paleta → oznámení → media queries
<body>         #os > nav#sidebar + main#plocha (+ #paleta, #oznameni)
<script>
  pomůcky              $ $$ id esc el dnes cas bezDiakritiky
  nabídky a lišty      ozivitMenu ozivitListu nabidkaTlacitko polozkaMenu
  ladicí výpis         LOG log hlas
  výchozí stav         VYCHOZI_BARVY POPISY_BAREV MOTIVY novyStav S
  typy objektů         TYPY SKUPINY RYCHLE_TVORBA VYCHOZI_NASTROJE zapnuty
  úložiště             KLIC ulozitKonfiguraci ulozit nacist prevzitStav
  vzhled               pouzitVzhled
  markdown             md
  štítky               klicStitku seznamStitku pridatStitek … editorStitku
  objekty              objekt naPlose vsePlose deti vytvorit smazat zmena nahled
  plocha               kreslitPlochu sousedniDlazdice prepnoutFokus seznamPloch
  panel                kreslitPanel
  okna                 otevritOkno zavritOkno doPredu minimalizovat maximalizovat
                       izolovatMaximalizovane ukotvit tahat
  editory              otevritObjekt oknoObjektu zobrazeni editor hlavicka
                       akceDlazdice maZobrazeni prepnoutRezimOkna
  dialogy              stahnout prejmenovat nabidkaDlazdice vzhledDlazdice
                       presunNaPlochu otevritSlozku spustitSezeni upravitPlochu
                       zalozit novaAplikace nastaveniAplikace novaDlazdice
  podpora nástrojů     PRAMENY PREDPISY citace* | SIF_* sif* | tab* | GLOSAR_UKAZKA
                       text* (textTypografie textZPdf textExtrahuj …) | QR_* qr*
  nástroje             NASTROJE = { … } + Object.assign(NASTROJE, { … })
  nastavení            nastaveniOkno novaPlocha spravaStitku
  GitHub               stav* gh* kUlozeni githubOkno
  paleta               prikazy paletaShoda otevritPaletu filtrPalety kreslitPaletu spustitZPalety
  systém               rozlozitOkna prepnoutPanel dalsiOkno dalsiPlocha otevritNabidku
  klávesnice + start
```

---

## 5. Datový model

Celý stav je jediný objekt `S` (viz `novyStav()`):

```js
S = {
  verze, nazvy{}, vzhled{barvy{}, radius*, pismo, velikost, mezera, radaVyska,
  vzorTecek, panelStav}, chovani{…, otviratKeCteni}, nastroje{klic:bool}|null, stitkyBarvy{},
  github{repo,vetev,cesta,token,autoUlozit}, plochy[], aktivni,
  objekty[], kos[], schranka[], pripominky[], zapisnik, navyky[],
  mereni{zaznamy[],bezi}, sablony[], glosar[], citace[], zmeneno
}

`glosar[]` a `citace[]` jsou **jen pozůstatek po starším uspořádání**. Obojí dnes žije
v dlaždicích (typy `slovnik` a `sbirka`); `prenestSbirkyDoDlazdic()` obsah při načtení
prostředí přesype do dlaždic a pole vyprázdní. Nová data se do nich nikdy nezapisují.
```

Objekt (dlaždice):

```js
{ id, typ, nazev, ikona, barva, plocha, rodic, poradi, w, h,
  stitky[], obsah{}, vytvoreno, zmeneno }
```

- `rodic` = id složky, nebo `null` pro dlaždici ležící přímo na ploše.
  `naPlose(p)` vrací jen kořenové dlaždice, `deti(id)` obsah složky,
  `vsePlose(p)` všechno včetně obsahu složek.
- Tvar `obsah` určuje `vychoziObsah(typ)`. Typy jsou v `TYPY`
  (`{n, i, b, sk}` = název, ikona, barva, skupina).

### Sbírky v dlaždicích

Dlaždice `sbirka` (citace) a `slovnik` (pojmy) mají obsah `{ polozky: [] }`:

| Typ | Položka |
|---|---|
| `sbirka` | `{ id, typ, cislo, nazev, jednotka, cast, odst, pism, bod, veta, priloha, zneni, text, poznamka, zmeneno }` — celý formulář nástroje *Citace a odkazy*; `text` je doslovné znění ustanovení |
| `slovnik` | `{ id, pojem, vyklad, oblast, odkaz, zmeneno }` |

Citace se nikdy neukládá odvozená — skládá se až při vykreslení (`citaceVarianty()`),
takže změna sazby citací se projeví i zpětně na starých záznamech.

Nástroje *Citace a odkazy* a *Glosář pojmů* nad těmito dlaždicemi pracují **napříč
všemi** (`polozkyTypu(typ)` vrací `{o, p}`, tedy dlaždici a položku) a nové položky
ukládají do dlaždice zvolené v `vyberDlazdice()`; když žádná neexistuje, první uložení
ji založí (`cilovaDlazdice()`). Nástroj je tedy nad daty, ne jejich vlastníkem —
jediné úložiště je plocha.

Import a export mají obě sbírky společný: `citaceDoTabulky` / `citaceZTabulky`
a `slovnikDoTabulky` / `slovnikZTabulky` převádějí mezi položkami a mřížkou,
`tabDoCsv()` z tabulkového převodníku z ní udělá CSV i TSV, `nactiZeSouboru()`
přečte JSON, CSV i TSV a formát pozná sám. Sloupce citací jsou navržené tak,
aby přežily kolečko export → import; sloupec *Citace* je jen pro čtení,
data nesou strukturované sloupce.

**Jedna dlaždice** má vlastní dvojici: *Exportovat jako JSON* (`stahnout()` nad celým
objektem dlaždice) a `dlazdiceZeDat(d)` s oknem `vlozitDlazdiciZeSouboru()`. Vložená
dlaždice dostane **nové id**, `plocha: S.aktivni`, `rodic: null` a pořadí na konec,
takže originál zůstane, kde je, a soubor jde vložit opakovaně. `dlazdiceZeDat` přijme
jednu dlaždici i pole dlaždic, ověří `TYPY[typ]`, doplní chybějící `obsah`
přes `vychoziObsah()` a zálohu celého prostředí (`{objekty:[…]}`) odmítne s odkazem
na *Nastavení → Data*. Akce visí tam, kde se dlaždice **zakládají**: v okně *Nová
dlaždice*, ve *Správci dlaždic*, v hlavní nabídce a v paletě. **Do nabídky otevřené
dlaždice nepatří** — vkládaná dlaždice s tou otevřenou nemá nic společného, vzniká
vedle ní. Export tam naopak patří, ten se té dlaždice týká.

**Kalendář** nežije jen z `S.pripominky`: `ukolySTerminem()` posbírá napříč dlaždicemi
typu `ukoly` všechny **nesplněné úkoly s termínem** a kalendář je ukazuje v mřížce
(značka 🎯 v buňce dne a popisek dne s počty a názvy), v sekci *Po termínu* a promíchané
s připomínkami v sekci *Nadcházející*. Kontrolní seznam termíny nemá, takže do kalendáře
nevstupuje. Úkol z kalendáře jde otevřít v jeho dlaždici; kalendář sám obsah dlaždic nemění.

**Nabídky dlaždic** staví `polozkyDlazdic(seznam)` — položky řadí abecedně, aby v menu
fungovalo psaní prvního písmene, popisek nese název a typ a výběr přepne na plochu
dlaždice a otevře ji. Obě nabídky berou `naPlose()`, tedy **jen to, co je na ploše
vidět** — obsah složek do nich nepatří, složka je jedna položka a dovnitř se jde jejím
otevřením. `nabidkaVsechDlazdic()` staví skupiny po plochách přes `rychleMenuSkupiny()`. Skupina je `<ul role="group">` s popiskem
plus viditelný nadpis s `aria-hidden`, takže se název plochy neopakuje v každé položce
a šipky ho přeskočí (jedou jen po `[role=menuitem]`).

**Pořadí ploch** drží `seraditPlochy()`: první plocha je domovská a zůstává na místě,
zbytek se řadí abecedně přes `localeCompare(…, "cs")`. Řadí se **uložené pole**, takže
stejné pořadí platí v panelu, v paletě, v nabídkách i při přepínání klávesou F8.
Volá se po načtení stavu, po založení plochy a po přejmenování — ale až na události
`change`, ne `input`, jinak by seznam poskakoval při každém napsaném písmenu.

---

## 6. Úložiště — jen GitHub

**Do `localStorage` se ukládá výhradně přístup k repozitáři** a příznak režimu úprav (`{github:{…}, rezimUprav}` pod
klíčem `prostredi-konfigurace-v1`). Žádná uživatelská data. Nezaváděj zpět ukládání
stavu do prohlížeče — bylo odstraněno kvůli kvótě a limitům na velikost souborů.

Tok:

- `ulozit()` — označí stav jako nesynchronizovaný, uloží konfiguraci, naplánuje commit.
  Volej po **každé** změně dat.
- `naplanovatSync()` — commit 8 s po poslední změně; dále při skrytí karty,
  při zavření a pojistkou každé 2 minuty.
- `ghUlozit(tise)` / `ghNacist(odkud)` — `ghSha` se drží v paměti.

**Mez 1 MB je v tomhle toku past, na kterou se dá naletět.** Contents API vydá obsah
souboru jen do 1 MB; u většího vrátí `content: ""` a `encoding: "none"`, takže naivní
`atob(sr.content)` dá prázdný řetězec a `JSON.parse` spadne — prostředí se tváří jako
poškozené, ačkoli je v repozitáři celé. Stačí k tomu jedna dlaždice typ `soubor`
s PDF (base64 nafoukne soubor o třetinu). Proto:

- čtení jde přes `ghObsahSouboru(sr)` — když obsah nedorazí, dotáhne ho z Git Data API
  podle SHA blobu (`git/blobs/{sha}`, až 100 MB);
- zápis nad `GH_MEZ` (1 MB) jde přes `ghUlozitVelke()` — blob → strom → commit → ref;
  Contents API zůstává pro běžná malá uložení;
- base64 se dělá `textDoBase64()` / `base64DoTextu()` nad `TextEncoder`em a po blocích,
  ne `btoa(unescape(encodeURIComponent(…)))` — ten na několikamegabajtovém řetězci
  vyrábí obří mezikopie.

**Vložené soubory jsou mimo hlavní JSON, jako skutečné binární soubory.** Na pomalém
internetu se dvoumegabajtový soubor nahrával minuty a padal. `ghRozdelit()` proto při
uložení vyjme `obsah.data` delší než `GH_VNEJSI_MEZ` (dlaždice i koš) a uloží ho jako
`<cesta bez .json>-soubory/<git sha>.<přípona>` — PDF je v repozitáři opravdu PDF, bez
base64 a o třetinu menší. V JSONu zůstane odkaz `obsah.dataGit {sha, cesta, mime, binarni:true}`;
v paměti je `obsah.data` dál data: URL, takže zbytek aplikace se nemění. Git sha se počítá
z bajtů v prohlížeči (`gitShaBytu()`), co repozitář už má (`ghZnameBloby`), se znovu neposílá
— běžné uložení je pár kB přes Contents API. Nové soubory, odkazy na známý blob na nové
cestě i odebrání nepoužitých souborů (`ghZnameCesty`, jen ty, které ve větvi opravdu jsou)
jdou s JSONem jedním commitem přes `ghUlozitVelke()`. `ghDoplnitVnejsi()` po načtení složí
data: URL zpět; starší odkazy bez `binarni` (data: URL jako text v `.txt`) načte taky
a při dalším uložení je převede na binární a starý `.txt` odebere. `kUlozeni()` (záloha
ke stažení) obsahuje data celá.

**Token sdílený s DKM.** DKM běží na stejné doméně a token drží v `localStorage` pod
`dkm-github-token`. `prevzitTokenZDkm()` (volá ho `nacist()`) ho převezme a nastaví
`S.github.tokenZDkm = true`, takže výměna tokenu v DKM se projeví i v MROS. Ručně zapsaný
token v okně GitHubu nastaví `tokenZDkm = false` a má přednost; tlačítko *Převzít token
z DKM* ho vrátí. Příznak je v sekci `github`, do repozitáře se tedy nedostane.

**Pojistka proti přepsání:** `ghNacteno` je `false`, dokud nevíme, co v souboru je.
`ghUlozit()` v tom stavu **neuloží nic** — jinak by jedno neúspěšné načtení tiše
přepsalo celé prostředí prázdným. Nastaví se po úspěšném načtení, když soubor ještě
neexistuje, nebo když uživatel přepsání výslovně potvrdí tlačítkem v okně GitHubu.

**Obnova:** `ghHistorieOkno()` vypíše commity souboru (`commits?path=…`) a umí kteroukoli
verzi načíst (`ghNacist(sha)`); do repozitáře se zapíše, až když uživatel dá *Uložit nyní*.
Každé uložení je commit, takže starší stav je vždy po ruce.
- `kUlozeni()` — serializace **bez sekce `github`**. Token se do repozitáře nesmí
  dostat: GitHub takový commit odmítne ochranou proti únikům údajů a soubor pak vůbec
  nevznikne (tato chyba už jednou byla, nezaveď ji znovu).
- `prevzitStav(d)` — převezme data z GitHubu, ponechá místní přístupové údaje,
  provede migrace (sjednocení štítků, `rodic` u složek).
- 404 při načtení = soubor zatím neexistuje, **není to chyba nastavení**.

Ukazatel stavu je na dvou místech (`#stav-ulozeni` v patičce panelu,
`#stav-plocha` nad plochou), čas posledního uložení je relativní
(`relativne()`, `Intl.RelativeTimeFormat`), překresluje se **jednou za minutu**.

---

## 6b. Dlaždice: zobrazení a úpravy

Okno dlaždice staví `oknoObjektu()`. Nahoře je lišta (`role="toolbar"`) s přepínačem
režimu a nabídkou *Další akce*, pod ní obsah v jednom ze dvou režimů:

- **Zobrazení** (`zobrazeni()`) — výchozí. Obsah je sazba, ne formulář: text v odstavcích,
  Markdown vykreslený, kód v `<pre>`, tabulka jako tabulka, odkazy jako odkazy.
  **Činné zůstává to, co je práce s obsahem, ne jeho úprava** — zaškrtávátka
  v kontrolním seznamu a úkolech, otevírání odkazů, tlačítka počítadla. Vše ostatní
  (přejmenování, mazání položek, termíny, priority) je až v úpravách.
- **Úpravy** (`editor()`) — dosavadní editor se všemi poli včetně názvu a štítků.

Přepíná se tlačítkem v liště, klávesou **F4** nebo příkazem v paletě
(`prepnoutRezimOkna()` hledá `[data-prepinac-rezimu]` v aktivním okně).
Výchozí režim vrací `vychoziRezim(o)`: **čerstvě založená dlaždice se otevře rovnou
k úpravám**, jinak rozhoduje `S.chovani.otviratKeCteni` (*Nastavení → Chování*).
Za čerstvou se považuje ta, kterou `vytvorit()` dostal bez obsahu — evidenci drží
běhová množina `noveDlazdice` (mimo stav `S`, je to jednorázová informace) a `vychoziRezim()`
z ní záznam rovnou maže, takže podruhé se okno otevře podle nastavení. Dlaždice, které
vzniknou s hotovým obsahem (výstup nástroje, vložení ze schránky), i sbírky zakládané
přes `cilovaDlazdice()` se otevírají ke čtení — tam uživatel nic nedopisuje.

`BEZ_ZOBRAZENI` vyjmenovává typy, které nejdou přes `oknoObjektu()`: aplikace a odkaz
jsou samy o sobě zobrazením. **Složka a sezení mají režimy vlastní** — `otevritSlozku()`
a `spustitSezeni()` staví lištu se stejným `data-prepinac-rezimu`, takže na ně funguje
i F4. Ve čtení jde hned o obsah: u složky seznam dlaždic uvnitř, u sezení seznam toho,
co se otevře, a tlačítko *Spustit sezení*; štítky jen jako text. Teprve v úpravách
přibude `hlavicka()` s polem názvu a editorem štítků, u sezení navíc výběr na přidání
dlaždice, volba uspořádání oken a křížky na odebrání. Práce s obsahem (otevřít dlaždici,
vyjmout na plochu, smazat, vytvořit ve složce novou, spustit sezení) je dostupná v obou
režimech — to není úprava objektu, ale práce s ním.

**Ukotvení na půlku plochy** je první čtveřice v nabídce *Další akce* — *Levá*, *Pravá*,
*Horní* a *Dolní polovina*. Dělá totéž co Ctrl+Alt+šipka (`ukotvit(okno, klávesa)`,
klíče jsou proto názvy kláves a `POLOVINY` k nim přidává jméno do nabídky i do hlášení).
Okno se hledá podle klíče `obj-<id>` až při kliknutí, takže položka funguje i po
překreslení obsahu. Z maximalizace se napřed vrátí `obnovitVelikost()` a zavolá
`izolovatMaximalizovane()` — jinak by se rozměry přepsaly zpátky a plocha by zůstala
nedostupná.

**Lišta okna je jedno tlačítko, ne řada.** Co není ovládání okna (minimalizovat,
maximalizovat, zavřít) ani přepínač režimu na F4, patří do nabídky *Další akce* —
`listaDlazdice(o, navic)` bere volitelné akce navíc a přidá je **před** obecné
`akceDlazdice(o)`. Tím se živí okno aplikace (znovu načíst, otevřít v nové kartě,
přejmenovat, nastavení), složka (otevřít ve správci souborů) i sezení (spustit sezení).
Lištu si přes `listaDlazdice()` staví i `oknoObjektu()`, aby nabídka vznikala na jediném
místě. Důvod je přístupnost:
šest tlačítek v liště odečítač prochází dlouho a opakuje u nich název okna. Když lišta
zbyde na jediné tlačítko, nedávej jí `role="toolbar"` — „toolbar, 1 položka" je jen šum.

Smazání složky vrací dlaždice uvnitř na plochu (`smazat()` jim nuluje `rodic` a dává
plochu složky). Bez toho by visely na neexistujícím rodiči a zmizely z plochy i ze
správce souborů, protože `naPlose()` bere jen dlaždice bez rodiče.

Nový typ dlaždice proto potřebuje **tři** větve: `case` v `editor()`, `case`
v `zobrazeni()` a `case` v `nahled()` pro náhled na ploše. Když větev v zobrazení
chybí, ukáže se hláška o režimu úprav.

**Enter v poli položky** kontrolního seznamu, nápadníku i úkolů založí další položku hned
pod tou rozepsanou a přesune do ní fokus — seznam se tak píše bez sahání po myši.

**Stav nápadu** (`NAPAD_STAVY`, `vyberStavuNapadu()`) je volitelná ikona u položky
nápadníku: ✏️ ☑️ 🧠 ❓ ❗️ 🗑 nebo nic. Přepíná se **i v režimu zobrazení** — označit
nápad není úprava obsahu, ale práce s ním — a ikona se propisuje i do náhledu dlaždice.

**Útržek kódu v zobrazení** je sbalený v `<details>` (souhrn nese jazyk a počet řádků);
tlačítka *Zkopírovat kód* a *Vložit ze schránky* jsou vedle něj, takže nahrání nové verze
nevyžaduje režim úprav. Čtení schránky jde přes `navigator.clipboard.readText()`;
když ho prohlížeč nepustí (Firefox ho neumí, Safari se ptá), nabídne se náhradní pole
s tlačítkem *Použít vložený kód*.

**Historie schránky** (`S.schranka`, 50 záznamů po 4000 znacích) se plní třemi cestami:

1. tlačítky *Zkopírovat* v prostředí — přes `zkopirovat()`, které zapíše do systémové
   schránky i do historie;
2. posluchači událostí `copy` a `cut` na `document` (`zachytKopii()`) — zachytí každé
   Ctrl+C **uvnitř stránky**, ve výběru textu i ve formulářovém poli;
3. tlačítkem *Ze schránky* — úplně prvním v liště plochy, ještě před přepínačem panelu —, klávesou **Ctrl+Shift+V** nebo příkazem
   v paletě (`zeSchrankyDoHistorie()`) — jediná cesta pro to, co bylo zkopírováno mimo
   stránku.

**Naslouchat systémové schránce prohlížeč nedovolí** a nedovolí to žádným trikem:
událost o kopírování v jiném programu ani v iframu cizí aplikace se ke stránce nedostane
a čtení schránky na pozadí je zakázané. Proto ta třetí cesta: `readText()` po kliknutí
(tedy s gestem uživatele), a když ho prohlížeč nepustí — Firefox ho neumí, Safari se ptá —
nabídne `nahradniSchranka()` okno s polem na ruční vložení.

`zachytKopii()` **přeskakuje pole `input[type=password]`** (token do GitHubu, heslo
šifrované poznámky). Historie je součást stavu a putuje do repozitáře, takže co se do ní
zapíše, to se uloží; tohle je jediná výjimka, ostatní obsah se zapisuje bez ptaní.

**Obsah záznamu se v okně historie sází jako Markdown** (`md()`), ne jako prostý text:
nadpisy, tučné, odrážky, kód a hlavně **klikací odkazy**, včetně holých adres. `md()`
proto autolinkuje i holé `http(s)://` adresy — až **za** odkazy v závorkách a jen tam,
kde adresa začíná po mezeře nebo na začátku, jinak by se chytla i adresa uvnitř hotového
`href="…"`. Koncová interpunkce do odkazu nepatří. Odkazy mají `target="_blank"`, bez
toho by kliknutí opustilo prostředí. Vysoký záznam dostane vlastní posuvník
(`max-height`), obsah má v položce celý řádek a tlačítka jsou pod ním.

Dvě věci okolo, na které se u Markdownu naráží: `.md p:empty` je schované, protože
prohlížeč odstavec kolem nadpisu nebo seznamu rozdělí na prázdný `<p>` a ten blok
(ze řetězce to odstranit nejde), a řádková pravidla seznamu jsou `.seznam>li`, aby
odrážky z Markdownu uvnitř položky nevypadaly jako řádky tabulky.

`doSchranky()` vrací `true`, když opravdu přibyl záznam — shodný text hned za sebou jen
posune čas u prvního. Po každém zápisu volá `obnovitSchranku()`, které překreslí otevřené
okno historie; nedělá to, když je v okně zaostřené tlačítko, aby uživatel nepřišel o fokus.

**Vkládání ze schránky** obsluhují `textNaPolozky()` (víceřádkový text → položky
seznamu, rozezná odrážky, číslování i `[x]`) a `mdOdkaz()` s `vlozitMdOdkaz()`
(odkaz v Markdownu → název a adresa). Obojí visí na události `paste` a zasáhne jen
tehdy, když text odpovídá — jednořádkové vložení i obyčejná adresa projdou beze změny.

**Skrývání hotových položek** řeší `tlacitkoSkrytHotove(obsah, hotovych, poZmene, slovo)`
— má ho seznam úkolů („splněné“) i kontrolní seznam („hotové“), nápadník ne (v editoru
je proto podmínka `o.typ==="seznam"`, protože obsluhu sdílí s `napady`). Volba se drží
v obsahu dlaždice (`obsah.skryvatHotove`), takže platí pro čtení i úpravy a přežije
zavření okna; statistika, proužek i náhled na ploše počítají dál se všemi položkami.
Když se při zapnutém skrývání položka zaškrtne, zmizí ze seznamu — fokus proto přeskočí
na další položku podle `data-poradi`, ne do prázdna.

**Náhled kontrolního seznamu a úkolů ukazuje jen to, co zbývá** — hotové položky
v něm místo neberou. Statistika v hlavičce i popisek dlaždice přitom počítají dál se
všemi a „a další N" počítá jen z nedokončených; když nezbývá nic, stojí tam *Vše hotovo*.
Nápadník se to netýká, ten položky neodškrtává.

**Ministatistiku** kontrolního seznamu a úkolů kreslí `postupHtml()` do náhledu
dlaždice a `souhrnDlazdice()` ji přidává do `aria-label` dlaždice, aby ji přečetl
i odečítač obrazovky. Proužek postupu je `.postup` s vnořeným `<i>` o šířce v procentech.
Složka do popisku hlásí počet položek (`sklonovanePolozky()` skloňuje: položka / položky /
položek), prázdná řekne „prázdná“.

**Dlaždice nepopisuje ovládání.** Dřív měla `aria-describedby` se skrytou větou
o Enteru, nabídce a Delete — odečítač ji předčítal u každé ikony na ploše a byla to
jen omáčka navíc. Popisek dlaždice nese název, typ a stav, nic jiného; klávesy patří
do nápovědy.

**Pořadí položek** řeší `tlacitkaPoradi(pole, n, popis, box, ulozAKresli)` — vrací
dvojici tlačítek ↑ a ↓, na krajích nedostupných. Po přesunu překreslí seznam a vrátí
fokus na přesunutou položku podle `data-poradi` a `data-smer`, aby šlo pořadí měnit
i z klávesnice. Používají ho editory kontrolního seznamu, nápadníku, úkolů, odkazníku,
deníku, řádků tabulky a sbírky citací. Slovník pojmů je řazený abecedně, ruční pořadí
tam nedává smysl. Vrácené pole tlačítek se do `append()` musí rozbalit (`...`),
`el()` si pole zploští samo.

---

## 7. Okna

```js
otevritOkno({ klic, nazev, ikona, sirka, vyska, bezokraje, escZavre, obsah })
```

- `klic` je jedinečný identifikátor; druhé volání se stejným klíčem okno jen vytáhne
  do popředí. Konvence: `obj-<id>`, `n-<nastroj>`, `nastaveni-app-<id>`.
- `obsah` je funkce `(telo, okno) => {}`.
- Okno je `<article>` s `aria-labelledby` na vlastní `<h5>` — **není to `role="dialog"`**.
  `h5` je zvolené záměrně, aby šlo mezi okny skákat klávesou pro nadpisy a nekolidovalo
  to s `h1` plochy, `h2` sekcí panelu a `h3` uvnitř nástrojů.
- Pod 620 px šířky se okna otevírají přes celou plochu.
- **Escape v okně okno minimalizuje**, nezavírá ho — obsah i rozdělaná práce zůstávají
  a okno se vrátí kliknutím v bočním panelu (sekce *Okna*) nebo příkazem
  *Zobrazit skrytá okna*. Zavírá se jen křížkem v liště okna.
- `escZavre:true` je výjimka pro nabídky a krátké dialogy (`nabidka-*`, `nova`,
  `presun-*`, `vzhled-*`, `plocha-*`, `nastaveni-app-*`, `seznam-ploch`), kde Escape
  znamená „zrušit" — ty se zavírají. Nové okno s trvalým obsahem příznak nedostává.
- Protože `.okno.min` je `display:none`, `minimalizovat()` odvede fokus ven
  (`fokusPoMinimalizaci()`: položka okna v panelu → jiné otevřené okno → dlaždice).

**Maximalizace = režim jednoho okna.** `maximalizovat()` + `izolovatMaximalizovane()`
nastaví bočnímu panelu, liště, mřížce dlaždic i ostatním oknům `inert` a `aria-hidden`
a přidá `#os.jenokno`. Pro odečítač i tabulátor zbyde jen to jedno okno. Režim se ruší
obnovením velikosti, minimalizací, zavřením, uspořádáním oken i otevřením nového okna.
**Když měníš cokoli kolem oken, volej `izolovatMaximalizovane()`.**

**Okno v popředí skrývá, co je pod ním** (`S.chovani.izolovatOkna`, výchozí zapnuto,
*Nastavení → Chování*). Důvod: VoiceOver na dotykovém zařízení nahmatá i prvek schovaný
pod oknem. Mimo maximalizaci `izolovatMaximalizovane()` dá `inert` + `aria-hidden` všem
oknům kromě okna v popředí (`oknoVPopredi()` — aktivní, jinak nejvýš položené) a z plochy
jednotlivě těm dlaždicím a prvkům lišty, které nějaké viditelné okno geometricky překrývá
(`prekryva()`); nezakryté dlaždice zůstávají dostupné. Značka `data-zakryto` hlídá, že se
odkrývá jen to, co skryla tahle funkce (`skrytPodOknem()`). Přepočet po tažení, změně
velikosti, posunu plochy a překreslení dělá `izolovatPozdeji()` (jednou za snímek);
`doPredu()` volá izolaci vždy. Inertní okno nedostane kliknutí, proto `klikMimoOkno()`
(pointerdown v zachytávací fázi na `#plocha`) dopočítá z geometrie, kam myš mířila,
a okno vytáhne do popředí. `zobrazitPlochu()` (paleta, hlavní nabídka) schová všechna
okna do panelu. Šipky mezi dlaždicemi inertní dlaždice přeskakují.

**Načíst znovu z GitHubu** (`nacistZnovu()`, tlačítko *⟳ Načíst znovu* v liště plochy hned za
*Ze schránky*, aby bylo po ruce i se sbaleným panelem; dále paleta a hlavní nabídka) natáhne aktuální soubor bez obnovení stránky; neuložené změny po
potvrzení nejdřív uloží, a když uložení selže, nenačítá.

Výběr okna a plochy jsou prostá menu (`rychleMenu()` staví okno s `role="menu"`
přes `polozkaMenu()` a `ozivitMenu()`): položka se vybere, okno jde do popředí
(skryté se nejdřív obnoví) nebo se přepne plocha, a nabídka se zavře. Správa oken
(uspořádání, zavírání) zůstává v nástroji *Správce oken*, správa ploch v hlavní
nabídce, v bočním panelu a v *Nastavení → Plochy*.

Datum a čas jsou v bočním panelu nad plochami (`#sb-cas`, `kreslitCas()` a `tikatCas()`
každých 15 s), řídí je `S.chovani.ukazovatDatum`. Lišta plochy má vedle palety tlačítko
*🪟 Okna*, které otevře *Správce oken* a nese počet otevřených oken — aby byl seznam
oken po ruce i se zavřeným panelem.

`#sidebar` a `#plocha` mají v mřížce `#os` napevno `grid-column:1` a `grid-column:2`.
Bez toho by se plocha při skrytém panelu (`sidebar.hidden`, i režim jednoho okna) přesunula
do sloupce `auto`, zúžila se na šířku obsahu a maximalizované okno by byl jen pruh vlevo.

---

## 8. Nástroje

Registr `NASTROJE` — položka `{ n, i, b, w, v, f, skryt }` (název, ikona, barva,
šířka, výška, render funkce, skrytí ze seznamu). Nový nástroj:

1. Přidej do `Object.assign(NASTROJE, { … })` v sekci rozšiřujících nástrojů.
2. `f: (telo, okno) => { … }` staví obsah přes `el()`.
3. Nezapisuj do `VYCHOZI_NASTROJE`, pokud nejde o jádrovou funkci — uživatel si nástroj
   zapne v *Nastavení → Nástroje* (`zapnuty(klic)`).
4. Vypnuté nástroje se neukazují v bočním panelu ani v hlavní nabídce. **V paletě
   příkazů jsou všechny** — zaškrtávátko v nastavení řídí, co je po ruce, ne co jde
   otevřít; vypnutý nástroj má v paletě poznámku *není v panelu*.

`nastaveni` a `napoveda` mají `skryt: true` — jsou trvale v patičce panelu.

### Podpora nástrojů

Delší logika nástrojů žije v samostatných funkcích nad registrem, ne v `f()`:

| Oblast | Funkce | Poznámka |
|---|---|---|
| Citace | `citacePrazdna` `citaceUstanoveni` `citacePramen` `citaceVarianty` `citaceOdkaz` `citaceNormalizuj` `citaceNajdi` | `PRAMENY` = typy pramenů se skloňováním, `PREDPISY` = našeptávání názvů; `citaceVarianty` vrací dvojice [popis, text] a přidává šablony se zněním, pokud je vyplněné |
| Šifrování | `sifKlic` `sifZasifruj` `sifDesifruj` | AES-256-GCM, PBKDF2 (210 000 iterací), formát `MROS-AES-GCM-1:` + base64(sůl 16 B \| IV 12 B \| šifra) |
| Tabulky | `tabNacti` `tabZCsv` `tabZMarkdownu` `tabZJson` `tabZHtml` `tabDo*` `tabTransponuj` | `tabNacti` rozpozná formát vstupu sám |
| Text | `textTypografie` `textZPdf` `textNeviditelne` `textZalomit` `textExtrahuj` `textFrekvence` `textCtivost` `textMnozina` `textVety` `textSpojitOdstavce` | čisté funkce text → text, jdou použít i jinde |
| QR | `qrMatice` `qrSvg` `qrIban` | vlastní kodér podle ISO/IEC 18004 |

**QR kodér** umí režim bajtů (UTF-8), verze 1–40 a všechny čtyři úrovně opravy.
`QR_ECC` a `QR_BLOKY` jsou tabulky ze standardu, zbytek se počítá:
`qrSurove()` (počet datových modulů), `qrZarovnani()` (zarovnávací značky),
Reed–Solomon nad GF(256) s generátorem 0x11D, výběr masky podle penalizace.
Výstup je bit po bitu shodný s knihovnou `qrcode` — při zásahu do kodéru se to dá
znovu ověřit porovnáním matic. `qrIban()` skládá IBAN z tuzemského čísla účtu
(kontrolní číslice mod 97), používá ho šablona QR platby (SPAYD).

**Nezlomitelné mezery a jiné neviditelné znaky** patří do zdrojového kódu jen jako
`\u00a0`, nikdy doslova — jinak se nedají v kódu odlišit od obyčejné mezery a tiše
rozbijí regulární výrazy.

---

## 9. Přístupnost — použité vzory

| Prvek | Sémantika |
|---|---|
| Boční panel | `nav` > sekce s `h2` + `ul`/`li` |
| Hlavní nabídka (Ctrl+F10), nabídka dlaždice, „Další akce ▾" | `role="menu"` + `menuitem`, `ozivitMenu()` |
| Ovládání okna, akce plochy, lišta dlaždice a složky, patička | `role="toolbar"`, `ozivitListu()` — jen když má lišta **víc než jeden** ovládací prvek |
| Okno | `article` + `aria-labelledby` → `h5` |
| Dlaždice | `<a href>`, `aria-label` = **název, pak typ**, pak stav, štítky a poloha v mřížce (u typu `aplikace` se typ vynechává); `aria-describedby` → vykreslený náhled, který začíná názvem |
| Paleta příkazů | nativní `<dialog>` + `showModal()` (jediné modální místo), vstup `role="combobox"` nad `role="listbox"` s `role="option"`, výběr přes `aria-activedescendant` |
| Přepínače velikosti dlaždice | tlačítka s `aria-pressed` v `role="group"` |

**Paleta příkazů jede stejnou technickou cestou jako ostatní nástroje v repozitáři**
(`pim`, `dkm`, `plantuml`) — kdo ji bude měnit, ať tu shodu nerozbíjí:

- nativní `<dialog id="paleta">` otevřený `showModal()`; Escape, fokusová past i pozadí
  (`::backdrop`) tím padají na prohlížeč, ruční je jen zavření kliknutím mimo obsah;
- vstup `role="combobox"` s `aria-controls` a `aria-activedescendant` nad `<ul role="listbox">`
  s položkami `<li role="option" aria-selected>`; položka **není tlačítko**, listbox si
  klávesy řeší sám;
- patička s počtem (`role="status"`) a nápovědou kláves v `<kbd>`;
- příkaz má `{id, kat, n, i, z, napoveda, f}`; `id` je stabilní klíč (nedávné, ladění),
  `kat` kategorie z `PALETA_KATEGORIE` řazená podle `PALETA_PORADI`;
- hledání: `paletaNormalizuj()` (malá písmena, bez diakritiky, s mapou zpět na původní
  pozice), `paletaSkoreTokenu()` (začátek názvu → začátek slova → kdekoli v názvu →
  jinde v datech příkazu → písmena za sebou), více slov se spojuje a **všechna musí
  sednout**; shoda se zvýrazní `<mark>` skládáním uzlů, nikdy `innerHTML`;
- klávesy ve vstupu: šipky, Home, End, PageUp/PageDown po osmi, Enter spustí;
- `spustitZPalety()` **nejdřív zavře dialog a teprve pak (v `setTimeout`) spustí akci** —
  jinak by modální dialog bral fokus oknu, které příkaz otevře;
- naposledy použité drží `paletaPosledni` a jsou nahoře. Na rozdíl od plantuml se
  **neukládají**: jediné úložiště mros je GitHub a kvůli pořadí v paletě nemá smysl
  dělat commit, do `localStorage` patří jen přístup k repozitáři.

`ozivitMenu()` řeší šipky, Home/End, hledání podle prvního písmene a roving tabindex.
`ozivitListu()` řeší šipky doleva/doprava a jediný vstup tabulátorem.
`nabidkaTlacitko()` je rozbalovací nabídka s `aria-haspopup`/`aria-expanded`,
Escape zavírá jen nabídku a vrací fokus na tlačítko.

Skrytí panelu se dělá atributem `hidden` (ne `width:0`) — jinak zůstane v přístupnostním
stromu. Fokus se před skrytím přesune na tlačítko pro zobrazení.

Šipky na ploše hledají nejbližší dlaždici geometricky (`sousedniDlazdice()`), ne podle
pořadí v DOM, kvůli různě velkým dlaždicím.

**Dlaždice je odkaz** (`<a href>`), ne tlačítko: otevřít dlaždici je přechod jinam, ne
akce nad stránkou, a odečítač ji tak nabídne i v seznamu odkazů. V `href` je u typů
`odkaz` a `aplikace` rovnou jejich adresa (Cmd+klik ji otevře v nové kartě), jinak kotva
`#dlazdice-<id>`; obyčejné kliknutí si v obou případech bere obsluha a `preventDefault()`,
takže se nikam nenaviguje. `tabindex` ani `role` dlaždice nepotřebuje — odkaz je
zaostřitelný sám. Enter obsluhuje `keydown` s `preventDefault()`, aby se okno neotevřelo
dvakrát (nativní aktivace odkazu by poslala ještě `click`), mezerník funguje navíc.

**Název je první, všude.** V `aria-label` dlaždice stojí na začátku a typ, stav, štítky
i poloha jsou upřesnění za ním (`popisDlazdice()`) — hledá se podle názvu a při chození
šipkami je to jediné, co musí zaznít hned.

Stejně začíná názvem i popis z náhledu, a to **bez jediné kopie textu navíc**:
`aria-describedby` bere **dva** prvky, `nazev-<id>` (název v hlavičce) a `telo-<id>`
(náhled), takže popis zní „Lhůty Splněno 0 z 1 · 0 % Podat odvolání". Název v hlavičce
proto **nesmí být `aria-hidden`** — jinak by byl jen ve jméně odkazu a obsah dlaždice
by žádný název neměl. Ikona `aria-hidden` zůstává, ta je dekorace. Nedělej to skrytým
`<span>` s názvem uvnitř těla: text by na dlaždici byl dvakrát a při přejmenování se
rozejdou. Prázdný náhled (aplikace s adresou) `aria-describedby` nedostane vůbec —
popis by byl jen název znovu.

**Obsah náhledu je popis, ne jméno.** Dlaždice má `aria-describedby` na své vlastní
`.d-telo` (`id="telo-<id>"`), takže odečítač přečte i to, co je v náhledu vidět — položky
seznamu, začátek poznámky, počet položek ve složce — ale jméno odkazu zůstane krátké.
Ukazuje se na **vykreslený prvek**, ne na schovanou kopii textu: popis se tím mění
spolu s náhledem a nikde se nedrží druhá verze téhož. Prázdné tělo (aplikace s adresou)
`aria-describedby` nedostává, nebylo by co číst. Proužek postupu je proto `aria-hidden`
— text o řádek výš říká totéž a v popisu by se ta věta objevila dvakrát za sebou.
Z téhož důvodu nemá dlaždice typu `aplikace` ani `title`: bez popisu by se bublina stala
popisem a „Aplikace v okně" by se vrátilo zadními vrátky.

**Poloha v mřížce** je na konci jména: *„…, řádek 2, sloupec 3"*. Mřížka skládá dlaždice
automaticky (`auto-fill`), takže poloha je známá až z vykreslení — `doplnitPolohu()` ji
počítá z šířky stopy, výšky řady a mezer (ne seskupováním podle souřadnic, aby seděla
i u dlaždic přes víc sloupců a řad) a přepisuje `aria-label`. Mění se i bez překreslení
plochy — po změně šířky okna nebo po sbalení panelu — proto na `#mrizka` visí
`ResizeObserver` (`sledovatPolohu()`), který obojí zachytí jedním posluchačem.

**Popisek u aplikace vynechává typ.** „Aplikace v okně: Plaud" je o slovo delší pokaždé,
když se po ploše jede šipkami, a nic to neříká — název aplikace mluví sám. Ostatní typy
si typ v popisku nechávají, protože u nich „Poznámka" nebo „Úkoly" nese informaci.

**Režim úprav plochy** (`prepnoutRezimUprav()`, přepínač *✏️ Upravit plochu* s `aria-pressed`
v liště plochy, paleta, hlavní nabídka) je cesta pro dotyk a VoiceOver na mobilu. Pod každou
dlaždicí `ovladaniDlazdice()` přidá řádek: pořadí jako **nativní** `<input type="range">`
(`aria-valuetext` „3 z 8", na `change` volá `posunoutNa()` a vrátí fokus na posuvník) — vlastní
`role="slider"` VoiceOver na iPhonu švihem neovládá — a tlačítka *Akce* (`nabidkaDlazdice`),
*Přesunout* (`presunNaPlochu`) a *Smazat*. Ovládání je **vedle** odkazu dlaždice v `li`, ne
v něm. Na konci mřížky je v režimu úprav *＋ Nová dlaždice*; v liště už toto tlačítko není,
`#tl-nove` s přístupovou klávesou N žije schované v `.jenproctecku` vedle `I` a `A`, navíc s `aria-hidden` a `tabindex=-1` — VoiceOver by ho jinak dotykem i šipkami našel jako tlačítko v liště. Během režimu úprav se automatické ukládání pozastaví (`naplanovatSync()` i dvouminutová pojistka) a po vypnutí se uloží jednou; uložení při skrytí karty a zavření stránky zůstává.
Stav `rezimUprav` je nastavení zobrazení tohoto prohlížeče a ukládá se do konfigurace
v `localStorage` vedle přístupu k repozitáři — jediná výjimka, žádná data prostředí.

**Dlaždice nemá nic jiného.** Nemá obsluhu `contextmenu` ani tlačítko nabídky —
Safari hlásilo dlouhý dotyk jako kontextovou nabídku a dlaždice se místo otevření hádala
o nabídku. Nabídka dlaždice je pod klávesou **P** a v otevřeném okně pod *Další akce*
(`listaDlazdice()` ji přidává i do oken složky, sezení a aplikace, která režim zobrazení
nemají).

Otevírání **nestojí na události `click`**: Safari ji na prvku s `draggable="true"` často
vůbec nepošle. Dlaždice se otevírá na `pointerup` po klepnutí bez tažení (posun do 8 bodů,
`dragstart` ho ruší), `click` je pojistka pro ostatní prohlížeče a příznak `obslouzeno`
hlídá, aby se okno neotevřelo dvakrát. `-webkit-touch-callout:none` a `user-select:none`
na `.dlazdice` berou Safari důvody kliknutí spolknout.

Pravé tlačítko zůstává na volné ploše (nová dlaždice) a na ploše v bočním panelu.

---

## 10. Klávesové zkratky

Zásada: **jen funkční klávesy**, žádné kombinace kolidující s prohlížečem, žádné
Alt+číslo ani Ctrl+písmeno. Vše ostatní jde přes paletu a nabídku.

Druhou výjimkou jsou **písmena na vybrané dlaždici** (`P` jako podrobnosti, `V` jako
velikost). Nahradila **Alt+Enter**, které bylo nespolehlivé: část prohlížečů ho na
dlaždici doručila jako holý `Enter`, takže se místo nabídky otevřela dlaždice. Obsluha
Enteru proto musí odmítnout stisk s modifikátorem a hned se vrátit — jinak by jedna
klávesa spustila dvě věci najednou. Dlaždice je odkaz, ne formulářové pole, takže tam písmena nikomu nepřekážejí
a jsou kratší než kombinace s modifikátorem. Obsluha je v `keydown` dlaždice a hlídá, že
není stisknutý Ctrl, Alt ani Cmd — jinak by `Ctrl+P` (tisk) otevíral nabídku. Mimo
dlaždici se nic takového neodchytává, psaní v paletě ani v polích to nesmí potkat.
Velikost se nastavuje **jen tam**: v nabídce dlaždice je na ni jen položka s aktuální
hodnotou, ne řada přepínačů, kterou bylo nutné procházet celou.

Další výjimkou jsou **přístupové klávesy** (`accesskey`) — ty neřeší prostředí, ale prohlížeč
(Ctrl+Alt+písmeno na macOS, Alt+písmeno ve Windows). Musí viset na prvku, který je
v dokumentu, zaostřitelný a **vykreslený**: `display:none` ani `visibility:hidden` je
vypnou, kdežto `.jenproctecku` (clip na 1 px) je nechá fungovat. Proto mají `I` a `A`
schované tlačítko `#ak-dlazdice` nad `#dlazdice-obal` (a `N` tlačítko `#tl-nove`); `A` visí na
viditelném tlačítku *Všechny dlaždice* (`#ak-vse`) v liště plochy před *Upravit plochu*,
které uživatel chce mít po ruce. V režimu jednoho okna je lišta plochy schovaná, proto
`tlacitkaDlazdicVOkne()` dává obě nabídky (▦ dlaždice na této ploše, 🗂 všechny dlaždice) do lišty
okna s třídou `.jen-celoobrazovkove` vedle ⇄ — uživatel je právě tam potřebuje. Obě schovaná mají `aria-hidden` a `tabindex=-1`: odečítač by je
jinak četl jako tlačítka v liště a tabulátor by na ně skákal; přístupová klávesa funguje dál. Pozor při testování: **stisk přístupové klávesy nejde simulovat** — Chromium ji
vyhodnocuje dřív, než se synteticky poslaná klávesa dostane ke stránce, takže ani na holé
stránce s `<button accesskey>` nic nespustí. Testuj proto podmínky (prvek vykreslený,
zaostřitelný, s popiskem) a chování obsluhy po kliknutí; samotnou klávesu ověří až člověk.
Každá akce na přístupové klávese musí být dostupná i jinak — v paletě a v hlavní nabídce.

| Klávesa | Akce |
|---|---|
| F1 | paleta příkazů (druhá zkratka Ctrl+Shift+P) |
| Shift+F1 | nápověda a zkratky |
| Ctrl+F10 | hlavní nabídka (samotné F10 zůstává volné pro aplikace v oknech) |
| F9 / Shift+F9 | skok do panelu a zpět / sbalit a rozbalit panel |
| F8 / Shift+F8 | další plocha / nabídka ploch (`nabidkaPloch()`) |
| Ctrl+F6 / Ctrl+Shift+F6 | další a předchozí otevřené okno (v maximalizovaném režimu přepíná celoobrazovkově) — totéž dělá tlačítko **⇄** mezi ovládacími prvky okna (za ▢, před ✕), které se ukazuje jen v režimu jednoho okna (`.jen-celoobrazovkove`) |
| F2 | přejmenovat vybranou dlaždici |
| F4 | přepnout okno dlaždice mezi zobrazením a úpravami |
| Shift+F6 | nabídka všech oken včetně skrytých — výběrem jde okno do popředí (`nabidkaOken()`, totéž jako tlačítko Okna v liště) |
| šipky, Home, End | pohyb mezi dlaždicemi |
| Enter, mezerník | otevřít dlaždici |
| přístupová klávesa N / I / A | vytvořit dlaždici (`#tl-nove`) / dlaždice na této ploše (`nabidkaDlazdicPlochy()`) / všechny dlaždice po plochách (`nabidkaVsechDlazdic()`) |
| P | nabídka dlaždice (`nabidkaDlazdice()`) — na vybrané dlaždici |
| V | velikost vybrané dlaždice (`nabidkaVelikosti()`) — šířka a výška jako dvě skupiny menu |
| Delete | do koše |
| Ctrl+←/→ | změna pořadí dlaždice |
| Ctrl+Alt+šipky | ukotvení okna k okraji |
| Escape | minimalizovat okno do panelu; v nabídce, dialogu a paletě zavřít |

Novou zkratku přidej na **tři** místa: obsluha v `document.addEventListener("keydown")`,
seznam v nástroji `napoveda`, popisky v `prikazy()` a `otevritNabidku()`.

---

## 11. Vzhled

Všechny barvy a tvary jsou CSS proměnné na `:root`, nastavované v `pouzitVzhled()`
z `S.vzhled`. Uživatel si v *Nastavení → Barvy* mění všech 15 barev jednotlivě nebo
volí z `MOTIVY`. Nikdy nepiš barvu natvrdo do CSS pravidla — použij proměnnou nebo
`color-mix()` nad ní.

Vizuální jazyk: velké zaoblení, kulatá tlačítka, měkké stíny, barevné emoji ikony
v kulatých polích, gradientní pozadí plochy. Držet.

---

## 12. Postup práce a kontrola

```bash
# kontrola syntaxe JS uvnitř HTML — povinná před každým dodáním
sed -n '/^<script>/,/^<\/script>/p' prostredi.html | sed '1d;$d' > /tmp/k.js
node --check /tmp/k.js
```

Dále ověř ručně:

- žádné `position:fixed|sticky`, žádné `console.`
- nové ovládací prvky mají přístupný název i v režimu „jen ikony"
- práce s okny volá `izolovatMaximalizovane()`
- každá změna dat volá `ulozit()`
- v Safari (iPad) se plocha nikde neskrývá a okna jdou otevřít

Preferuj cílené úpravy existujících funkcí před přepisem celých bloků — soubor má přes
2 300 řádků a je hustý.

---

## 13. Chyby, které už jednou byly

Nezaváděj je znovu:

- `sandbox` na iframu aplikací → rozbije jim `localStorage` a přihlášení.
  Sandbox jen když má objekt `obsah.izolovat`.
- Token v souboru ukládaném do GitHubu → commit odmítnut, soubor nevznikne.
- `display:none` na ploše pod 720 px → viditelný byl jen panel a nešlo nic otevřít.
- Skrývání panelu přes `width:0` → odečítač ho dál viděl.
- Porovnávání štítků jako přesných řetězců → duplicity „test" / „Test".
  Vždy přes `klicStitku()`.
- Ukládání celého stavu do `localStorage` → přeplněná kvóta.
- Zkratky kolidující s prohlížečem (Ctrl+K, Ctrl+B, Ctrl+F, Ctrl+S, Alt+číslo, F4).

---

## 14. Kam dál

Neuzavřené nápady z návrhu, které zatím nejsou hotové:

- meziaplikační protokol přes `postMessage` (předání kontextu a tokenu vlastním
  aplikacím EGdílny, „poslat na plochu jako poznámku")
- vlastní odkazy mezi objekty (`mros://open?id=…`) a zpětné odkazy mezi poznámkami
- uživatelské skripty a makra jako objekty, spouštěné z palety nebo časovačem
- chytré složky (uložené filtry nad štítky a typy)
- historie verzí prostředí čtená z commitů GitHubu
- více repozitářů jako samostatné „disky"
