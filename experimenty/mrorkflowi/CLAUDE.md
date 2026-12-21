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
