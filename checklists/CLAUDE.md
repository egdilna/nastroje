# Checklisty — pokyny pro vývoj

Jednosouborová aplikace `index.html` (bez závislostí kromě písma Roboto) pro tvorbu a vyhodnocení
kontrolních checklistů ve formátu Axygen Checklist v1
(schéma: https://raw.githubusercontent.com/ruslan-rv-ua/axygen-checklist/main/docs/checklist-v1.schema.json).

## Datový formát
- Kořen: `checklist_name`, `sections[]`, volitelně `format_version: 1`.
- Sekce: `section_name`, `items[]`. Položka: `id` (celé číslo, jedinečné v souboru), `text`, volitelně `status`, `note`, `comment`.
- `status` je identifikátor (`pending`, `passed`, `failed`, `blocked`, `skipped`), v souboru vždy anglicky; v UI česky (`STAVY_CZ`).
- Neznámé vlastnosti se nesmí ztratit — pracuje se přímo s načteným objektem.
- Reset (sekce nebo celek) = `status: "pending"` a smazání `comment`.

## Rozhraní
- Karty Výsledky (první) a Tvorba; adresy `#polozka-ID`, `#tvorba-sekce-I`, `#tvorba-polozka-ID`.
- Seznamy jsou odkazy s `aria-current`, žádné tlačítka pro výběr.
- Otevírání přes `<input type="file">` bez `accept`, ukládání stažením; parametr `?url=` načte checklist z adresy.
- Pracovní kopie v `localStorage` (`egdilna-checklists-pracovni`).
- Reporty: Markdown (soubor i schránka) a TSV (UTF-8 s BOM), volitelně jen filtrované položky.
- Bez sticky/fixed, ladicí výpis na stránce, `aria-live` jen pro krátká potvrzení, jen rovné uvozovky.
- Před nasazením `node --check` na vytažený skript.
