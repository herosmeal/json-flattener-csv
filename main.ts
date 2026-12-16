// Flatten a JSON array of objects into a dotted-column CSV table.
// Approach: intern column names once, then emit rows by index.
//
// Reads the one .in file in the input directory (MAKEFUN_INPUT_DIR, else
// /input) and writes the matching .out file in the output directory
// (MAKEFUN_OUTPUT_DIR, else /output).
//
// Design, for speed on inputs up to 4 MiB:
// - JSON.parse does the parsing; a hand-written scanner over the text or
//   the bytes measured slower than the native parser plus this walk.
// - One recursive walk flattens every row into (column index, cell text)
//   pairs. Column names are interned in a null-prototype object, so keys
//   like __proto__ or constructor are ordinary names, and each row stores
//   small integer indexes instead of name strings.
// - Dotted names repeat across rows, so joining a prefix and a key is
//   cached per prefix, and a leaf's column index is cached per
//   (prefix, key). Deep chains then reuse the same name strings instead
//   of rebuilding and re-hashing longer ones for every row.
// - Cells are converted during the walk. Only strings and header names
//   need a quoting check: numbers, booleans and null never contain a
//   comma, quote or line break, and an array's compact JSON needs quotes
//   exactly when it holds a comma or a quote, which is always so for two
//   or more items and never for an empty array or a single
//   number/boolean/null; a single string, object or nested array (such
//   as [[]] or [{}], whose text needs no quotes) is checked directly.
// - After the walk, column names sort with JavaScript's default string
//   order and a permutation maps first-seen indexes to sorted positions.
//   Rows are written through one reused cells array: fill the row's
//   cells, join, then clear just those slots.

const fs = require('node:fs');

const inputDir = (process.env.MAKEFUN_INPUT_DIR || '/input').replace(/\/$/, '');
const outputDir = (process.env.MAKEFUN_OUTPUT_DIR || '/output').replace(/\/$/, '');

let inputName = '';
for (const name of fs.readdirSync(inputDir)) {
  if (name.endsWith('.in')) { inputName = name; break; }
}
const data = JSON.parse(fs.readFileSync(inputDir + '/' + inputName, 'utf8'));

const NEEDS_QUOTES = /[",\r\n]/;
function quoteField(s) {
  return NEEDS_QUOTES.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function cellText(v) {
  const t = typeof v;
  if (t === 'string') return quoteField(v);
  if (t === 'number') return '' + v;
  if (t === 'boolean') return v ? 'true' : 'false';
  if (v === null) return '';
  // An array: compact JSON, kept whole as one cell.
  const s = JSON.stringify(v);
  if (v.length === 0) return s;
  if (v.length === 1) {
    const e = v[0];
    if (e === null || (typeof e !== 'object' && typeof e !== 'string')) return s;
    return quoteField(s);
  }
  return '"' + s.replace(/"/g, '""') + '"';
}

const columnIndex = Object.create(null); // column name -> first-seen index
const columnNames = [];
const nameCache = Object.create(null); // prefix -> { key -> prefix + '.' + key }
const leafCache = Object.create(null); // prefix -> { key -> column index }
const rows = new Array(data.length);

function dottedName(prefix, key) {
  if (!prefix) return key;
  let sub = nameCache[prefix];
  if (sub === undefined) sub = nameCache[prefix] = Object.create(null);
  let name = sub[key];
  if (name === undefined) name = sub[key] = prefix + '.' + key;
  return name;
}

function walk(obj, prefix, row) {
  for (const key in obj) {
    const v = obj[key];
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      walk(v, dottedName(prefix, key), row);
    } else {
      let sub = leafCache[prefix];
      if (sub === undefined) sub = leafCache[prefix] = Object.create(null);
      let idx = sub[key];
      if (idx === undefined) {
        const name = dottedName(prefix, key);
        idx = columnIndex[name];
        if (idx === undefined) {
          idx = columnNames.length;
          columnIndex[name] = idx;
          columnNames.push(name);
        }
        sub[key] = idx;
      }
      row.push(idx, cellText(v));
    }
  }
}

for (let r = 0; r < data.length; r++) {
  const row = [];
  rows[r] = row;
  walk(data[r], '', row);
}

const sortedNames = columnNames.slice().sort();
const sortedPos = new Int32Array(columnNames.length);
for (let i = 0; i < sortedNames.length; i++) {
  sortedPos[columnIndex[sortedNames[i]]] = i;
}

let out = sortedNames.map(quoteField).join(',') + '\n';
const cells = new Array(sortedNames.length).fill('');
for (let r = 0; r < rows.length; r++) {
  const row = rows[r];
  for (let i = 0; i < row.length; i += 2) cells[sortedPos[row[i]]] = row[i + 1];
  out += cells.join(',') + '\n';
  for (let i = 0; i < row.length; i += 2) cells[sortedPos[row[i]]] = '';
}

fs.writeFileSync(outputDir + '/' + inputName.slice(0, -3) + '.out', out);
