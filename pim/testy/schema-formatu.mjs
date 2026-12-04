// SCHÉMA FORMÁTU — pim/pim-format.scheme odpovídá aplikaci.
//
// Schéma popisuje soubor pim.json pro ostatní aplikace i pro AI. Katalog aspektů,
// typů vazeb a výčtů v něm generuje pim/generuj-schema.mjs přímo z konstant
// aplikace. Kdyby se v aplikaci přidal aspekt nebo pole a schéma se nepřegenerovalo,
// popisovalo by jiný formát, než jaký aplikace zapisuje — a nikdo by si toho nevšiml.
import { readFileSync } from 'node:fs';
import { novySoucet, ok, nadpis, uzavri } from './lib.mjs';
import { nactiKonstanty, sestavSchema, serializuj, CESTA_SCHEMATU } from '../generuj-schema.mjs';

const s = novySoucet('Schéma formátu');

nadpis('Soubor');
const text = readFileSync(CESTA_SCHEMATU, 'utf8');
let schema = null;
try { schema = JSON.parse(text); } catch (e) { /* níže */ }
ok(s, !!schema, 'pim-format.scheme je platný JSON');

nadpis('Shoda s aplikací');
const K = await nactiKonstanty();
const cekane = serializuj(sestavSchema(K));
ok(s, text === cekane, 'uložené schéma odpovídá generátoru (jinak spusť node pim/generuj-schema.mjs)');
const vKatalogu = (schema.$defs.builtinAspectKey.anyOf || []).map(a => a.const).sort();
ok(s, JSON.stringify(vKatalogu) === JSON.stringify(Object.keys(K.ASPECTS).sort()), 'katalog obsahuje všechny vestavěné aspekty', vKatalogu.length);
const vazby = schema.$defs.relationType.anyOf.map(a => a.const).sort();
ok(s, JSON.stringify(vazby) === JSON.stringify(Object.keys(K.RELATION_TYPES).sort()), 'výčet typů vazeb odpovídá RELATION_TYPES');

nadpis('Odkazy uvnitř schématu');
const chybne = [];
(function projdi(u) {
  if (Array.isArray(u)) { u.forEach(projdi); return; }
  if (!u || typeof u !== 'object') return;
  if (typeof u.$ref === 'string') {
    const m = u.$ref.match(/^#\/\$defs\/(.+)$/);
    if (!m || !schema.$defs[m[1]]) chybne.push(u.$ref);
  }
  Object.values(u).forEach(projdi);
})(schema);
ok(s, chybne.length === 0, 'každý $ref míří na existující definici', chybne);

uzavri(s);
