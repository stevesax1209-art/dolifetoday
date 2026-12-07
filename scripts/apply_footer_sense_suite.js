// scripts/apply_footer_sense_suite.js
// Idempotently add a "Sense Suite" link after "The Club" in every page's
// "The DLT Platform" footer column.
//
// Run: node scripts/apply_footer_sense_suite.js

const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const ANCHOR = /(\s*)<li><a href="\/theclub">The Club<\/a><\/li>/;
const LINK = '<li><a href="/sense-suite">Sense Suite</a></li>';

let changed = 0;
let already = 0;
let noAnchor = 0;

for (const name of fs.readdirSync(PUBLIC_DIR).filter((n) => n.endsWith('.html'))) {
  const file = path.join(PUBLIC_DIR, name);
  const before = fs.readFileSync(file, 'utf8');
  const footerAt = before.indexOf('<footer');
  if (footerAt === -1) { noAnchor++; continue; }
  const footer = before.slice(footerAt);
  if (footer.includes(LINK)) { already++; continue; }
  const m = footer.match(ANCHOR);
  if (!m) { noAnchor++; continue; }
  const indent = m[1] || '\n            ';
  const after = before.slice(0, footerAt) + footer.replace(ANCHOR, `${m[0]}${indent}${LINK}`);
  fs.writeFileSync(file, after, 'utf8');
  changed++;
}

console.log(`Changed: ${changed}`);
console.log(`Already present: ${already}`);
console.log(`No footer anchor: ${noAnchor}`);
