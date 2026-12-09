# FakeForms – pokyny k nástroji

Mock zjednodušených formulářů DIA (EasyForms). Jeden soubor `index.html`, bez sestavení, česky.

## Účel

- **Režim úřadu (OVM)** napodobuje Katalog zjednodušených formulářů v AIS Správa katalogů:
  - seznam formulářů a průvodce ve 4 krocích (identifikace, struktura, přílohy, rekapitulace);
  - stavy rozpracovaný → ke schválení → schválený / odmítnutý / zrušený, schvalování za DIA;
  - nové verze s účinností, kopie, sdílené číselníky.
- **Režim občana** napodobuje Portál občana: profil místo NIA a ZR, zastupování místo ReZa, vyplnění, kontrolu a odeslání.
- **Adresát:** automatické směrování podle místní příslušnosti se neuplatňuje. Úřad má seznam datových schránek (`úřad.datovéSchránky`, položky `{id, název, ds}`); formulář si v kroku 1 vybere jednu (`datováSchránkaId`, výchozí první, pomocná funkce `dsFormuláře(f)`). Starý soubor s jedinou `úřad.datováSchránka` se při načtení převede.

## Data

- **Jeden JSON = jeden úřad** (`formát: "fakeforms-urad"`). Obsahuje nastavení úřadu, formuláře (každá verze je samostatný záznam se stejným `id`, jiným `uid` a `verze`), číselníky, profil klienta a doručené zprávy (`datovka`; v `obsah` je celý obsah ZIPu, binární soubory – přílohy a PDF – v base64 přes `bytyDoBase64`, takže zprávu jde kdykoli znovu stáhnout celou).
- **Ukládání:** průběžná kopie se ukládá do `localStorage` (`fakeforms-stav-v1`). Soubor úřadu se ukládá prostým stažením (File System Access API se nepoužívá). Velké přílohy mohou přeplnit `localStorage`; chyba se pak ukáže v Hlášení aplikace a data zůstanou jen ve staženém JSON. GitHub API se nepoužívá.
- **Kódy polí:** `parametr_1_N` z počítadla `dalšíKód`. Při přesunech se nemění, protože na ně odkazují výrazy.

## Výstup odeslání (ZIP)

- **Dvě cesty odeslání** (volba „Způsob odeslání“ ve formuláři, `cestaOdeslání(v)`):
  - z datové schránky uživatele (podle role: osoba, podnikatel, zastoupený subjekt) – `způsob_provedení_úkonu` 1 Datová schránka;
  - přes Portál veřejné správy – odesílá technická schránka Automat PVS `uur3q2i`, přikládá se průvodní dopis DIA (`pruvodni-dopis.pdf`, bez PDF knihovny `.txt`) a `způsob_provedení_úkonu` je 4. Použije se i tehdy, když uživatel platnou schránku nemá. Údaje DIA (IČO 17651921, DS yukd8p7) jsou z patičky vzorového průvodního dopisu.
- `obalka-datove-zpravy.xml` – smyšlená obálka, není ISDS; obsahuje způsob odeslání a schránku odesílatele.
- `podani-<id>.pdf` – volitelné. pdf-lib a font DejaVu z jsDelivr; tři XML jsou vložená jako přidružené soubory (AFRelationship Data). Nejde o validované PDF/A-3.
- `data-dokumentu-formuláře-pro-elektronické-podání.xml` – kořen `detail_podání` bez jmenného prostoru. Musí odpovídat neoficiálnímu XSD EasyForms od EGdílny (`easyforms-detail-podani.xsd`, odvozené z dokumentace DIA a vzorového podání; DIA vlastní XSD nezveřejňuje). Pořadí: hlavička, `příjemce` (`obchodní_firma`, `ičo`, `datová_schránka`, `sídlo/adresní_místo`), `žadatel` (právě jedna z variant `fyzická_osoba` / `fyzická_podnikající_osoba` / `právnická_osoba`, `kontakt` a `adresa` jsou **uvnitř** varianty), `zástupce_žadatele`, pole formuláře **přímo pod kořenem**, `přílohy` (vždy, i prázdné).
  - Názvy elementů vznikají z popisků (`názevElementu`); na první úrovni se vyhýbají pevným blokům (`VYHRAZENÉ_ELEMENTY`, kolize dostane příponu `_2`). Oddíly jsou vnořené elementy – to je odhad, vzorové podání oddíly nemá.
  - Prázdné hodnoty se nezapisují. `kontrolaVyplnění` hlídá formáty z XSD (PSČ, čísla domovní a orientační, e-mail, telefon, ID schránky), aby výstup vždy prošel validací. Při změně generátoru ověř výstup proti tomuto XSD (lxml, XSD 1.0).
- `metadata-dokumentu-formuláře-pro-elektronické-podání.xml` – OFN Dokumenty z formulářů ZoPDS 2024-10-04.
- `metadata-dokumentu-veřejnoprávního-původce.xml` – OFN 2024-12-10.
- `přílohy/…` – nahrané soubory.
- Osvědčení o digitálním úkonu (OFN 2024-10-17) se nabízí občanovi zvlášť.

Obě metadatová XML a osvědčení byly ověřeny proti XSD z repozitáře `datagov-cz/otevrene-formalni-normy` (XSD 1.1, knihovna `xmlschema`). Při změně generování XML ověření zopakuj.

## Výrazy

- **Výpočty a podmíněné zobrazení příloh** jsou XPath 1.0 přes `document.evaluate`. Proměnné `$parametr_…` se před vyhodnocením nahradí literály:
  - číslo jako číslo;
  - logická hodnota jako `true()` / `false()`;
  - text, datum a kód číselníku jako řetězec;
  - vícenásobný výběr jako kódy spojené středníkem, testuje se přes `contains()`.

## Vzhled (Design systém gov.cz)

- Vzhled vychází z Design systému gov.cz 4.7.3. Tokeny (`@gov-design-system-ce/styles`, `lib/tokens.css`) jsou vložené v `<style id="gov-tokeny">`, písmo Roboto se načítá z jsDelivr (`@gov-design-system-ce/fonts`). Webové komponenty `gov-*` se nepoužívají – jen nativní prvky stylované tokeny, aby zůstala obsluha událostí a přístupnost. Při aktualizaci verze vyměň obsah `gov-tokeny` a verzi v odkazu na font.
- Barvy, rozestupy, zaoblení a velikosti písma piš jen přes tokeny (`--text-*`, `--background-*`, `--border-*`, `--spacing-*`, `--corner-radius-*`, `--font-size-*`). Tmavý režim řeší tokeny samy přes `prefers-color-scheme`.
- Logo gov.cz ani státní znak se nepoužívají – nejde o službu státu. Trvalý banner „mock“ nepřidávej, na to je úvodní dialog O aplikaci.
- **Formuláře:** povinné pole má hvězdičku `značkaPovinné()` (aria-hidden, povinnost nese `required`/`aria-required`, jinak skrytý text). V Portálu občana a v profilu se nepovinná pole označují „(nepovinné)“ (`značitNepovinné`). Nápověda je pod polem. Vysvětlivku hvězdičky doplní `doplnitVysvětlivku()` nad první pole.
- **Chyby u polí:** každá položka souhrnu chyb (`.ramecek.chybovy a[data-fokus]`) se po vykreslení ukáže i pod polem (`vyznačitChybyPolí`, `aria-invalid`, hláška v `aria-describedby`). Ve vyplňování se pole kontroluje průběžně po opuštění (`kontrolaPole`, `průběžněZkontrolovat`).
- **Průvodce OVM:** na krok se nejde, dokud předchozí kroky mají chyby z `kontrolaFormuláře`; adresa se přepíše na první nedokončený krok a ukáže se souhrn chyb.

## Konvence

- **Přístupnost:** seznamy jsou odkazy (`aria-current`). Struktura je ve vnořených `ol`, ne treeview. Žádný drag & drop, jen tlačítka pro posun. Žádné `position: sticky/fixed`. Chyby aplikace se vypisují do sekce Hlášení aplikace, ne do konzole.
- **Překreslování:** během `innerHTML` je nastaven příznak `překreslování`. Opožděný `change` z odstraněného pole se ignoruje, jinak přepíše čerstvě načtená data.
