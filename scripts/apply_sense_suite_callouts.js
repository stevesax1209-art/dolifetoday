// scripts/apply_sense_suite_callouts.js
// Idempotently adds a "Sense Suite" callout to related dolifetoday.com pages
// so the Sense Suite pages are reachable from the content people already read.
//
// Run: node scripts/apply_sense_suite_callouts.js

const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const MARK = 'data-sense-suite-callout';
const CSS = '<link rel="stylesheet" href="/css/sense-suite.css">';

const toolLinks = 'Sense Suite has four of them: a <a href="/parkinsons-voice-test">voice check</a>, a <a href="/parkinsons-walking-test">walking and movement check</a>, a <a href="/parkinsons-finger-tapping-test">finger-tapping check</a> and a <a href="/parkinsons-memory-thinking-check">memory and thinking check</a>.';

const callout = (id, kicker, title, body) => `<aside class="ss-callout" ${MARK}="${id}">
              <span class="ss-callout-kicker">${kicker}</span>
              <h3>${title}</h3>
              <p>${body}</p>
              <a href="/sense-suite" class="btn btn-primary btn-sm">See how Sense Suite works</a>
            </aside>

`;

const PAGES = [
  {
    file: 'parkinsons-symptom-tracker.html',
    before: '<h2 id="helpful-resources">',
    html: callout('symptom-tracker', 'Go a step further', 'Measure it, don’t just log it',
      `Your symptom log tells you how you felt. Sense Suite adds numbers: short check-ins on your phone, compared with your own baseline, so you can see what’s really changing. ${toolLinks}`),
  },
  {
    file: 'symptoms.html',
    before: '<h2 id="continue-exploring">',
    html: callout('symptoms', 'Track it at home', 'Keep an eye on your own symptoms',
      `Many changes on this page, like a softer voice, slower walking, slower tapping or harder focus, can be tracked at home with short phone check-ins compared with your own baseline. ${toolLinks} It’s personal tracking, not a diagnosis.`),
  },
  {
    file: 'newly-diagnosed.html',
    before: '<!-- SECTION 4 -->',
    html: callout('newly-diagnosed', 'Set your baseline early', 'Record where you are today',
      `A few minutes on your phone can capture your voice, walking, finger tapping and thinking as they are now. Later, Sense Suite shows what has changed, which is useful to bring to your neurologist. It’s free in The Club.`),
  },
  {
    file: 'living-with-parkinsons-guide.html',
    before: '<!-- END OF SYMPTOMS INSERTION -->',
    html: callout('living-guide', 'Track symptoms at home', 'Know your personal baseline',
      `Symptoms change slowly and are hard to judge from memory. Sense Suite gives you short, repeatable check-ins on your phone and compares each one with your own usual range. ${toolLinks}`),
  },
  {
    file: 'early-signs-of-parkinsons.html',
    before: '<!-- ABOUT DLT -->',
    wrap: true,
    html: callout('early-signs', 'Already diagnosed?', 'Track changes at home',
      `Sense Suite isn’t a way to find out whether you have Parkinson’s. Only a clinician can diagnose it. If you have been diagnosed, Sense Suite helps you keep track of your own voice, walking, finger tapping and thinking over time.`),
  },
];

for (const p of PAGES) {
  const file = path.join(PUBLIC_DIR, p.file);
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes(MARK)) { console.log('already present:', p.file); continue; }
  const at = html.indexOf(p.before);
  if (at === -1) { console.warn('ANCHOR NOT FOUND:', p.file); continue; }
  const block = p.wrap
    ? `<section ${MARK}-wrap><div class="container">\n            ${p.html}</div></section>\n\n    `
    : p.html + '            ';
  html = html.slice(0, at) + block + html.slice(at);
  if (!html.includes(CSS)) html = html.replace('</head>', `  ${CSS}\n</head>`);
  fs.writeFileSync(file, html, 'utf8');
  console.log('added:', p.file);
}
