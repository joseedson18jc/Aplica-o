// Checks the data in network-graph.html. Run: node network-graph.check.js [file]
'use strict';
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, 'network-graph.html'), page = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), problems = [];
const bad = (where, why) => problems.push(`${where}: ${why}`);
/* A browser ends the block at the first closing tag. If it holds or is followed by text, it was inside a value. */
const block = id => { const m = new RegExp(`<script type="[^"]+" id="${id}">\\n?([\\s\\S]*?)</script(?=[\\s/>])([^>]*)>\\s*(<(?!/script)|$)?`, 'i').exec(page); if (!m) bad(id, 'block not found'); else if (m[2].trim() || m[3] === undefined) bad(id, 'a value contains </script'); return m ? m[1] : ''; };
const lines = id => block(id).split('\n').map((text, i) => ({ text: text.trim(), at: `${id} line ${i + 1}` })).filter(l => l.text);

const TYPES = ['nx', 'prod', 'geo', 'mql', 'sec', 'bank', 'case'], REGIONS = ['', 'br', 'cn', 'ex', 'pa'];   // public kinds only
const nodes = new Map(), linked = new Set(), seen = new Set();

for (const { text, at } of lines('nodes')) {
  const f = text.split('|'), [id, type, region = '', name] = f;
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)) bad(at, `“${id}” is not a valid id`);
  if (nodes.has(id)) bad(at, `the id “${id}” is used twice`);
  if (!TYPES.includes(type)) bad(at, `the type “${type}” does not belong in this public file`);
  if (!REGIONS.includes(region)) bad(at, `unknown region “${region}”`);
  if (!name) bad(at, 'the name is missing');
  if (!f[5]) bad(at, 'the about text is missing');
  /* A | inside a value moves the rest of the line one column on, so these two also catch that */
  if ((f[6] || '').length > 3) bad(at, `the sign “${f[6]}” has more than 3 characters, or there is a | inside a value before it`);
  if (!/^[a-z0-9 -]*$/.test(f[8] || '')) bad(at, `the tags “${f[8]}” may only have a-z, 0-9 and hyphens, or there is a | inside a value before them`);
  if (f.length > 11) bad(at, 'too many columns, or a | inside a value');
  if (f[7] && !Number.isFinite(+f[7])) bad(at, `the size “${f[7]}” is not a number, or there is a | inside a value before it`);
  for (const pair of (f[9] || '').split(';').filter(Boolean)) if (!/^[^=]+=.+$/.test(pair)) bad(at, `the fact “${pair}” is not Label=Value`);
  nodes.set(id, name);
}
for (const { text, at } of lines('links')) {
  const m = /^([^>|]+)>([^|]+)\|([^|]+)$/.exec(text); if (!m) { bad(at, 'not in the form from>to|label'); continue; }
  for (const id of [m[1], m[2]]) nodes.has(id) ? linked.add(id) : bad(at, `there is no node “${id}”`);
  if (m[1] === m[2]) bad(at, 'a node links to itself');
  if (seen.has(text)) bad(at, 'this link is listed twice'); seen.add(text);
}
for (const [id, name] of nodes) if (!linked.has(id)) bad('nodes', `${name} (${id}) has no link`);
for (const { text, at } of lines('more-info')) {
  const [id, heading, fact, date = '', link = '', lang = '', extra] = text.split('|');
  if (!nodes.has(id)) bad(at, `there is no node “${id}”`);
  if (!heading || !fact) bad(at, 'needs a heading and a fact');
  if (date && !/^(\d\d\/)?\d{4}$/.test(date)) bad(at, `write the date “${date}” as MM/YYYY or YYYY`);
  if (link && !/^https:\/\/[^\s]+$/.test(link)) bad(at, 'the source is not an https link');
  if (lang && !/^[a-z]{2}$/.test(lang)) bad(at, `“${lang}” is not a language code`);
  if (extra !== undefined) bad(at, 'too many columns, or a | inside a value');
}
try {
  const steps = JSON.parse(block('steps')); if (!steps.some(s => s.ask?.length)) bad('steps', 'no step has an ask list, so no questions would stay on screen');
  for (const [i, s] of steps.entries()) {
    if (!s.title || !Array.isArray(s.text)) bad(`guide step ${i + 1}`, 'needs a title and text');
    if (s.ask) for (const t of [s.title3, s.text3, ...s.ask.flatMap(a => [a.q, a.why])]) if (!['en', 'zh', 'pt'].every(l => t?.[l]?.trim())) bad(`guide step ${i + 1}`, `“${t?.en || 'a question'}” needs en, zh and pt`);
    for (const x of [s, ...(s.ask || [])]) if (x.open && x.open !== 'top' && !nodes.has(x.open)) bad(`guide step ${i + 1}`, `opens “${x.open}”, which does not exist`);
  }
} catch (e) { bad('steps', 'not valid JSON: ' + e.message); }

for (const id of ['nodes', 'links', 'more-info', 'steps']) for (const { text, at } of lines(id)) {
  if (/\bICPs?\b/.test(text)) bad(at, 'write MQL, not ICP');
  if (/[^\s|@]+@[^\s|@]+\.\w{2,}/.test(text)) bad(at, 'contains an email address');
  if (/\+\d[\d\s().-]{8,}\d|\(\d{2}\)\s?\d{4,5}-?\d{4}/.test(text)) bad(at, 'contains a phone number');
}
if (problems.length) { console.error(problems.join('\n') + `\n${problems.length} to fix`); process.exit(1); }
console.log(`OK: ${nodes.size} nodes, ${seen.size} links, ${lines('more-info').length} details`);
