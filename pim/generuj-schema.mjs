// Generátor souboru pim-format.scheme — JSON Schema formátu dat PIM.
//
//   node pim/generuj-schema.mjs          … přepíše pim/pim-format.scheme
//
// Katalog vestavěných aspektů, typů vazeb, úrovní jistoty a stavů plánu se NEOPISUJE
// ručně: generátor otevře skutečný pim/index.html v bezhlavém Chromiu a vezme si
// konstanty přímo z aplikace (ASPECTS, GLOBAL_FIELDS, RELATION_TYPES, …). Schéma se
// tak s aplikací nerozejde. Test pim/testy/schema-formatu.mjs hlídá, že uložený
// soubor odpovídá tomu, co by generátor vyrobil teď — po změně aspektů v aplikaci
// stačí generátor spustit znovu.
//
// Popisy (description) jsou ručně psaná dokumentace formátu; při změně chování
// aplikace (nové pole entity, nový interní atribut, nová syntaxe v Markdownu)
// je uprav tady.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ZDE = path.dirname(fileURLToPath(import.meta.url));
export const CESTA_SCHEMATU = path.join(ZDE, 'pim-format.scheme');

// ---------------------------------------------------------------- konstanty z aplikace
export async function nactiKonstanty() {
  const prohlizec = await chromium.launch();
  try {
    const stranka = await (await prohlizec.newContext()).newPage();
    await stranka.goto(pathToFileURL(path.join(ZDE, 'index.html')).href);
    await stranka.waitForTimeout(1200);
    return await stranka.evaluate(() => ({
      SCHEMA_VERSION, EXPORT_FORMAT_VERSION, EMBED_THRESHOLD_BYTES,
      ASPECTS, BUILTIN_ASPECT_ICONS, GLOBAL_FIELDS, RELATION_TYPES, CONFIDENCE_LEVELS,
      PLAN_STATUSES, INTERNAL_ATTR_PREFIXES, INTERNAL_ATTR_KEYS: [...INTERNAL_ATTR_KEYS],
      DB_FIELD_TYPES, ATTR_FILTER_OPS: Object.keys(ATTR_FILTER_OPS),
      DEFAULT_PROJECT_GROUPS, BUILTIN_TEMPLATE_IDS: BUILTIN_TEMPLATES.map(t => t.id)
    }));
  } finally { await prohlizec.close(); }
}

// ---------------------------------------------------------------- pomocné vzory
const RE_DATUM = '^\\d{4}-\\d{2}-\\d{2}$';
const RE_DATUM_NEBO_PRAZDNE = '^(\\d{4}-\\d{2}-\\d{2})?$';
const RE_DATUM_CAS_MISTNI = '^(\\d{4}-\\d{2}-\\d{2}(T\\d{2}:\\d{2}(:\\d{2}(\\.\\d{1,3})?)?)?)?$';
const RE_ISO = '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(:\\d{2}(\\.\\d{1,9})?)?(Z|[+-]\\d{2}:?\\d{2})?$';
const RE_KLIC_ASPEKTU = '^[A-Za-z][A-Za-z0-9_]{0,40}$';

const ref = (jmeno) => ({ $ref: '#/$defs/' + jmeno });

function popisVolby(pole) {
  if (!pole.options) return '';
  const st = pole.options.map(o => {
    const l = pole.optionLabels && pole.optionLabels[o];
    return '"' + o + '"' + (l ? ' = ' + l : '');
  });
  return ' Hodnoty: ' + st.join(', ') + '.';
}

// Schéma hodnoty jednoho pole aspektu podle jeho typu.
function schemaHodnotyPole(pole, vynutitVolby) {
  const zaklad = { title: pole.label };
  let popis = 'Typ pole „' + pole.type + '".';
  let s;
  switch (pole.type) {
    case 'text': case 'textarea': case 'tel': case 'email': case 'url': case 'code':
      s = { type: 'string' };
      if (pole.type === 'textarea' || pole.type === 'code') popis += ' Víceřádkový text (konce řádků jen \\n); textarea se vykresluje jako Markdown se syntaxí PIM (viz $defs/markdownText).';
      break;
    case 'tag-select':
      s = { type: 'string' }; popis += ' Název jednoho tagu (malými písmeny).';
      break;
    case 'date':
      s = { type: 'string', pattern: RE_DATUM_NEBO_PRAZDNE }; popis += ' Datum "YYYY-MM-DD".';
      break;
    case 'datetime-local':
      s = { type: 'string', pattern: RE_DATUM_CAS_MISTNI }; popis += ' Místní čas bez zóny "YYYY-MM-DDTHH:mm" (výjimečně jen datum "YYYY-MM-DD").';
      break;
    case 'number':
      s = { type: ['number', 'string'] }; popis += ' Zapisuj JSON číslo. Řetězec (i prázdný) aplikace při čtení snese, ale nepiš ho.';
      break;
    case 'checkbox':
      s = { type: 'boolean' };
      break;
    case 'select':
      s = { type: 'string' };
      if (vynutitVolby) s.enum = pole.options.slice();
      popis += popisVolby(pole);
      if (!vynutitVolby) popis += ' (Klíč sdílí víc aspektů s různými volbami, proto schéma výčet nevynucuje — použij hodnotu z aspektu, ke kterému údaj patří.)';
      break;
    case 'relation':
      if (pole.multiple) { s = { type: 'array', items: ref('entityId'), uniqueItems: true }; popis += ' Pole id entit.'; }
      else { s = { oneOf: [ref('entityId'), { type: 'null' }] }; popis += ' Id jedné entity.'; }
      if (pole.aspectFilter) popis += ' Cílové entity mají mít aspekt: ' + pole.aspectFilter.join(', ') + '.';
      break;
    default:
      s = {};
  }
  if (pole.help) popis += ' Nápověda: ' + pole.help;
  return Object.assign(zaklad, s, { description: popis });
}

// Speciální (skryté a interní) atributy — mají vlastní strukturu.
const SPECIALNI_ATRIBUTY = {
  Database: {
    db_fields: { title: 'Sloupce databáze', description: 'Definice sloupců. Aktuální zápis je JSON pole; starší data mohou mít totéž pole uložené jako JSON řetězec (aplikace ho při čtení rozparsuje).', oneOf: [{ type: 'array', items: ref('dbField') }, { type: 'string' }] },
    db_records: { title: 'Záznamy databáze', description: 'Řádky databáze. Aktuální zápis je JSON pole; starší data mohou mít JSON řetězec.', oneOf: [{ type: 'array', items: ref('dbRecord') }, { type: 'string' }] }
  },
  StructuredDoc: {
    doc_blocks: { title: 'Bloky dokumentu', type: 'array', items: ref('docBlock') },
    doc_styles: { title: 'Styly dokumentu', type: 'array', items: ref('docStyle') }
  },
  Plan: {
    tasks: { title: 'Úkoly plánu (WBS)', type: 'array', items: ref('planTask'), description: 'Plochý seznam v pořadí zobrazení; hierarchii určuje celé číslo level (potomci jsou následující položky s vyšším level).' }
  },
  Tracker: {
    tracker_history: { title: 'Historie trackeru', type: 'array', items: ref('trackerHistoryItem'), maxItems: 5000, description: 'Změny hodnoty od nejstarší; aplikace drží nejvýš 5000 posledních.' }
  },
  TimeTracking: {
    tt_entries: { title: 'Záznamy sledování času', type: 'array', items: ref('ttEntry') },
    tt_running: { title: 'Běžící stopky', type: 'string', pattern: RE_ISO, description: 'ISO čas spuštění stopek (UTC). Když stopky neběží, klíč CHYBÍ (nepiš null).' }
  },
  Journal: {
    journal_entries: { title: 'Zápisy deníku', description: 'Zápisy deníku. Aktuálně JSON pole; starší data mohou mít JSON řetězec.', oneOf: [{ type: 'array', items: ref('journalEntry') }, { type: 'string' }] },
    journal_sortDir: { title: 'Řazení deníku', enum: ['asc', 'desc'], description: 'Směr řazení zápisů; chybějící = "asc".' }
  },
  Secured: {
    secured_payload: { type: 'string', contentEncoding: 'base64', description: 'Šifrový text AES-GCM-256 (včetně autentizačního tagu), base64. Plaintext je JSON {"body": "<původní tělo>", "attrs": {"<klíč>": "<hodnota>", …}} — šifrují se tělo a všechna pole typu textarea a code (z globálních polí, aspektů entity i customFields).' },
    secured_salt: { type: 'string', contentEncoding: 'base64', description: 'Sůl PBKDF2, 16 bajtů, base64.' },
    secured_iv: { type: 'string', contentEncoding: 'base64', description: 'IV pro AES-GCM, 12 bajtů, base64.' },
    secured_iterations: { type: 'integer', const: 100000, description: 'Počet iterací PBKDF2-SHA-256 (klíč AES-GCM 256 bitů). Aplikace ho při dešifrování bere z konstanty, ne z dat.' }
  },
  Diagram: {
    encoded: { type: 'string', description: 'Interní cache: zdroj PlantUML zakódovaný pro plantuml.com (deflate-raw + 6bitová abeceda PlantUML, náhradně "~h" + hex). Při ruční změně "source" klíč smaž (nebo nech), aplikace ho přepočítá.' },
    _lastEncodedSource: { type: 'string', description: 'Interní cache: zdroj, ze kterého vzniklo "encoded".' }
  },
  Task: {
    done_at: { type: 'string', pattern: RE_ISO, description: 'ISO čas, kdy úkol přešel do stavu "done". Nastavuje se se stavem done, jinak klíč chybí.' }
  }
};

// ---------------------------------------------------------------- sestavení schématu
export function sestavSchema(K) {
  const aspekty = K.ASPECTS;
  const klice = Object.keys(aspekty);

  // Klíče select polí, které má víc aspektů s různými volbami — výčet se nevynucuje.
  const volbyKlice = {};
  const sber = (pole) => { if (pole.type !== 'select') return; (volbyKlice[pole.key] = volbyKlice[pole.key] || new Set()).add(JSON.stringify(pole.options)); };
  klice.forEach(k => (aspekty[k].fields || []).forEach(sber));
  K.GLOBAL_FIELDS.forEach(sber);
  const vynutit = (pole) => !volbyKlice[pole.key] || volbyKlice[pole.key].size === 1;

  // Katalog vestavěných aspektů: anyOf const s popisem (slouží jako čitelný seznam).
  const katalogAspektu = klice.map(k => {
    const pole = (aspekty[k].fields || []).filter(f => f.type !== 'hidden');
    const spec = Object.keys(SPECIALNI_ATRIBUTY[k] || {});
    let popis = (K.BUILTIN_ASPECT_ICONS[k] ? K.BUILTIN_ASPECT_ICONS[k] + ' ' : '') + aspekty[k].label + '.';
    popis += pole.length ? ' Pole: ' + pole.map(f => f.key + ' (' + f.type + ')').join(', ') + '.' : ' Nemá vlastní viditelná pole.';
    if (spec.length) popis += ' Interní data: ' + spec.join(', ') + '.';
    return { const: k, title: aspekty[k].label, description: popis };
  });

  // Podmíněné schéma atributů pro každý vestavěný aspekt.
  const podminkyAspektu = klice.map(k => {
    const props = {};
    (aspekty[k].fields || []).forEach(f => {
      if (f.type === 'hidden') return;
      if (k === 'Diagram' && f.key === 'source') {
        props.source = { title: f.label, type: 'string', description: 'Zdrojový kód PlantUML (včetně @startuml … @enduml). U aspektu Diagram je to interní klíč, ne Markdown.' };
        return;
      }
      props[f.key] = schemaHodnotyPole(f, vynutit(f));
    });
    Object.assign(props, SPECIALNI_ATRIBUTY[k] || {});
    return {
      if: { required: ['aspects'], properties: { aspects: { contains: { const: k } } } },
      then: { properties: { attributes: { properties: props } } }
    };
  });

  const globalniPole = {};
  K.GLOBAL_FIELDS.forEach(f => { globalniPole[f.key] = schemaHodnotyPole(f, vynutit(f)); });
  globalniPole.priority.description += ' Globální pole: smí ho mít entita s jakýmkoli aspektem. Prázdná hodnota = klíč chybí.';
  globalniPole.reminder_at.description += ' Globální pole: datum připomenutí u jakékoli entity. Prázdná hodnota = klíč chybí.';
  globalniPole.reminder_at.pattern = RE_DATUM;

  const typyVazeb = Object.keys(K.RELATION_TYPES).map(t => {
    const r = K.RELATION_TYPES[t];
    return { const: t, title: r.label, description: 'Z pohledu zdroje: „' + r.label + '“; z pohledu cíle (dopočítává se, neukládá): „' + r.inverseLabel + '“ (' + r.inverse + ').' };
  });

  const jistoty = Object.keys(K.CONFIDENCE_LEVELS).map(c => ({ const: c, title: K.CONFIDENCE_LEVELS[c] }));

  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://github.com/egdilna/nastroje/blob/main/pim/pim-format.scheme',
    title: 'Formát dat PIM (osobní znalostní báze) — schemaVersion ' + K.SCHEMA_VERSION,
    description: [
      'JSON Schema (draft 2020-12) datového souboru nástroje PIM (pim/index.html). Popisuje tři druhy JSON dokumentů:',
      '1) DATABÁZE PIM — soubor pim.json (na GitHubu/GitLabu, v ZIP záloze, v JSON záloze pim-<čas>.json). Kořen je objekt "db" (viz $defs/database). Pozná se tak, že nemá vlastnost "format".',
      '2) EXPORT ČÁSTI DAT — soubor <název>-export-<rozsah>-<datum>.json nebo pim-export.json v ZIPu (viz $defs/exportPayload). Pozná se podle "format": "pim-export".',
      '3) ULOŽENÁ VERZE ENTITY — příloha verze-<čas>-<název>.json (viz $defs/entityVersion). Pozná se podle "format": "pim-entity-version".',
      '',
      'KÓDOVÁNÍ: UTF-8, aplikace zapisuje JSON s odsazením 2 mezery. Všechny texty mají konce řádků jen "\\n" (nikdy "\\r\\n").',
      '',
      'PRAVIDLA PRO RUČNÍ NEBO STROJOVOU ÚPRAVU (i pro AI):',
      '- Zachovávej neznámé klíče na všech úrovních. Aplikace i slučování změn dvou lidí s nimi počítají; schéma proto další vlastnosti povoluje.',
      '- Neměň "id" existujících entit, příloh, komentářů ani položek v interních polích. Na id entity se odkazují vazby (links[].to), atributy typu relace, plány, databáze a {{include:id:…}}.',
      '- Nová entita: "id" je nový UUID v4, "numericId" je o 1 větší než dosavadní maximum v souboru (musí být unikátní, odkazuje se na něj v textu jako #N), "created_at" a "updated_at" jsou aktuální čas ISO 8601 v UTC (např. 2026-12-04T09:15:00.000Z).',
      '- Při každé změně entity nastav její "updated_at" na aktuální čas; při změně souboru nastav i kořenové "updated_at". Slučování změn podle těchto časů rozhoduje.',
      '- Vazby se ukládají jen u zdrojové entity ({to, type}); opačný směr (obsahuje, blokuje, …) aplikace dopočítá. Nikdy neukládej inverzní typ.',
      '- Projekt, do kterého entita patří, se vyjadřuje vazbou {"type": "partOf", "to": "<id projektu>"}.',
      '- Tagy piš malými písmeny, bez "#", bez duplicit; v rámci entity seřazené (localeCompare "cs").',
      '- Prázdnou hodnotu atributu neukládej — klíč z "attributes" odstraň (výjimka: checkbox se ukládá i jako false).',
      '- Mazání entity: odeber ji z "entities" a odeber všechny vazby, které na ni míří (a hodnoty relací s jejím id). Volitelně ji vlož do "trash".',
      '- Neměň "ghMeta" (synchronizace s GitHubem/GitLabem); zachovej ho, jak je.',
      '- Zabezpečené entity (aspekt Secured) mají tělo a textová pole zašifrovaná v attributes.secured_*; bez hesla je needituj a nemaž jejich secured_* klíče.',
      '- Přílohy větší než ' + (K.EMBED_THRESHOLD_BYTES / 1024) + ' kB nejsou v JSONu, leží vedle něj jako soubory attachments/<id přílohy>/<název> (viz $defs/attachment).',
      '',
      'ČTENÍ: aplikace soubor přijme, pokud má pole "entities"; chybějící kořenové kolekce doplní prázdné. Novější schemaVersion než ' + K.SCHEMA_VERSION + ' jen potvrzuje dotazem. Schéma je při čtení tolerantní ke starším datům (čísla jako řetězce, starší podoby polí), zapisuj ale vždy podobu popsanou v "description".',
      '',
      'Katalog vestavěných aspektů, typů vazeb a výčtů se generuje z aplikace skriptem pim/generuj-schema.mjs — soubor ručně neupravuj.'
    ].join('\n'),
    if: { required: ['format'], properties: { format: { const: 'pim-export' } } },
    then: ref('exportPayload'),
    else: {
      if: { required: ['format'], properties: { format: { const: 'pim-entity-version' } } },
      then: ref('entityVersion'),
      else: ref('database')
    },

    $defs: {
      // ------------------------------------------------------------ jednoduché typy
      isoDateTime: { type: 'string', pattern: RE_ISO, description: 'Časový okamžik ISO 8601, aplikace píše new Date().toISOString(), tedy UTC s milisekundami a "Z" (2026-12-04T09:15:00.000Z).' },
      date: { type: 'string', pattern: RE_DATUM, description: 'Kalendářní datum "YYYY-MM-DD".' },
      dateOrEmpty: { type: 'string', pattern: RE_DATUM_NEBO_PRAZDNE, description: 'Datum "YYYY-MM-DD" nebo prázdný řetězec.' },
      localDateTime: { type: 'string', pattern: RE_DATUM_CAS_MISTNI, description: 'Místní datum a čas bez časové zóny "YYYY-MM-DDTHH:mm" (jako <input type=datetime-local>).' },
      entityId: { type: 'string', minLength: 1, description: 'Id entity. Nové entity: UUID v4 (crypto.randomUUID()). Starší nebo zvláštní cesty vytvářejí i "e-<uuid>" nebo "id-<čas>-<náhodné>", proto se přijme jakýkoli neprázdný řetězec.' },
      tag: { type: 'string', minLength: 1, description: 'Tag: libovolný text, malými písmeny, bez úvodního "#", oříznutý o mezery. Mezery, diakritika i "/" jsou dovolené (lomítko nemá význam hierarchie).' },
      aspectKey: {
        description: 'Klíč aspektu: vestavěný (viz výčet) nebo klíč vlastního aspektu z db.customAspects[].key (vzor ' + RE_KLIC_ASPEKTU + ', vlastní se zakládají malými písmeny).',
        anyOf: [ref('builtinAspectKey'), { type: 'string', pattern: RE_KLIC_ASPEKTU }]
      },
      builtinAspectKey: { description: 'Vestavěné aspekty aplikace. Entita může mít libovolnou kombinaci; aspekt určuje, která pole v "attributes" dávají smysl a jak se entita zobrazuje.', anyOf: katalogAspektu },
      relationType: { description: 'Typ vazby (klíč RELATION_TYPES). Ukládá se vždy přímý směr.', anyOf: typyVazeb },
      confidence: { description: 'Míra jistoty obsahu entity. Výchozí "definitive".', anyOf: jistoty },
      fieldType: {
        description: 'Typ pole aspektu. text, textarea, number, date, datetime-local, tel, email, url, checkbox, select, relation, composed (vypočtený text ze šablony), composed_md (vypočtený Markdown), code (víceřádkový kód) jsou k dispozici ve vlastních aspektech; hidden a tag-select jen u vestavěných.',
        enum: ['text', 'textarea', 'number', 'date', 'datetime-local', 'tel', 'email', 'url', 'checkbox', 'select', 'relation', 'composed', 'composed_md', 'code', 'hidden', 'tag-select']
      },

      // ------------------------------------------------------------ Markdown
      markdownText: {
        type: 'string',
        description: [
          'Text ve formátu Markdown PIM (tělo entity, pole textarea, obsah komentáře). Konce řádků jen "\\n". Vlastní renderer, NE plný CommonMark:',
          '- Bloky se oddělují PRÁZDNÝM ŘÁDKEM a každý blok se posuzuje celý. Nadpis "# …" až "###### …" musí být sám ve svém bloku (prázdný řádek před i za). Odstavec: jednotlivé konce řádků se slijí mezerou (žádné tvrdé zalomení).',
          '- Seznam: všechny řádky bloku musí být položky ("- ", "* ", "+ ", "1. "); vnoření odsazením (tab = 4 mezery). Úkoly "- [ ] text" a "- [x] text" jen v odrážkovém seznamu.',
          '- Citace: každý řádek bloku začíná ">". Vodorovná čára: "---". Tabulka: první řádek "| a | b |", druhý "| --- | --- |" (krajní svislítka povinná, "\\|" uvnitř buňky nefunguje).',
          '- Blok kódu ```…``` (jazyk se neinterpretuje; mermaid ani plantuml se nevykreslují). Inline kód `x` NECHRÁNÍ syntaxi PIM — příklady syntaxe dávej do bloku ```.',
          '- Inline: **tučně**, *kurzíva*, ~~přeškrtnuté~~, ==zvýraznění==, [text](https://url), ![popis](https://url-obrázku), <https://…>, holé URL a e-maily se prolinkují. Podtržítková kurzíva (_x_) se nepodporuje. Syrové HTML se neescapuje.',
          '- Poznámky pod čarou: odkaz [^id], definice "[^id]: text" jako samostatný blok.',
          '- CriticMarkup: {++vloženo++}, {--smazáno--}, {==označeno==}, {>>komentář<<}, {~~staré~>nové~~}.',
          'ROZŠÍŘENÍ PIM:',
          '- Wiki odkaz [[Název entity]] nebo [[Název entity|zobrazený text]]; cíl se hledá podle přesného názvu (bez ohledu na velikost písmen, s diakritikou). [[id:<id entity>]] odkazuje podle id. Neexistující název = odkaz, kterým lze entitu založit. Kotvy [[X#nadpis]] ani [[#123]] nefungují.',
          '- #123 (po mezeře, závorce nebo na začátku) = odkaz na entitu s numericId 123.',
          '- {{include:Název}} / {{include:id:<id>}} = vložení těla jiné entity (transkluze, max. hloubka 5, cykly se hlídají). Patří na samostatný řádek obklopený prázdnými řádky; nadpisy vložené entity se posunou pod nejbližší nadpis nad includem.',
          '- {{status:Název}} = stavový čip entity (stav úkolu, termín, začátek události, postup cíle, …).',
          '- {{database:Název?columns=A, B&filter=Pole=hodnota, Číslo>=5&sort=Pole desc}} = tabulka z entity s aspektem Database. Parametry odděluje &, podmínky filtru čárka (AND), operátory = != < > <= >= * (obsahuje), "A|B" = nebo. Hodnoty nesmí obsahovat "," ani "}".',
          '- {{databasetext:Název?filter=…&sort=…&format=- <<Pole>>: <<Jiné pole>>\\n}} = každý záznam jako text podle šablony; format musí být poslední parametr, <<Pole>> se nahradí hodnotou, \\n \\t \\\\ jsou escapy.',
          '- ((Název pole)) nebo ((Aspekt/Pole)) = hodnota atributu této entity; ((Název)), ((Aspekty)), ((Tagy)); ((deník)) u aspektu Journal; ((dokument)) u StructuredDoc.',
          '- Čítače ((#)), ((##)), ((#.##)), ((#jméno)) = automatické číslování.',
          '- (!a/|b/c!) = rozbalovací výběr ve textu; svislítko před volbou ji označuje jako vybranou.',
          '- (>text anotace) = anotace odstavce (prostý text, vyvážené závorky); patří na konec posledního řádku odstavce, v tabulce do poslední buňky. Do exportu nejde. Pozor: cokoli "(>…)" je anotace.',
          '- Soukromý blok: řádek "~~~private", obsah, řádek "~~~" — nejde do exportů, AI ani sdílení.',
          '- Vlajky: emoji ze seznamu db.flagEmojis kdekoli v textu označí entitu (bez další syntaxe).',
          'Hashtagy (#slovo) se NEPŘEVÁDĚJÍ na tagy — tagy patří jen do pole "tags".'
        ].join('\n')
      },

      // ------------------------------------------------------------ kořen databáze
      database: {
        title: 'Databáze PIM (pim.json)',
        type: 'object',
        required: ['entities'],
        properties: {
          schemaVersion: { type: 'integer', minimum: 1, description: 'Verze schématu dat; aktuálně ' + K.SCHEMA_VERSION + '. Chybějící se bere jako aktuální.', examples: [K.SCHEMA_VERSION] },
          title: { type: 'string', description: 'Název báze (výchozí „PIM – osobní znalostní báze").' },
          description: { type: 'string', description: 'Popis báze.' },
          created_at: ref('isoDateTime'),
          updated_at: { allOf: [ref('isoDateTime')], description: 'Čas poslední změny čehokoli v bázi.' },
          entities: { type: 'array', items: ref('entity'), description: 'Všechny entity. Pořadí nemá význam.' },
          tags: { type: 'array', items: ref('tag'), uniqueItems: true, description: 'Registr tagů (seřazený). Může být podmnožinou tagů použitých v entitách — aplikace bere sjednocení.' },
          savedViews: { type: 'array', items: ref('savedView'), description: 'Uložené pohledy (filtry). Pořadí = pořadí v nabídce.' },
          customTemplates: { type: 'array', items: ref('template'), description: 'Vlastní šablony entit (vestavěné šablony ' + K.BUILTIN_TEMPLATE_IDS.join(', ') + ' v souboru nejsou).' },
          customAspects: { type: 'array', items: ref('customAspect'), description: 'Vlastní aspekty. Pořadí = pořadí v nabídce.' },
          ghMeta: ref('ghMeta'),
          trash: { type: 'array', items: ref('trashItem'), description: 'Koš smazaných entit (zjednodušená kopie). Volitelné.' },
          projectGroups: { type: 'array', items: ref('projectGroup'), description: 'Skupiny sekcí na dashboardu projektu. Chybějící nebo prázdné = výchozí: ' + K.DEFAULT_PROJECT_GROUPS.map(g => g.id).join(', ') + '.' },
          flagEmojis: { type: 'array', items: { type: 'string', minLength: 1 }, uniqueItems: true, description: 'Emoji, které v textu fungují jako vlajky (každá položka jeden znak emoji).' },
          ttViewState: ref('ttViewState'),
          dashboardTag: { type: ['string', 'null'], description: 'Tag vybraný v sekci „Podle tagu" na dashboardu.' }
        },
        additionalProperties: true
      },

      ghMeta: {
        title: 'Metadata synchronizace',
        type: 'object',
        description: 'Stav synchronizace s GitHubem/GitLabem. Spravuje ho aplikace — při ruční úpravě ho zachovej. Může být i prázdný objekt.',
        properties: {
          path: { type: ['string', 'null'], description: 'GitHub: "vlastník/repo/cesta"; GitLab: "server/skupina/…/projekt/-/…/cesta".' },
          sha: { type: ['string', 'null'], description: 'GitHub: sha blobu souboru; GitLab: last_commit_id. Slouží jako ochrana proti přepsání.' },
          lastSyncAt: { oneOf: [ref('isoDateTime'), { type: 'null' }] },
          branch: { type: 'string', description: 'Větev, výchozí "main".' },
          pendingDeletes: {
            type: 'array', description: 'Soubory příloh čekající na smazání z repozitáře.',
            items: { type: 'object', required: ['path'], properties: { path: { type: 'string' }, sha: { type: ['string', 'null'] }, name: { type: 'string' } } }
          }
        },
        additionalProperties: true
      },

      // ------------------------------------------------------------ entita
      entity: {
        title: 'Entita',
        type: 'object',
        description: 'Jedna položka báze (osoba, úkol, poznámka, projekt, …). Co entita „je", určují aspekty; údaje jsou v "attributes", volný text v "body". Nová entita má mít všechny níže uvedené vlastnosti (jako newEntity()).',
        required: ['id', 'title', 'aspects', 'attributes'],
        properties: {
          id: ref('entityId'),
          numericId: { type: 'integer', minimum: 1, description: 'Krátké číslo entity, unikátní v bázi; nová = maximum + 1. V textu se na něj odkazuje #N.' },
          title: { type: 'string', description: 'Název (smí být prázdný). Smí obsahovat ((Pole)) — zobrazený název se pak dopočítá. Bez názvu se zobrazí jméno a příjmení (Person), oficiální název (Organization) nebo začátek těla. Wiki odkazy [[…]] míří na název, takže při přejmenování přepiš i odkazy v ostatních entitách ([[Starý]], {{include:Starý}}, {{status:Starý}}, {{database:Starý…}}).' },
          aspects: { type: 'array', items: ref('aspectKey'), uniqueItems: true, description: 'Aspekty entity (může být prázdné = obecná entita).' },
          attributes: ref('attributes'),
          tags: { type: 'array', items: ref('tag'), uniqueItems: true },
          body: { allOf: [ref('markdownText')], description: 'Hlavní text entity v Markdownu PIM (viz $defs/markdownText). U zamčené zabezpečené entity prázdný.' },
          links: { type: 'array', items: ref('link'), description: 'Odchozí vazby na jiné entity. Dvojice (type, to) se neopakuje.' },
          attachments: { type: 'array', items: ref('attachment') },
          comments: { type: 'array', items: ref('comment') },
          annotations: { type: 'array', items: ref('legacyAnnotation'), description: 'ZASTARALÉ — anotace se dnes píší do textu jako (>…). Nové soubory: prázdné pole. Staré položky aplikace při editaci převede do textu.' },
          confidence: ref('confidence'),
          inbox: { type: 'boolean', description: 'true = entita je v Inboxu (ke zpracování).' },
          archived: { type: 'boolean', description: 'true = archivovaná: zůstává v bázi, ale skrývá se v běžných seznamech a sekcích.' },
          valid_from: { type: ['string', 'null'], pattern: RE_DATUM, description: 'Platnost údaje od (datum) nebo null.' },
          valid_to: { type: ['string', 'null'], pattern: RE_DATUM, description: 'Platnost údaje do (datum) nebo null.' },
          created_at: ref('isoDateTime'),
          updated_at: ref('isoDateTime'),
          customFields: { type: 'array', items: ref('customFieldDef'), description: 'Typy ad-hoc atributů této entity (atributy mimo aspekty). Atribut typu text definici nepotřebuje.' },
          useAdvancedEditor: { const: true, description: 'Volitelné: entita se edituje pokročilým editorem. Vypnuto = klíč chybí.' },
          usePresentation: { const: true, description: 'Volitelné: u entity je tlačítko prezentace. Vypnuto = klíč chybí.' },
          portfolioPoradi: { type: 'array', items: ref('entityId'), description: 'Jen u aspektu Portfolio: ruční pořadí projektů portfolia (id projektů).' }
        },
        additionalProperties: true,
        allOf: podminkyAspektu
      },

      attributes: {
        title: 'Atributy entity',
        type: 'object',
        description: [
          'Mapa klíč → hodnota. Klíče jsou klíče polí aspektů (viz podmínky u $defs/entity a katalog $defs/builtinAspectKey), polí vlastních aspektů, globálních polí a ad-hoc atributů (jejich typ je v entity.customFields).',
          'Klíče jsou společné všem aspektům entity: např. Task i Project čtou "status" a "deadline" ze stejného místa.',
          'Formát hodnot podle typu pole: text/textarea/tel/email/url/code/select/tag-select → řetězec; number → číslo; date → "YYYY-MM-DD"; datetime-local → "YYYY-MM-DDTHH:mm"; checkbox → true/false; relation → id entity (jednoduchá) nebo pole id (multiple); composed/composed_md se NEUKLÁDAJÍ (počítají se).',
          'Interní klíče (nezobrazují se jako atributy): předpony ' + K.INTERNAL_ATTR_PREFIXES.join(', ') + ' a klíče ' + K.INTERNAL_ATTR_KEYS.join(', ') + ' ("source" je interní jen u aspektu Diagram). Nové interní klíče zakládej se stejnou předponou.',
          'Skryté objekty (soubory uvnitř entity): klíč "obj_<uuid>", hodnota {"name": "data.json", "content": "<text>"}.'
        ].join('\n'),
        properties: globalniPole,
        patternProperties: {
          '^obj_': ref('hiddenObject')
        },
        additionalProperties: true
      },

      link: {
        title: 'Vazba',
        type: 'object',
        required: ['to', 'type'],
        properties: {
          to: { allOf: [ref('entityId')], description: 'Id cílové entity (musí v bázi existovat).' },
          type: ref('relationType'),
          note: { type: 'string', description: 'Volitelná poznámka k vazbě. Prázdnou neukládej.' }
        },
        additionalProperties: false
      },

      attachment: {
        title: 'Příloha',
        type: 'object',
        description: 'Metadata přiloženého souboru. Obsah souboru je podle "storage": ve vlastnosti "data" (embedded), v IndexedDB prohlížeče (indexeddb), nebo v repozitáři / balíčku jako soubor attachments/<id>/<název> (github, pending-github, ZIP). Název souboru v cestě: znaky / \\ a řídicí znaky → "_", úvodní tečky nahrazeny, max. 200 znaků.',
        required: ['id', 'name', 'storage'],
        properties: {
          id: { type: 'string', minLength: 1, description: 'Id přílohy, nově "att-<uuid>" (po importu s novými id i holé uuid). Je součástí cesty k souboru.' },
          name: { type: 'string', description: 'Původní název souboru.' },
          type: { type: 'string', description: 'MIME typ, výchozí "application/octet-stream".' },
          size: { type: 'integer', minimum: 0, description: 'Velikost v bajtech.' },
          added_at: ref('isoDateTime'),
          storage: {
            description: 'Kde leží obsah.',
            anyOf: [
              { const: 'github', description: 'V repozitáři na cestě ghPath (vedle pim.json v podadresáři attachments/).' },
              { const: 'pending-github', description: 'Čeká na nahrání do repozitáře (lokálně v IndexedDB).' },
              { const: 'indexeddb', description: 'Jen v IndexedDB prohlížeče (klíč = id přílohy).' },
              { const: 'embedded', description: 'ZASTARALÉ: obsah je ve vlastnosti "data" jako base64.' },
              { const: 'reference', description: 'Jen odkaz na externí soubor ve vlastnosti "ref".' },
              { const: 'missing', description: 'Soubor chybí (nebyl v importovaném balíčku).' },
              { const: 'pending', description: 'ZASTARALÉ: příloha z exportu, jejíž soubor není součástí JSONu.' }
            ]
          },
          data: { type: 'string', contentEncoding: 'base64', description: 'Jen u storage "embedded": obsah souboru base64 BEZ předpony "data:".' },
          ref: { type: 'string', description: 'Jen u storage "reference": adresa souboru.' },
          ghPath: { type: 'string', description: 'Cesta souboru v repozitáři: "<adresář pim.json>/attachments/<id>/<název>".' },
          ghSha: { type: 'string', description: 'Sha blobu souboru v repozitáři.' },
          uploadError: { type: 'string', description: 'Text poslední chyby nahrání; po úspěchu klíč zmizí.' },
          _exportData: { type: 'string', contentEncoding: 'base64', description: 'Jen v JSON záloze: obsah souboru z IndexedDB, base64. Po importu se odstraní.' },
          _exportType: { type: 'string', description: 'Jen v JSON záloze: MIME typ k _exportData.' },
          _zipPath: { type: 'string', description: 'Jen v pim.json / pim-export.json uvnitř ZIPu: cesta souboru v archivu "attachments/<id>/<název>". Po importu se odstraní.' },
          cesta: { type: 'string', description: 'Jen v datech offline prohlížeče: relativní cesta k souboru v balíčku.' }
        },
        additionalProperties: true
      },

      comment: {
        title: 'Komentář',
        type: 'object',
        required: ['id', 'content'],
        properties: {
          id: { type: 'string', minLength: 1, description: 'Nově "c-<uuid>".' },
          author: { type: 'string', description: 'Jméno autora (smí být prázdné).' },
          content: { allOf: [ref('markdownText')], description: 'Text komentáře v Markdownu PIM; úkoly "- [ ]" v něm se odškrtávají přímo v textu.' },
          created_at: ref('isoDateTime'),
          updated_at: { allOf: [ref('isoDateTime')], description: 'Liší-li se od created_at, komentář se zobrazí jako upravený.' }
        },
        additionalProperties: true
      },

      legacyAnnotation: {
        title: 'Anotace (zastaralý formát)',
        type: 'object',
        properties: {
          id: { type: 'string' }, content: { type: 'string' }, paragraphHash: { type: 'string' },
          paragraphIndex: { type: ['integer', 'null'] }, originalText: { type: 'string' },
          createdAt: { type: 'string' }, updatedAt: { type: 'string' }
        }
      },

      customFieldDef: {
        title: 'Definice ad-hoc atributu',
        type: 'object',
        required: ['key', 'type'],
        properties: {
          key: { type: 'string', minLength: 1, description: 'Klíč v attributes.' },
          label: { type: 'string', description: 'Popisek (aplikace dává stejný jako klíč).' },
          type: { enum: ['text', 'textarea', 'code', 'number', 'date', 'datetime-local', 'tel', 'email', 'url', 'checkbox', 'relation'] },
          multiple: { type: 'boolean', description: 'Jen relation: víc entit (hodnota je pole id).' },
          aspectFilter: { type: ['array', 'null'], items: ref('aspectKey'), description: 'Jen relation: povolené aspekty cíle.' }
        },
        additionalProperties: true
      },

      aspectFieldDef: {
        title: 'Definice pole aspektu',
        type: 'object',
        required: ['key', 'label', 'type'],
        properties: {
          key: { type: 'string', minLength: 1, description: 'Klíč v entity.attributes. Klíče jsou sdílené napříč aspekty — stejný klíč v jiném aspektu znamená stejný údaj.' },
          label: { type: 'string', description: 'Popisek pole; používá se i v ((Popisek)) a v parametrech {{database:…}}.' },
          type: ref('fieldType'),
          options: { type: 'array', items: { type: 'string' }, description: 'Jen select: povolené hodnoty.' },
          optionLabels: { type: 'object', additionalProperties: { type: 'string' }, description: 'Jen select: popisky hodnot.' },
          multiple: { type: 'boolean', description: 'Jen relation.' },
          aspectFilter: { type: 'array', items: ref('aspectKey'), description: 'Jen relation: povolené aspekty cíle.' },
          template: { type: 'string', description: 'Jen composed / composed_md: šablona s ((Popisek pole)), ((Název)), ((Aspekty)), ((Tagy)).' },
          help: { type: 'string' }
        },
        additionalProperties: true
      },

      customAspect: {
        title: 'Vlastní aspekt',
        type: 'object',
        required: ['key', 'label', 'fields'],
        properties: {
          key: { type: 'string', pattern: RE_KLIC_ASPEKTU, description: 'Unikátní klíč; nesmí se shodovat s vestavěným aspektem. Aplikace ho zakládá malými písmeny z popisku.' },
          label: { type: 'string', minLength: 1 },
          icon: { type: 'string', description: 'Emoji ikona.' },
          fields: { type: 'array', items: ref('aspectFieldDef') }
        },
        additionalProperties: true
      },

      template: {
        title: 'Šablona entity',
        type: 'object',
        required: ['id', 'name'],
        description: 'Zástupné symboly v title, body a řetězcových atributech: {today} = dnešní datum YYYY-MM-DD, {now} = YYYY-MM-DDTHH:MM (UTC), {user} = jméno uživatele z nastavení, {prompt:Otázka} = zeptá se uživatele.',
        properties: {
          id: { type: 'string', description: 'Vlastní šablony "ct-<uuid>"; předpona "tpl-" je vyhrazená vestavěným.' },
          name: { type: 'string' },
          description: { type: 'string' },
          aspects: { type: 'array', items: ref('aspectKey') },
          title: { type: 'string' },
          body: { type: 'string' },
          tags: { type: 'array', items: ref('tag') },
          attributes: { type: 'object', additionalProperties: true }
        },
        additionalProperties: true
      },

      savedView: {
        title: 'Uložený pohled',
        type: 'object',
        required: ['id', 'name'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          icon: { type: 'string' },
          pinned: { type: 'boolean' },
          filters: ref('viewFilters'),
          render: { enum: ['list', 'table'], description: 'Uložené, ale aplikace pohled vždy vykreslí jako tabulku.' },
          sort: {
            oneOf: [{ type: 'null' }, {
              type: 'object', properties: {
                by: { type: 'string', description: 'title, updated_at, created_at, date, priority nebo klíč atributu.' },
                dir: { enum: ['asc', 'desc'] }
              }
            }]
          },
          created_at: ref('isoDateTime'),
          updated_at: ref('isoDateTime')
        },
        additionalProperties: true
      },

      viewFilters: {
        type: 'object',
        description: 'Filtr pohledu. Hodnota null nebo "" = podmínka se nepoužije.',
        properties: {
          aspect: { type: ['string', 'null'] }, tag: { type: ['string', 'null'] }, tagNot: { type: ['string', 'null'] },
          text: { type: ['string', 'null'] }, status: { type: ['string', 'null'] },
          attach: { enum: ['yes', 'no', '', null] },
          archived: { type: ['boolean', 'null'] },
          inbox: { enum: ['in', 'out', '', null] },
          updatedDays: { type: ['string', 'number', 'null'] }, createdDays: { type: ['string', 'number', 'null'] },
          taskStatus: { type: ['string', 'null'] }, priority: { type: ['string', 'null'] },
          deadline: { enum: ['overdue', 'today', 'week', 'month', 'future', 'none', '', null] },
          content: { enum: ['hasUrl', 'hasWiki', 'hasInclude', 'hasAttachments', 'hasComments', 'hasOpenTasks', '', null] },
          relations: { enum: ['orphans', 'noIncoming', 'noOutgoing', 'hasIncoming', 'hasOutgoing', '', null] },
          confidence: { type: ['string', 'null'] },
          project: { type: ['string', 'null'], description: '"none", "any" nebo id projektu.' },
          linkTo: { type: ['string', 'null'] }, linkFrom: { type: ['string', 'null'] },
          attrFilters: {
            type: 'array', items: {
              type: 'object', required: ['key', 'op'],
              properties: {
                aspect: { type: 'string', description: 'Klíč aspektu nebo "__global__".' },
                key: { type: 'string' },
                op: { enum: K.ATTR_FILTER_OPS },
                value: { description: 'Řetězec, u "between" objekt {from, to}, u operátorů bez hodnoty null.' }
              }
            }
          }
        },
        additionalProperties: true
      },

      trashItem: {
        title: 'Položka koše',
        type: 'object',
        required: ['id', 'origId'],
        properties: {
          id: { type: 'string', description: '"t-<uuid>".' },
          origId: ref('entityId'),
          title: { type: 'string' },
          aspects: { type: 'array', items: ref('aspectKey') },
          attributes: { type: 'object' },
          body: { type: 'string' },
          deleted_at: ref('isoDateTime')
        },
        additionalProperties: true
      },

      projectGroup: {
        type: 'object',
        required: ['id', 'label', 'aspects', 'renderer'],
        properties: {
          id: { type: 'string' }, label: { type: 'string' },
          aspects: { type: 'array', items: ref('aspectKey') },
          renderer: { enum: ['questions', 'events', 'docs', 'notes', 'people', 'generic'] }
        }
      },

      ttViewState: {
        type: 'object',
        description: 'Zapamatované období pohledu Sledování času.',
        properties: {
          range: { enum: ['today', 'yesterday', '3days', 'week', 'month', 'lastMonth', 'custom'] },
          customFrom: ref('dateOrEmpty'), customTo: ref('dateOrEmpty')
        }
      },

      // ------------------------------------------------------------ interní struktury atributů
      dbField: {
        title: 'Sloupec databáze (aspekt Database)',
        type: 'object',
        required: ['key', 'label', 'type'],
        properties: {
          key: { type: 'string', description: 'Klíč hodnoty v záznamu; aplikace generuje "col_<base36>_<n>".' },
          label: { type: 'string', description: 'Název sloupce; podle něj se odkazuje ve {{database:…}}.' },
          type: { description: 'Typ sloupce.', anyOf: Object.keys(K.DB_FIELD_TYPES).map(t => ({ const: t, title: K.DB_FIELD_TYPES[t] })) },
          options: { type: 'array', items: { type: 'string' }, description: 'Jen select.' },
          template: { type: 'string', description: 'Jen composed: šablona s {{Název sloupce}}.' }
        },
        additionalProperties: true
      },
      dbRecord: {
        title: 'Záznam databáze',
        type: 'object',
        description: 'Hodnoty podle dbField.key: text/select → řetězec; number → číslo; date → "YYYY-MM-DD"; bool → true/false; entity → id entity; dbrecord → "<id entity>::<index záznamu>"; composed se neukládá. Prázdné hodnoty se neukládají (import z CSV ale nechává "").',
        properties: {
          id: { type: 'string', description: 'Volitelné, "r_<base36>".' },
          _rid: { type: 'string', description: 'Stabilní id řádku (uuid) pro slučování; aplikace ho doplní, nový záznam ho má mít.' }
        },
        additionalProperties: { type: ['string', 'number', 'boolean', 'null'] }
      },
      docBlock: {
        title: 'Blok strukturovaného dokumentu',
        type: 'object',
        required: ['id', 'text', 'level'],
        properties: {
          id: { type: 'string', description: '"blk-<uuid>".' },
          styleId: { type: 'string', description: 'Id stylu z doc_styles nebo "".' },
          text: { type: 'string' },
          level: { type: 'integer', minimum: 0, description: 'Úroveň zanoření (plochý seznam).' },
          collapsed: { type: 'boolean' }
        },
        additionalProperties: true
      },
      docStyle: {
        title: 'Styl strukturovaného dokumentu',
        type: 'object',
        required: ['id', 'name'],
        properties: {
          id: { type: 'string', description: '"st-<uuid>".' },
          name: { type: 'string' },
          numbering: { enum: ['none', 'arabic', 'lower-alpha', 'upper-alpha', 'lower-roman', 'upper-roman'] },
          prefix: { type: 'string' }, suffix: { type: 'string' },
          reset: { type: 'boolean' }, includeParents: { type: 'boolean' },
          headingLevel: { type: 'integer', minimum: 0, maximum: 6, description: '0 = není nadpis.' },
          kind: { enum: ['block', 'list-item'] },
          collapsible: { type: 'boolean' }
        },
        additionalProperties: true
      },
      planTask: {
        title: 'Úkol plánu (aspekt Plan)',
        type: 'object',
        required: ['id', 'title', 'level'],
        properties: {
          id: { type: 'string', description: '"t-<7 znaků base36>".' },
          title: { type: 'string', description: 'Název; příznak (emoji) se píše jako předpona názvu.' },
          level: { type: 'integer', minimum: 0 },
          start: ref('date'), end: ref('date'),
          duration: { type: 'integer', minimum: 1, description: 'Délka ve dnech.' },
          status: { type: 'string', description: 'Jeden z: ' + K.PLAN_STATUSES.join(', ') + '. U nadřízeného úkolu se dopočítává z podúkolů.', examples: K.PLAN_STATUSES },
          description: { type: 'string', description: 'Markdown.' },
          predecessorId: { type: ['string', 'null'], description: 'Id předcházejícího úkolu plánu.' },
          collapsed: { type: 'boolean' },
          linkedEntities: { type: 'array', items: ref('entityId') },
          _wbs: { type: 'string', description: 'Dopočítané číslo WBS ("1.2.3"); aplikace ho přepisuje.' }
        },
        additionalProperties: true
      },
      trackerHistoryItem: {
        type: 'object',
        required: ['ts', 'newValue'],
        properties: {
          ts: ref('isoDateTime'),
          oldValue: { type: ['number', 'null'] },
          newValue: { type: 'number' },
          delta: { type: 'number' },
          note: { type: 'string' }
        },
        additionalProperties: true
      },
      ttEntry: {
        type: 'object',
        required: ['id', 'start', 'end'],
        properties: { id: { type: 'string', description: '"tte-<uuid>".' }, start: ref('isoDateTime'), end: ref('isoDateTime') },
        additionalProperties: true
      },
      journalEntry: {
        type: 'object',
        required: ['id', 'date', 'text'],
        properties: { id: { type: 'string' }, date: ref('isoDateTime'), text: { allOf: [ref('markdownText')] } },
        additionalProperties: true
      },
      hiddenObject: {
        title: 'Skrytý objekt (obj_*)',
        type: 'object',
        required: ['name', 'content'],
        properties: { name: { type: 'string', description: 'Název souboru, např. "data.json".' }, content: { type: 'string' } },
        additionalProperties: true
      },

      // ------------------------------------------------------------ další druhy souborů
      exportPayload: {
        title: 'Export části dat (pim-export)',
        type: 'object',
        required: ['format', 'version', 'db'],
        description: 'Přenos entit mezi bázemi PIM (dialog Export/Import). Entity jsou očištěné: přílohy jen {id, name, type, size, added_at, storage} (github → "pending"), vazby mimo export odstraněné. V ZIP variantě nesou přílohy _zipPath.',
        properties: {
          format: { const: 'pim-export' },
          version: { type: 'integer', maximum: K.EXPORT_FORMAT_VERSION, description: 'Verze formátu exportu (' + K.EXPORT_FORMAT_VERSION + ').' },
          schemaVersion: { type: 'integer' },
          exportedAt: ref('isoDateTime'),
          scope: { enum: ['full', 'selected', 'tags', 'view'] },
          exportTags: { type: 'array', items: ref('tag') },
          options: {
            type: 'object', properties: {
              sKomentari: { type: 'boolean' }, sSledovanimCasu: { type: 'boolean' }, sOstatnimiTagy: { type: 'boolean' },
              shoda: { enum: ['all', 'any'], description: 'Export podle tagů: musí mít všechny (all), nebo stačí kterýkoli (any).' },
              tagy: { type: 'array', items: ref('tag'), description: 'Tagy ponechané v exportu (výběr „Tagy v exportu"); ostatní se z entit odebraly.' }
            }
          },
          db: {
            type: 'object', required: ['entities'],
            properties: {
              title: { type: ['string', 'null'] }, description: { type: ['string', 'null'] },
              entities: { type: 'array', items: ref('entity') },
              tags: { type: 'array', items: ref('tag') },
              savedViews: { type: 'array', items: ref('savedView') },
              customTemplates: { type: 'array', items: ref('template') },
              customAspects: { type: 'array', items: ref('customAspect') }
            },
            additionalProperties: true
          }
        },
        additionalProperties: true
      },
      entityVersion: {
        title: 'Uložená verze entity (pim-entity-version)',
        type: 'object',
        required: ['format', 'entity'],
        properties: {
          format: { const: 'pim-entity-version' },
          version: { const: 1 },
          savedAt: ref('isoDateTime'),
          entity: {
            description: 'Snímek entity; místo attachments má attachments_summary [{name, type, size}].',
            allOf: [ref('entity')],
            properties: {
              attachments_summary: {
                type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, type: { type: 'string' }, size: { type: 'integer' } } }
              }
            }
          }
        },
        additionalProperties: true
      }
    }
  };
}

export function serializuj(schema) { return JSON.stringify(schema, null, 2) + '\n'; }

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const K = await nactiKonstanty();
  writeFileSync(CESTA_SCHEMATU, serializuj(sestavSchema(K)));
  console.log('Zapsáno: ' + CESTA_SCHEMATU);
}
