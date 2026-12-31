// Final hand-authored turtle (wispy, symmetric-ish) + a simple pyramid.
// Height map: 15 cols x 8 rows, heights 0..5.
function sym(left8) { return left8.concat(left8.slice(0, 7).reverse()); }

const TURTLE = [
  '000000111000000',
  '000012232100000',
  '001233333321000',
  '232344444433210',
  '132344444433210',
  '001233333321000',
  '000012232100000',
  '000000111000000',
].map((s) => s.split('').map(Number));

// Simple nested-rectangle pyramid (centered col 7), for a 2nd classic-shape option.
function pyramid() {
  const g = [];
  for (let y = 0; y < 8; y++) {
    const row = [];
    for (let x = 0; x < 15; x++) {
      const dx = Math.abs(x - 7);
      const dy = Math.abs(y - 3.5) * 2;
      row.push(Math.max(0, 5 - dx - dy));
    }
    g.push(row);
  }
  return g;
}

function cells(g) { // list of [x,y,z] for z<height
  const out = [];
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++)
    for (let z = 0; z < g[y][x]; z++) out.push([x, y, z]);
  return out;
}
function layers(g) {
  const m = Math.max(...g.flat()); const c = [];
  for (let z = 0; z < m; z++) { let n = 0; g.forEach(r => r.forEach(h => { if (h > z) n++; })); c.push(n); }
  return c;
}
function dump(name, g) {
  const t = cells(g).length;
  console.log(name, 'cells', t, 'layers', layers(g).join(' '));
  g.forEach((r) => console.log('  ' + r.map((h) => h || '.').join('')));
}

dump('turtle', TURTLE);
console.log();
dump('pyramid', pyramid());
