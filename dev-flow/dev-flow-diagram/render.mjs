#!/usr/bin/env node
/* Render a flow-data.js file into the interactive flow diagram page.

   node render.mjs <flow-data.js> <out.html>

   Checks the data first: every step the chart draws exists, every step has a layer, title and steps, phases match
   their markers, and every Q&A link points at a real step. Errors stop the render; warnings are printed. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const [dataPath, outPath] = process.argv.slice(2);
if (!dataPath || !outPath) {
  console.error("usage: node render.mjs <flow-data.js> <out.html>");
  process.exit(2);
}

const template = fs.readFileSync(path.join(here, "template.html"), "utf8");
const data = fs.readFileSync(dataPath, "utf8");
const helpers = template.match(/\/\* -{10} flow helpers[^\n]*\n([\s\S]*?)<\/script>/)[1];

let d;
try {
  d = vm.runInNewContext(
    `${helpers}\n${data}\n;({META,LAYER_DEF,BADGE,N,PHASES,FLOW,TOPICS,QA})`,
    {},
    { filename: dataPath },
  );
} catch (e) {
  console.error(`✕ ${dataPath} does not run: ${e.message}`);
  console.error("  It must define META, LAYER_DEF, BADGE, N, PHASES, FLOW, TOPICS and QA with const.");
  process.exit(1);
}

const errors = [];
const warns = [];
const ids = new Set(Object.keys(d.N));
const used = new Map();

if (!d.META?.title) errors.push("META.title is missing");
for (const [b] of d.META?.keys || []) if (!d.BADGE[b]) errors.push(`META.keys uses unknown badge "${b}"`);
for (const [id, s] of Object.entries(d.N)) {
  if (s.n == null || !s.t) errors.push(`N.${id}: needs n and t`);
  if (!d.LAYER_DEF[s.l]) errors.push(`N.${id}: layer "${s.l}" is not in LAYER_DEF`);
  if (!Array.isArray(s.steps)) errors.push(`N.${id}: steps must be an array`);
  if (s.b && !d.BADGE[s.b]) errors.push(`N.${id}: badge "${s.b}" is not in BADGE`);
  if (s.io && s.io.length !== 2) errors.push(`N.${id}: io must be [in, out]`);
}

const marks = [];
const walk = (items, where) => {
  if (!Array.isArray(items)) return errors.push(`${where}: expected a list of items`);
  for (const it of items) {
    if (it.k === "n" || it.k === "d") {
      if (!ids.has(it.id)) errors.push(`${where}: step "${it.id}" is drawn but not defined in N`);
      used.set(it.id, (used.get(it.id) || 0) + 1);
    }
    if (it.k === "h") marks.push(it.id);
    if (it.k === "d") it.br.forEach((l, i) => walk(l.items, `${where} > ${it.id} branch ${i + 1}`));
    if (it.k === "p") it.lanes.forEach((l, i) => walk(l.items, `${where} > "${it.label}" lane ${i + 1}`));
  }
};
walk(d.FLOW, "FLOW");

const phaseIds = d.PHASES.map((p) => p[0]);
if (phaseIds.join() !== marks.join()) errors.push(`PHASES [${phaseIds}] must match the mk() markers in FLOW [${marks}]`);
for (const id of ids) if (!used.has(id)) warns.push(`N.${id} is defined but never drawn in FLOW`);
for (const [id, c] of used) if (c > 1) warns.push(`${id} is drawn ${c} times`);
d.QA.forEach((q, i) => {
  if (!d.TOPICS[q.topic]) errors.push(`QA[${i}]: topic "${q.topic}" is not in TOPICS`);
  for (const s of q.steps || []) if (!ids.has(s)) errors.push(`QA[${i}]: step "${s}" is not in N`);
});

warns.forEach((w) => console.warn(`! ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`✕ ${e}`));
  process.exit(1);
}

const html = template
  .replace("<title>Flow</title>", `<title>${d.META.title.replace(/</g, "&lt;")}</title>`)
  .replace("/*@@DATA@@*/", () => data.replace(/<\/script/gi, "<\\/script"));
fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
fs.writeFileSync(outPath, html);
console.log(`✓ ${outPath}: ${ids.size} steps, ${d.PHASES.length} phases, ${d.QA.length} questions`);
