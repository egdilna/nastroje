# Doma — pokyny k nástroji

Jednosouborová aplikace (`index.html`) na domácí úkoly, poznámky a zaškrtávací seznamy.
Je to jen frontend nad souborem `michalradacz/mojedata/doma.dkmdata` (cesta je pevně v kódu).
Soubor je platný `.dkmdata`, takže model i data jde spravovat v DKM.

## Datový model (identifikátory jsou pevně v kódu, konstanty `TY` a `AT`)

- `ty_doma_ukol` — Doma úkol: Kdo (vazba multi na uživatele), Termín (date), Čas (text HH:MM), Hotovo, Důležitý, URL, Poznámky (textarea), V seznamu, Zadal
  - opakování: `a_doma_ukol_opak` (číselník Po dnech / Po týdnech / Po měsících), `a_doma_ukol_interval` (N), `a_doma_ukol_den` (den v měsíci); po splnění vznikne kopie s dalším termínem počítaným ode dne splnění (`zalozOpakovani`, `dalsiTermin`)
- `ty_doma_oznameni` — Doma oznámení pro zadavatele: Pro, Kdo změnil, Akce (Splněno / Znovu otevřeno / Přeplánováno / Upraveno / Smazáno / Vzkaz), Položka (`a_doma_ozn_ukol`, vazba na jakoukoli entitu; úkol, poznámka a seznam vedou na detail, seznam zařazení na kartu); název = text oznámení. Vzniká (`oznam`), když s úkolem pracuje někdo jiný než Zadal; novější oznámení stejného druhu k témuž úkolu nahradí starší. Přečtení = archivace entity (`archived: true`), v DKM zůstává v Archivu; nahrazování starších oznámení se týká jen nearchivovaných. Zobrazuje se nahoře ve sbaleném `<details>` (`renderOznameni`).
- `ty_doma_skupina` — Doma skupina: Klíčová slova (text, odděleno čárkou), Pořadí, Kdo (prázdné = pro všechny). Položka patří do skupiny, když normalizovaný název (bez diakritiky, malá písmena) obsahuje klíčové slovo na začátku slova (`skupinyPolozky`). Přepínač Seskupit (podle dne / podle skupin, localStorage `doma-seskupeni`), odkazy `#g/<id>` přepnou na skupiny a skočí na nadpis skupiny.
- `ty_doma_poznamka` — Doma poznámka: Obsah (textarea), Kdo, Uzavřená, V seznamu, Zadal
- `ty_doma_seznam` — Doma seznam: Checklist, Kdo, V seznamu, Zadal
- `ty_doma_zarazeni` — Doma seznam zařazení (karty nahoře): Druh (číselník `Úkoly` / `Poznámky a seznamy`), Defaultně přiřazeno (`a_doma_zar_kdo`, vazba multi na uživatele), Pořadí (`a_doma_zar_poradi`, číslo – řadí taby; bez pořadí na konec, pak podle názvu)
- `ty_doma_uzivatel` — Doma uživatel: Barva (číselník 9 barev, mapa `BARVY`)

Uživatelé a seznamy zařazení se zakládají v DKM; aplikace nastavení nemá.

## Rozhraní

V seznamu je u úkolu zaškrtávátko Hotovo, název jako odkaz na detail (`#e/<id>`) a tlačítko
Přeplánovat, které rozbalí textové pole (rozpoznání termínu jako v názvu, Esc zavře). Poznámky
a zaškrtávací seznamy jsou v seznamu jen náhled: nadpis-odkaz na detail, typ (u seznamu „hotovo X z Y“),
prvních 255 znaků poznámky jako prostý text, resp. první tři nezaškrtnuté položky. Ovládání je v detailu. Detail ukazuje všechny údaje
(URL, poznámky, kdo, zadal…) a teprve odtud se otevírá úprava a mazání.

Přiřazení nové položky (`vychoziKdo`): jméno uživatele na začátku názvu, jinak Defaultně přiřazeno
u seznamu zařazení, jinak ten, kdo ji zadává.

V zobrazení po dnech je čas (u Po termínu datum a čas) před názvem úkolu, za názvem odkazy na skupiny; dny se člení podnadpisy Celý den / Ráno (do 9:00) / Dopoledne (do 12:00) / Odpoledne (do 17:00) / Večer.

Úkol má i Checklist (`a_doma_ukol_checklist`, podúkoly) – v detailu se odškrtává stejně jako zaškrtávací seznam (`seznamTelo`, `chkAttr`), v přehledu je „podúkoly X z Y“, v editoru textové pole po řádcích.

Fulltextové hledání: formulář `#f-hledat` v hlavičce, výsledky na `#q/<text>` (`hledaniHtml`) – všechny úkoly, poznámky a seznamy bez ohledu na filtr, v názvu, poznámkách, obsahu, URL i položkách checklistu, bez diakritiky, všechna slova musí sedět.

## Synchronizace

Převzato z DKM (`dkm/dkm-sync-cs.md`): trojcestné slučování (`slucProjekty`, `slucEntitu`…),
optimistický zápis se `sha`, ze které jsme vyšli (při 409/422 sloučit a nejvýš 3 pokusy),
záložní čtení blobu nad 1 MB, zápis nad 1 MB přes Git Data API bez `force`, hlídání posledního
commitu (20 s / 120 s), automatické ukládání po 2,5 s ticha, editor se slučuje trojcestně nad
jednou entitou. Pojistka: dokud se soubor nenačte (`state.nacteno`), nic se neukládá.

Token se čte z localStorage pod klíčem `dkm-github-token` — stejným jako DKM; funguje to proto,
že aplikace běží na stejném originu (nastroje.egdilna.cz).

## Zásady

Česky, přístupnost na prvním místě: H1 = název seznamu, karty seznamů jsou ARIA taby (`role=tablist/tab/tabpanel`, šipky, Home, End; prvky zůstávají `<a href>`), „Kdo jsem“, stavový řádek (#stav), Uložit / Načíst a sloučit, historie a ladění jsou dole ve sbaleném `<details id="d-dole">`; nahoře se (#varovani) ukáže jen chyba načtení nebo pozastavené ukládání,
`aria-live` jen pro krátká potvrzení (`hlaska()`), ladicí výpis na stránce (`dbg()`), žádné
`position: sticky/fixed`, po překreslení se drží ohnisko (`data-fk`). Před nasazením `node --check`.

## Instalace jako aplikace (PWA)

`manifest.webmanifest`, ikony (`ikona-*.png`, `apple-touch-icon.png`) a `sw.js` umožňují instalaci
(Android Chrome: Další možnosti → Instalovat aplikaci). `sw.js` dělá „nejdřív síť“ jen pro soubory
aplikace na vlastním originu, GitHub API neobsluhuje. Při změně seznamu souborů zvyš `MEZIPAMET`.

## Mazání

Tlačítko Smazat položku nemaže, ale archivuje (`archived: true`); v DKM zůstane v Archivu. Aplikace archivované entity nikde nezobrazuje (seznamy, detail, hledání, oznámení).

## Wiki odkazy

`[[Název]]` v Markdownu (poznámky, obsah) se vykreslí jako odkaz do DKM na entitu téhož názvu (`odkazDkm()+'#entity/<id>'`, nová karta); shoda názvu bez ohledu na velikost písmen, archivované se nepočítají. Bez shody zůstane prostý text.

## Související

Úkol, poznámka i seznam mají atribut Související (`a_doma_*_souvisi`, vazba multi na cokoli). V aplikaci se needituje; v detailu je seznam odkazů, které otevřou DKM na dané entitě (`souvisejiciHtml`).
