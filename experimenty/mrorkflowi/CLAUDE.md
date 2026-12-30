# mrorkflowi — pokyny

Nekonečný outliner ve stylu Workflowy. Celá aplikace je jeden soubor `index.html`.

## Data

Soubor `.mrorkflowi` je JSON: `{format:"mrorkflowi", verze:1, nazev, emoji, koren:{id:"koren", deti:[…]}}`; `emoji` je řetězec příznakových emotikon z Nastavení (žádný předvolený seznam).
Uzel: `id, text, deti` a volitelně `styl` (text, h1–h3, odrazka, cislo, ukol, odkaz, data, citace, kod),
`druh` (druh odrážky či číslování), `hotovo`, `emoji`, `url` (styl odkaz), `pole` (název pole u stylu data,
hodnota je v `text`), `poznamka`, `komentare:[{id,text,cas}]`, `sbaleno`, `include` (id originálu = zrcadlo).

## Pravidla

- Strom jsou vnořené `ul/li`, žádný treeview. V řádku jen: přepínač rozbalení, obsah, tlačítko Akce (menu).
- Upravuje se vždy jeden řádek (`stav.aktivni`); ostatní jsou vykreslené. Klíč řádku je cesta id držáků,
  protože díky zrcadlům se tentýž uzel může ve stromu objevit víckrát.
- Strukturní operace pracují s `entry.drzak` v `entry.rodic.deti`, obsah s `entry.uzel` (u zrcadla originál).
- GitHub: token v `dkm-github-token` (sdílený s DKM), adresa `?id=` (base64 cesty, jako DKM) nebo `?cesta=`.
  Platí všech pět bodů z kořenového `CLAUDE.md` (blob, Git Data API nad mez, `ghNacteno`, historie, base64 po blocích).
- Štítky malými písmeny, v nabídkách řazené česky. Ladění jen do panelu na stránce.
- Před nasazením `node --check` nad obsahem `<script>`.
- Odkazy v textu: `[[ID]]` wiki odkaz, `{{ID}}` vložený text řádku; `{{ID}}` jako celý text řádku se při psaní převede
  na zrcadlo (`include`); `{{ID|}}` udělá zrcadlo jen řádku (`jenRadek: true`, `cil()` vrací zástupce
  `zastupceJenRadku` s prázdnými `deti`, zápis jde do originálu). Zobrazuje se vždy aktuální název cíle (`rozbalOdkazy`). `[[text]]` je starší zápis podle textu.
- Exporty (Markdown, Word) berou `polozkyExportu()` — jen to, co je vidět: ponoření, filtr, skrytí hotových.
  Word (.docx) se skládá ručně (OOXML + ZIP bez komprese, `zabalZip`), bez knihoven.
- Označení řádku `oznaceni`: vlozeno/smazano/zvyrazneno → `ins`/`del`/`mark`, v Markdownu CriticMarkup `{++ ++}`, `{-- --}`, `{== ==}`.
- Filtr má i styl/označení a volbu „Zobrazovat nadřazené řádky“; bez ní se kreslí plochý seznam nalezených (`postavSeznam(…, plochy)`).
- Nadpisy h1–h6; zobrazená úroveň je relativní k pohledu (`posunNadpisu`): nejvyšší nadpis pod kořenem pohledu je úroveň 1 (= `h1`; na výslovné přání uživatele název dokumentu ani ponořeného řádku není nadpis), nad `h6` `role=heading` s `aria-level`. Platí i pro export.
- Ukládání na GitHub: psaní volá `zmena(true)` a ukládá se až po skončení úprav řádku (`konecUprav`) nebo po akci. Prázdný řádek po opuštění zmizí (`uklidPrazdny`), nový prázdný řádek se neukládá. V editoru je tlačítko Uložit (pro mobily bez Escape).
- Zaškrtávátko je volba `ukol:true` nezávislá na stylu (starý styl `ukol` se převede v `normalizuj`); styl, zaškrtávátko a označení se kombinují libovolně.
- Word: vloženo/odstraněno = skutečné revize (`w:ins`/`w:del` vč. značky odstavce, odkazy uvnitř jako text), zvýrazněno = `w:highlight`; komentáře řádku = komentáře Wordu (`word/comments.xml`) ukotvené k textu řádku.
- Datum na začátku textu (ISO nebo český zápis s tečkami) se při zobrazení ukáže jako „pátek 6. února 2026“ (`datumNaZacatku`); uložený text ani exporty se nemění.
- Popisky tlačítek Rozbalit/Sbalit a Akce: „Akce, úroveň X, i ze n: <prvních 60 znaků názvu>“ (`aktualizujPopisky`, obnovuje se při každém překreslení obsahu řádku).
- Pokročilé hledání (`rozeberDotaz`/`shodaDotazu`): OR, -slovo, "fráze", #štítek, is:, has:, styl:, A > B podle předků ve stromu. Přesun kamkoli `dialogPresunu` (Alt+Ctrl+M), skok na řádek `dialogSkoku` (Ctrl+K), paleta příkazů `dialogPalety` (Alt+W, tlačítko Příkazy…) skládá příkazy z `polozkyMenu`.
- Poznámky a komentáře: Markdown po blocích (`vykresliBloky`: odstavce, vnořené seznamy, tabulky, ```kód```); CriticMarkup `{++ ++} {-- --} {~~a~>b~~} {== ==} {>> <<}` všude ve `vykresliInline`. Ve Wordu `inline` převádí CriticMarkup na revize, zvýraznění a komentáře Wordu, `poznamkaWord` dělá tabulky Wordu a seznamy.
- Soubory v řádcích: `u.soubor={cesta,nazev,velikost,zmeneno}`, soubor leží vedle hlavního souboru v repozitáři (`vlozitSoubor`, `novaVerzeSouboru`, `stahnoutSoubor`, `smazatSouborZRepa`), datum a velikost se po načtení dotahují do paměti (`obnovInfoSouboru`). OPML export/import (`exportOpml`, `opmlNaUzly`). CriticMarkup a označení se vykreslují jen jako ins/del/mark a `role="comment"`, bez pomocných textů.
- Datum na konci textu (za mezerou) se zobrazí jako „termín: 3.7.2026“ (`datumNaKonci`, obě pravidla `zobrazDatumy`).
- Štítky #slovo i @slovo (klíč "slovo" / "@slovo", `klicStitku`, `zobrazStitek`); jen na začátku nebo za mezerou či ( , ; a mimo adresy, odkazy a `kód` — e-maily ani kotvy v URL se nechytají.
- `{tag:deník}`: výsledky seřazené vzestupně podle data na začátku textu (`datumZacatkuUzlu`); výpisy štítků prochází celý podstrom včetně zrcadel.
- Čtení řádku: každý řádek je skupina s aria-label (stavy + text); řádek-nadpis ji má jen na Macu a iOS (`JE_APPLE`), na Windows ne (NVDA by při skoku po nadpisech četlo celý popisek).
- Ctrl+C / Ctrl+V ve stromu (události copy/paste, mimo úpravu): `textVetve` (struktura, odsazení tabulátorem, `radekStruktury`) a vložení za řádek přes `textNaUzly` (umí i holou adresu → odkaz a emotikonu na začátku).
- Filtr jako text: ovladače filtru zapisují tokeny do `#f-text` (`VYBERY_FILTRU`, `PREPINACE_FILTRU`), psaní je zpětně nastaví; přepínače pohledu se z dotazu vyjímají (`cistyDotaz`); staré uložené hledání se převede (`aplikujTextFiltru` se `stav.__prevest`). Shift+F = Uložená hledání.
- Hromadný výběr: `stav.hromadne`, `stav.vyber` (id držáků); Shift+X výběr, Shift+A a tlačítko `#tl-hromadne` menu `polozkyHromadnychAkci`; `dialogPresunu(null,{drzaky})`, `dialogVyberuStitku(null,{cile})`, `dialogSmazatVybrane`.
- Souhrn větve V / Shift+V (`souhrnVetve`, počítá i obsah zrcadel). Záložky: B + písmeno skok, B + Shift+písmeno uložit (s dotazem na přepsání), B B seznam; `dok.zalozky`, čekání 2 s v `zalozkaCeka` (capture listener). Našeptávač i v rychlém přidání.
- Vložený `{{ID}}` řádku ve stylu odkaz (či obrázek s adresou) je přímo odkaz na jeho adresu, ne na řádek.
- Výpis `{oblíbené}` / `{oblíbené*}` v poznámce (`RE_OBLIBENE_VYPIS`, `radkyOblibene`); všechny výpisy ({obsah}, {tag:}, {emoji:}, {oblíbené}) snesou i zdvojené závorky.
- Word: číslované seznamy jsou skutečné seznamy Wordu (numPr, vlastní abstractNum na každý seznam = `skupina` z `polozkyExportu`, formát podle druhu, 1.1. sdílí číslování s rodičem); odrážky jedna definice na symbol.
- Exporty (MD, Word, OPML) i kopírování berou text jako strom: `textZobrazeny(u)` (rozepsaná data) a pro názvy cílů `nazevZobrazeny(u)` (wiki, {{ID}}, výpisy); `textBezEmoji` zůstává surový pro hledání.
- Smazání řádku, na který (nebo na jeho podřízené) vedou zvenčí zpětné odkazy či zrcadla (`zpetneOdkazyPodstromu`), místo smazání otevře `dialogKomentaru(entry,{smazat:n})` s tlačítkem Smazat řádek (`smazat(e,{potvrzeno:true})`).
- Řádek jen s `[[ID]]` (`jenWikiOdkaz`) čtečka ohlásí "wiki odkaz" jako styl; Enter na řádku stylu odkaz nebo jen s wiki odkazem odkaz otevře (`odkazRadku`), upravit F2.
- Menu Akce: podmenu "Odstranit štítek" se štítky řádku (`odeberStitekRadku`, společné s dialogem komentářů).
- Nadpisy H6 kvůli navigaci: "Vlajky a oblíbené" v `#vlajky` a `#nadpis-obsahu` nad stromem (Ponořeno: …, Filtru odpovídá …, jinak Všechno); `#filtr-info` je skrytý, jen nese text pro hlášení.
- Emotikony v dialogu i ve filtru řazené podle používání (`dok.emojiPouziti`, `zapocitejEmoji` jen při přiřazení, odebrání neodečítá).
- V ponoření je vedle nadpisu tlačítko Akce ponořeného řádku (`#akce-pohledu`, zástupný záznam `entryPohledu()`, klíč `KLIC_POHLEDU`; akce vůči sourozencům vyřazuje `MENU_MIMO_POHLED`).
- Řádky s emotikonou 🚩 a pak oblíbené (bez duplicit) jsou vždy nahoře v `#vlajky` jako odkazy, klik ponoří (`aktualizujVlajky` v `render`).
- Filtr: "Má (nesplněné) úkoly" = úkol přímo pod řádkem (`ukolyPrimo`); "Jen nesplněné úkoly" (`filtrJenNesplnene`) = jen samotné nesplněné úkoly, vždy plošně (`zobrazitPredky()`).
- Zrcadlo jen řádku má vlastní podřízené (`drzak.deti`, i `sbaleno`); zástupce v `cil()` je směruje na držák, ostatní vlastnosti na originál.
- Menu Akce: "Vložit zrcadlo jen řádku…" a u zrcadla přepínač "Zrcadlit jen řádek bez podřízených" / "Zrcadlit i podřízené řádky" (`jenRadek`).
- `poOperaci` mimo editaci (stav.aktivni null) editaci nikdy neotevře, jen přesune fokus (kromě prázdného řádku). Delete mimo editaci = F8.
- Našeptávač: `{{xx` (i `{{xx|`) nabízí řádky stejně jako `[[xx`; vložení celého `{{ID}}` hned udělá zrcadlo.
- Exporty (Markdown, Word, OPML) v ponoření začínají ponořeným řádkem (`polozkyExportu(true)`).
- Zpětné odkazy `mapaZpetnych` (počítá `prestavIndex` z [[…]], {{…}} v textu, poznámce i komentářích a ze zrcadel); tlačítko „Komentáře N, zpětné odkazy M“ před Akce jen u řádků, které je mají; is:odkazovany. Šablony = řádky se štítkem #šablona, `dialogSablon`/`pouzitSablonu` kopírují podřízené řádky.
- Našeptávač v editoru (`aktualizujNaseptavac`, combobox + listbox, `aria-activedescendant`): #xx/@xx = štítky, [[xx = řádky (vkládá [[ID]]); ťuknutí na návrh nebere fokus z pole. Nahradil okno, které se otevíralo po [[.
- V ponoření nabízí podnabídka stylů nadpisy v zobrazené úrovni s poznámkou „(uloží se jako Nadpis N)“; převod `nadpisZobrazenyNaUlozeny`/`nadpisUlozenyNaZobrazeny`. Bez nadpisu ve výřezu se navazuje na nejbližší nadpis nad ním.
- Akce z menu/palety u řádku, který se neupravoval, vrací fokus na tlačítko Akce (`navratBezEditace` v `aktivuj`); editace se otevře jen u nového prázdného řádku nebo přes Upravit (`{vynutit:true}`). Tlačítko vazeb má třídu `akce vazby` — na skutečné Akce míř `.akce:not(.vazby)`.
- Soubor je i styl („Soubor“ ve stylech): výběr stylu nahraje soubor k tomuto řádku, text řádku je popis („Popis: název.pdf, velikost, změněno …“); přepnutí na jiný styl odpojí soubor (zůstane v repozitáři).
- Styly „Zvýrazněné (strong)“ a „Důležité (emphasis)“ jako v outlineru: v HTML <strong>/<em>, v Markdownu **…**/*…*, ve Wordu tučně/kurzíva; bez pomocných textů pro odečítač.
- Šipky na tlačítkách řádku (#strom keydown): ↑/↓ řádky, → rozbalit/první podřízený, ← sbalit/nadřazený, Home/End; fokus vždy na Akce cílového řádku.
- Jednopísmenné zkratky na tlačítku řádku: E upravit, M komentáře/odkazy/štítky, N poznámka, I a F4 emotikona, R přesun (F4 i při úpravě); po akci návrat na Akce.
- Hlavní místo fokusu je text řádku (`.obsah`, tabindex=0 mimo editaci): šipky, Enter (upravit), Shift+Enter, Ctrl+Enter, Ctrl+M/Shift+F10, E/M/N/I/F4/R fungují na textu i na tlačítkách; po akcích, Escape a Uložit se fokus vrací na text řádku.
- Markdownové předpony na začátku řádku (# až ######, - * •, 1. / 1), >, [] [x]) se převedou na styl/zaškrtávátko až při ukončení úprav řádku (`prevedPredponu`: Escape, Uložit, přechod jinam, Enter, akce), kromě stylů kód, odkaz, data, soubor.
- Klávesy na textu řádku WASD (W/S posun, A předsadit, D odsadit), čárka sbalit, tečka rozbalit, X zaškrtávátko/hotovo; fokus zůstává na textu řádku.
- Text řádku se edituje v textarea: Enter = nový řádek outlineru, Shift+Enter = zalomení; po ukončení úprav `prevedPredponu` rozloží víceřádkový text do řádků (`textNaUzly`: odsazení = vnoření, předpony = styly, - = odrážka). Poznámka je na N/menu. Text řádku nese pro odečítač sr-only „sbaleno/rozbaleno, N podřízených“.
- H ponoří do řádku, Shift+H vynoří o úroveň (`vynorit`, z první úrovně na celý dokument; celý dokument hned = tlačítko Zobrazit vše, accesskey A).
- Ponoření: je-li ponořený řádek nadpis, je jeho název H1 a nadpisy pod ním od H2 (Nadpis 1 se pak v podnabídce nenabízí); jinak je název odstavec a nadpisy začínají od H1 (`spocitejPosunNadpisu`).
- Exporty (Markdown, Word) jsou dokument, ne osnova: obyčejné řádky = odstavce bez odsazení, nadpisy = nadpisy, odrážky a číslované body = seznamy (vnořené jen seznam pod seznamem, `seznam` v `polozkyExportu`), úkol mimo seznam = task, citace = Citace/blockquote, komentáře v MD jako {>> <<}. Název dokumentu se do exportu nepíše.
- Našeptávač funguje i v poli nového komentáře a v poznámce (`pripojNaseptavac`).
- Ponoření, vynoření, drobečky, skok na řádek a přechod na originál nikdy neotevírají editaci — fokus jde na text řádku (`zamerPrvni`, `zamerRadek`).
- PWA: `manifest.webmanifest`, ikony (`ikona-192.png`, `ikona-512.png`, `ikona-maskable-512.png`, `apple-touch-icon.png`) a `sw.js` bez mezipaměti (jen pro instalaci; aplikace se vždy načítá ze sítě).
- Text řádku, který je jen odkazem (`[název](url)` nebo holá adresa), se při ukončení úprav změní na styl Odkaz (`prevedPredponu`).
- Hlášení (`hlas`) jdou při otevřeném dialogu do oblasti `.dlg-hlaseni` uvnitř dialogu (modální dialog dělá #hlaseni inertním). Ve víceřádkových polích bez role combobox se aktivní návrh našeptávače ohlašuje.
- Dialog přesunu nabízí jen právě zobrazené řádky (`polozkyExportu`: ponoření, filtr, skrytí hotových) a jako kořen ponořený řádek místo nejvyšší úrovně dokumentu.
- Shift+E na textu řádku = nový podřízený řádek (`novyPodrizeny`, otevře se k psaní).
- Dialog přesunu: cíle v pořadí dokumentu, řádky-nadpisy jako skutečné nadpisy (zobrazená úroveň + 2), ostatní jako odkazy v seznamech pod nimi; výběr cíle zavře dialog bez návratu (`vyber`) a neotevírá editaci.
- Akce "Seřadit podřízené podle abecedy" (`seraditPodrizene`): jen přímé podřízené, česky, bez ohledu na velikost písmen, emotikona se nepočítá, stabilní.
- Text řádku nese pro odečítač za hlavním textem sr-only stavy: nezaškrtnuto (zaškrtnutý úkol nese popisek zaškrtávátka "Zaškrtnutý úkol"), zvýrazněné (strong), důležité (em), má poznámku (vizuálně 📝). Zaškrtávátko má popisek jen "Úkol".
- Nový řádek dědí styl (`zdedStyl`, `STYLY_DEDENE`: odrážka, číslování vč. druhu, data, odkaz, citace, kód, strong, em) a zaškrtávátko: Enter/Nový řádek od řádku nad, na začátku podřízených od prvního z nich, nový podřízený od posledního podřízeného. Nadpisy, text a soubor se nedědí.
- Klávesy na textu řádku: Shift+E nový řádek pod (stejná úroveň), Shift+N nový podřízený, Shift+D duplikovat, O (i M) dialog komentářů/odkazů/štítků, L výběr štítku (`dialogVyberuStitku`, vloží `#štítek ` na začátek textu, jde napsat i nový).
- Dialog komentářů začíná textem řádku a poznámkou (`sOdebiranim`): za každým štítkem tlačítko ✕ (`odeberStitekZTextu`), za každým wiki odkazem ✕, které odkaz zruší a nechá zobrazený název (`zrusWikiOdkaz`). V sekci Štítky je za každým štítkem ✕ pro odebrání z textu i poznámky.
- `rezimBezEditace`: dialog otevřený mimo editaci (nastaví `otevriDialog`) zakáže `aktivuj` otevírat editaci (kromě `vynutit` a prázdného řádku) až do další klávesy/kliknutí mimo dialog — platí pro všechny dialogy (šablony, přesun, emotikona, štítky…).
- Prázdný upravovaný řádek se nesmaže, když fokus jde na jeho vlastní tlačítko Akce (`kontrolaOpusteni`); uklidí se, až fokus odejde z řádku (globální `focusin`).
- Editace řádku stylu data dává fokus do hodnoty; do názvu pole jen když je prázdný (nový řádek).
- Emotikona zadaná v dialogu emotikon do pole "Jiná emotikona" se přidá i do seznamu `dok.emoji` (Enter v poli = Použít).
- Exporty (MD, Word, OPML): wiki odkazy [[ID]] se píšou jako prostý text "emotikona + celý text cílového řádku" (`rozbalOdkazy(t,0)` bez hranatých závorek), stejně v poznámkách a komentářích. Zrcadla se exportují obsahem originálu i s podřízenými; zacyklené a rozbité se vynechají.
- Tlačítko Uložit v editoru řádku má accesskey "u".
- Akce u řádku s úkoly přímo pod sebou: "Přesunout hotové úkoly dolů pod nehotové" (`hotoveDolu`, jen když je co přesouvat) a "Odškrtnout všechny úkoly pod řádkem" (`odskrtnoutVse`); jen jedna úroveň.
- Shift+J sbalí vše, Shift+K rozbalí vše v pohledu (fokus na řádek či nejbližšího viditelného předka). U řádku s poznámkou tlačítko `.pozn-tl` (aria-expanded) skrývá/zobrazuje poznámku pod řádkem; stav `poznamkaSkryta` na držáku (`prepniPoznamku`).
- Styl (kromě textu; nadpis v zobrazené úrovni) a označení (vloženo/odstraněno/zvýrazněno) čte odečítač před obsahem řádku (sr-only "odrážka: …") — stejně jako všechny ostatní stavy (nezaškrtnuto, hotovo, má poznámku, zrcadlo, sbaleno/rozbaleno a počet podřízených).
- Horní lišta: "Načíst znovu" (accesskey r, Shift+R na řádku, `nactiZnovu`, neuložené změny jen po potvrzení, fokus zpět na řádek) a "Uložit nyní" (accesskey s, Shift+S na řádku, Ctrl/Cmd+S všude). Ctrl/Cmd+K při úpravě přepne řádek na styl Odkaz (`naOdkaz`, rozdělí Markdown odkaz či holou adresu).
- Řádek-nadpis: v elementu h1–h6 je jen obsah (emotikona a text); stavy pro odečítač a zaškrtávátko stojí před nadpisem, počty za ním — při skákání po nadpisech se čte jen název.
- Filtr má i volbu "Zobrazovat podřízené řádky" (`stav.filtrPodrizene`, #f-podrizene): v `spocitejShody` se pod nalezeným řádkem bere celý jeho podstrom; platí i pro exporty a přesun.
- J předchozí řádek, K další řádek (na textu řádku i tlačítkách, jako šipky).
- `.obsah` mimo editaci: role=group, aria-roledescription="řádek" a aria-label s celým řádkem (úkol/zaškrtnutý úkol, stavy, text bez aria-hidden) — iOS VoiceOver jinak po přesunu fokusu přečte jen první kousek.
- Zdánlivý konflikt: `ghOdeslane` drží poslední 3 odeslané obsahy; při chybě odpovědi nebo konfliktu `ghJeToNaseUlozeni` načte soubor a je-li v něm náš dřívější obsah, převezme sha a pokračuje (max. 3 pokusy) místo hlášení konfliktu. Skutečná cizí změna dál zastaví ukládání.
- Termíny (datum na konci textu, `terminUzlu`/`dnyDoTerminu`/`splnujeTermin`): filtr Termín (#f-termin: po termínu a dnes, po termínu, dnes, zítra, 7 dní — vždy jen nehotové; má termín, bez termínu), v hledání `termin:`/`due:` (po, dnes, zitra, tyden, ma, bez; overdue, today), stavy pro odečítač "po termínu", "termín dnes", "termín zítra", akce "Seřadit podřízené podle termínu".
- Kanban: styl `kanban` = nástěnka, podřízené = sloupce (vizuálně vedle sebe, `.kanban-tabule`, strom zůstává seznamy), jejich podřízené = karty. Karta má tlačítko ⇄ (`dialogSloupce`, sloupce jako odkazy s aria-current), v menu "Přesunout do sloupce…" a Alt+Ctrl+šipka vlevo/vpravo (`posunOSloupec`); přesun dává kartu na konec cílového sloupce.
- Kanban: za názvem nástěnky "(🗂 N)" karet celkem, za názvem sloupce "(🗂 N)" jeho karet (jako počty úkolů); podřízené karet se nepočítají.
- Styl `obrazek`: text = popis, url = adresa obrázku (jen odkazem, ne z repozitáře). V aplikaci img alt="" + viditelný popis. MD `![popis](url)`. Word: `exportWord` je async, `obrazekProWord` zkusí fetch, pak img+canvas (CORS), nejiné formáty převede na PNG; když web nedovolí, vloží propojený obrázek (r:link, TargetMode External). Pod obrázkem odstavec stylu Titulek s popisem, popis i jako descr.
- Oblíbené řádky: `dok.oblibene` (pole id), klávesa F / menu přidá či odebere, výběr v horní liště (#sel-oblibene) ponoří do řádku (`ponoritNaId`).
- Uložená hledání: `dok.hledani` = [{nazev, filtr (KLICE_FILTRU), hoist}], tlačítko "Uložit hledání…", výběr #f-ulozena je použije (`pouzitHledani`), "Smazat uložené hledání".
- Horní lišta i filtr jsou v `<details id="ovladani">` (sbalení si pamatuje localStorage `mrorkflowi-ovladani`).
- Datum úpravy řádku `u.zmeneno` (ISO): `oznacZmeny` v `zmena()` porovná podpis obsahu (`podpisUzlu`, bez sbalení a přesunu) a změněným/novým řádkům nastaví čas. Filtr Změněno (#f-zmeneno: dnes, včera, 3 dny, týden, měsíc), hledání `zmeneno:` (dnes, vcera, tyden, mesic, číslo dní, nikdy), dialog Poslední změny (tlačítko, Shift+U; posledních 100 po dnech), v dialogu O "Naposledy upraveno".
- Wiki odkazy v zobrazení mají za názvem cíle i jeho závorky (`zavorkyUzlu`: karty kanbanu, komentáře, úkoly) — stejně jako za názvem řádku; exporty je nepřidávají.
- `{obsah}` (nebo `{toc}`) na samostatném řádku poznámky vykreslí obsah z nadpisů v podřízených řádcích (`obsahHtml`/`nadpisyPod`, ne-nadpisy jsou průchozí), odkazy `a.obsah-odkaz` do nadpisu rovnou ponoří (`ponoritNaId`). V exportech (`poznamkaProExport`) se nahradí vnořeným seznamem názvů. Skrytím poznámky se skryje i obsah.
- `{tag:nazev}` na samostatném řádku poznámky vypíše odkazy na všechny řádky v podstromu se štítkem #nazev i @nazev v textu, poznámce nebo komentářích (`radkySeStitkem`, `tagVypisHtml`); odkaz ponoří; v exportu seznam názvů.
- Hvězdička (i svislítko) na konci značky (`{obsah*}`, `{tag:nazev*}`) = obsah / výpis štítku z celého dokumentu místo podřízených.
- Výběr řádku (přesun, zrcadlo, wiki odkaz, skok Ctrl+J) staví jeden společný `sestavSeznamCilu`: pořadí dokumentu, nadpisy jako skutečné h1–h6 ve zobrazené úrovni (Nadpis 1 = H1), ostatní odkazy v seznamech, závorky s počty, bez limitu. Přesun, zrcadlo a wiki nabízejí jen zobrazené řádky (ponoření, filtr), skok celý dokument. Nový výběr řádku vždy přes tuto funkci.
- Vložit wiki odkaz / zrcadlo / soubor = vždy nový řádek pod aktuálním na stejné úrovni (popsáno i v názvu položek menu), fokus na nový řádek bez editace.
- `{emoji:⭐}` (s `*` nebo `|` na konci celý dokument) vypíše řádky s touto příznakovou emotikonou (`radkySEmoji`, `vypisOdkazuHtml`).
- Nápověda (`dialogNapovedy`) má sekce Dynamické výpisy v poznámce a Další funkce — každou novou funkci do ní doplnit.
- Řádek-nadpis nemá role=group ani aria-label (NVDA by při skoku na nadpis četl celý popisek); v nadpisu je jen název.
- Kopírování textu řádku (C, menu) přes `textProKopii`: odkaz `[název](url)`, obrázek `![popis](url)`, data jen hodnota (s rozbalenými odkazy), u nich bez emotikony; jinak prostý text.
- Rychlé přidání: `dok.rychlePridani` (id cíle, menu Akce "Nastavit jako cíl rychlého přidání"), Q nebo tlačítko Rychlé přidání otevře okno s textarea (`textNaUzly`), řádky se tiše přidají na konec cíle; pohled, filtr i fokus se nemění.
- Tlačítko Rychlé přidání je mimo sbalitelnou sekci, vždy viditelné.
- Zpětné odkazy rozlišují druh: "Odkaz v:" ([[ID]]), "Vložený text v:" ({{ID}} v textu), "Zrcadlo v:" (celý řádek zrcadlem).
- `markdownRadku`/`rozbalOdkazyMd`: markdownová podoba řádku (odkaz, obrázek, data, zrcadlo = originál); {{ID}} se v kopírování (C) a v exportech MD/Word/OPML rozbalí do této podoby, takže vložený odkaz zůstane odkazem. Zobrazení dál přes rozbalOdkazy/vykresliInline. Klávesa / skočí do hledání.
- F-klávesy: F1 paleta (všude), F2 upravit, F3 poznámka (i v editoru — ukončí úpravu), F7 / Shift+F7 nový řádek pod / podřízený, F8 smazat, F9 / Shift+F9 podnabídka stylu / označení (`otevriPodnabidku`).
- Tlačítko Zobrazit vše (accesskey a, vždy viditelné vedle Rychlé přidání) zruší ponoření i filtry; Shift+L / Shift+I na řádku skočí na výběr štítku / emotikony ve filtru.
- Menu Akce se řadí podle používání: `dok.menuPouziti` {klíč: počet} (klíč `klicPolozkyMenu`: bez počtů v závorkách, Styl/Označení bez hodnoty, přepínací dvojice přes SYNONYMA_MENU). Počítá jen výběr v menu Akce (`menuPodlePouziti` obalí f), ne zkratky, F9 ani paleta; podnabídka se připíše rodiči. Menu je bez oddílů, stabilně seřazené. Uloží se s další změnou (zmena(true)).
