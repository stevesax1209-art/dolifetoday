// scripts/build_sense_suite_pages.js
// Builds the Sense Suite explainer page and its four tool pages from the
// content below, reusing the site header/footer already in sense-suite.html.
// Every claim here was checked against the live tools in
// parkinsons-community/public/sense-v3 â€” re-check before changing copy.
//
// Run: node scripts/build_sense_suite_pages.js   (then apply_canonical_nav.js)

const fs = require('fs');
const path = require('path');

const PUBLIC = path.resolve(__dirname, '..', 'public');
const SITE = 'https://dolifetoday.com';
const CLUB = 'https://club.dolifetoday.com/';

// â”€â”€ Shared chrome from the existing page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const source = fs.readFileSync(path.join(PUBLIC, 'sense-suite.html'), 'utf8');
const bodyStart = source.slice(source.indexOf('<body'), source.indexOf('<main'));
const bodyEnd = source.slice(source.indexOf('</main>') + '</main>'.length)
  .replace(/<script>\s*document\.querySelectorAll\('\[data-ss-cta\]'\)[\s\S]*?<\/script>\s*/, '');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const TOOLS = [
  { slug: 'parkinsons-voice-test', name: 'VoiceSense', label: 'Voice check', img: 'voicesense-task.jpg', blurb: 'Voice strength, sustained â€œahhhâ€, pitch variation, speaking rate, pauses and voice stability. About 3 minutes.' },
  { slug: 'parkinsons-walking-test', name: 'MoveSense', label: 'Walking & movement check', img: 'movesense-task.jpg', blurb: 'Sit-to-stand, walking pace, step consistency, turning and movement smoothness, using your phoneâ€™s motion sensors. About 3â€“5 minutes.' },
  { slug: 'parkinsons-finger-tapping-test', name: 'MotorSense', label: 'Finger-tapping check', img: 'motorsense-intro.jpg', blurb: 'Tap speed and rhythm, alternating taps, target accuracy and spiral tracing on your touchscreen. About 3 minutes.' },
  { slug: 'parkinsons-memory-thinking-check', name: 'MindSense', label: 'Memory & thinking check', img: 'mindsense-intro.jpg', blurb: 'Attention, response speed, working memory, mental flexibility and sequence recall. About 4â€“5 minutes.' },
];

const DISCLAIMER = 'Sense Suite measurements are patient-generated and for personal tracking only. Sense Suite is not a medical device and does not diagnose, treat or monitor any condition. Results can be affected by phone placement, time since medication, sleep and other factors. Talk with your care team about any change that worries you.';

function page({ file, slug, title, description, ogImage, crumbs, schema, main }) {
  const url = `${SITE}/${slug}`;
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE}${c.href}` })),
  };
  const ld = [breadcrumb, ...schema].map((o) => `  <script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`).join('\n');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">

  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="Doing Life Today">
  <meta property="og:image" content="${SITE}/Images/sense-suite/${ogImage}">
  <meta name="twitter:card" content="summary">

${ld}

  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/style.css">
  <link rel="stylesheet" href="/css/sense-suite.css">

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-K3LZZWBTWT"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-K3LZZWBTWT');
  </script>
  <script src="/js/meta-pixel.js"></script>
</head>

${bodyStart}<main id="main-content">
${main}
  </main>
${bodyEnd.replace('</body>', `  <script>
    document.querySelectorAll('[data-ss-cta]').forEach(function (a) {
      a.addEventListener('click', function () {
        if (typeof gtag === 'function') gtag('event', 'sense_suite_landing_cta', { cta: a.getAttribute('data-ss-cta'), page: ${JSON.stringify(slug)} });
      });
    });
  </script>
</body>`)}`;
  fs.writeFileSync(path.join(PUBLIC, file), html, 'utf8');
  console.log('wrote', file, `(${strip(main).split(' ').length} words)`);
}

const faqSchema = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })),
});
const faqHtml = (faqs) => faqs.map(([q, a]) => `        <details><summary>${q}</summary><p>${a}</p></details>`).join('\n');
const shot = (img, alt, caption) => `<figure class="ss-shot"><img src="/Images/sense-suite/${img}" alt="${esc(alt)}" width="412" height="839" loading="lazy"><figcaption>${caption}</figcaption></figure>`;
const startButtons = (cta) => `<div class="ss-actions">
          <a href="${CLUB}" class="btn btn-primary" data-ss-cta="${cta}-start">Start free in The Club</a>
          <a href="/sense-suite#plans" class="btn btn-outline-primary" data-ss-cta="${cta}-plans">See plans</a>
        </div>`;

function relatedTools(exceptSlug) {
  const cards = TOOLS.filter((t) => t.slug !== exceptSlug).map((t) => `          <div class="ss-card"><span class="ss-tag">${t.name}</span><h3>${t.label}</h3><p>${t.blurb}</p><p><a class="ss-more" href="/${t.slug}">How the ${t.label.toLowerCase()} works</a></p></div>`).join('\n');
  return `    <section class="ss-section">
      <div class="container">
        <h2>The rest of Sense Suite</h2>
        <p class="ss-sub">Four short check-ins, one personal baseline. Use one or all of them. <a href="/sense-suite">See how Sense Suite works</a>.</p>
        <div class="ss-grid">
${cards}
        </div>
      </div>
    </section>`;
}

function closing(cta) {
  return `    <section class="ss-section ss-cta-band">
      <div class="container">
        <h2>Start your baseline today</h2>
        <p>Sense Suite is free for every member of The Club, the Parkinsonâ€™s community built by Bryce Perry, who lives with Parkinsonâ€™s. Join, open Sense Suite on your phone, and do your first check-in in a few minutes.</p>
        ${startButtons(cta)}
      </div>
    </section>

    <section class="ss-section">
      <div class="container">
        <p class="ss-disclaimer">${DISCLAIMER}</p>
      </div>
    </section>`;
}

function toolHero({ tool, h1, lead, trust, images }) {
  return `    <section class="ss-hero">
      <div class="container">
        <nav class="ss-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> â€º <a href="/sense-suite">Sense Suite</a> â€º ${tool.label}</nav>
        <div class="ss-hero-grid">
          <div>
            <div class="ss-pill">Sense Suite Â· ${tool.name}</div>
            <h1>${h1}</h1>
            <p class="ss-lead">${lead}</p>
            ${startButtons(tool.name.toLowerCase())}
            <ul class="ss-trust">${trust.map((t) => `<li>${t}</li>`).join('')}</ul>
          </div>
          <div class="ss-shots">${images}</div>
        </div>
      </div>
    </section>`;
}

function measuresTable(rows) {
  return `<div class="ss-table-wrap"><table class="ss-measures">
          <thead><tr><th scope="col">Measure</th><th scope="col">What it shows</th></tr></thead>
          <tbody>
${rows.map(([m, d]) => `            <tr><td>${m}</td><td>${d}</td></tr>`).join('\n')}
          </tbody>
        </table></div>`;
}

function toolPage(t) {
  const tool = TOOLS.find((x) => x.slug === t.slug);
  page({
    file: `${t.slug}.html`,
    slug: t.slug,
    title: t.title,
    description: t.description,
    ogImage: tool.img,
    crumbs: [{ name: 'Home', href: '/' }, { name: 'Sense Suite', href: '/sense-suite' }, { name: tool.label, href: `/${t.slug}` }],
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: t.title,
        url: `${SITE}/${t.slug}`,
        description: t.description,
        about: { '@type': 'MedicalCondition', name: "Parkinson's disease" },
        isPartOf: { '@type': 'WebSite', name: 'Doing Life Today', url: SITE },
        primaryImageOfPage: `${SITE}/Images/sense-suite/${tool.img}`,
      },
      faqSchema(t.faqs),
    ],
    main: `
${toolHero({ tool, h1: t.h1, lead: t.lead, trust: t.trust, images: t.heroImages })}

    <section class="ss-section">
      <div class="container ss-prose">
        <h2>${t.whyTitle}</h2>
${t.why}
      </div>
    </section>

    <section class="ss-section" id="how">
      <div class="container">
        <h2>How the ${tool.label.toLowerCase()} works</h2>
        <p class="ss-sub">${t.howIntro}</p>
        <div class="ss-split">
          <ol class="ss-steps">
${t.steps.map(([h, p]) => `            <li><strong>${h}</strong>${p}</li>`).join('\n')}
          </ol>
          <div class="ss-shots">${t.howImage}</div>
        </div>
${t.callout || ''}
      </div>
    </section>

    <section class="ss-section">
      <div class="container">
        <h2>What ${tool.name} measures</h2>
        <p class="ss-sub">${t.measuresIntro}</p>
        ${measuresTable(t.measures)}
      </div>
    </section>

    <section class="ss-section">
      <div class="container ss-prose">
        <h2>Tips for results you can compare</h2>
        <ul>
${t.tips.map((x) => `          <li>${x}</li>`).join('\n')}
        </ul>
        <p>After three sessions ${tool.name} knows your usual range. Each later check-in is compared with that range and labelled as within your usual range, a small change, or a meaningful change, based on how much your own results normally vary. <a href="/sense-suite#numbers">More on what the numbers mean</a>.</p>
      </div>
    </section>

    <section class="ss-section ss-faq">
      <div class="container" style="max-width: 860px;">
        <h2>Questions about ${tool.name}</h2>
${faqHtml(t.faqs)}
      </div>
    </section>

${relatedTools(t.slug)}

${closing(tool.name.toLowerCase())}
`,
  });
}

// â”€â”€ Tool pages â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

toolPage({
  slug: 'parkinsons-voice-test',
  title: "At-Home Parkinson's Voice Check | VoiceSense | Doing Life Today",
  description: "Track Parkinson's voice changes at home. VoiceSense is a 3-minute phone check of voice strength, sustained â€œahhhâ€, pitch, speaking rate and pauses, compared with your own baseline. Free in The Club.",
  h1: "An at-home voice check for Parkinsonâ€™s",
  lead: 'VoiceSense is a three-minute check-in on your phone. Hold an â€œahhhâ€, read a short passage, say a few everyday phrases, and see how your voice compares with your own usual range over time.',
  trust: ['About 3 minutes', 'Recordings never leave your phone', 'Free baseline in The Club'],
  heroImages: shot('voicesense-intro.jpg', 'VoiceSense welcome screen: six quick voice recordings from a comfortable seat, about 3 minutes', 'The VoiceSense welcome screen'),
  whyTitle: 'Why track your voice?',
  why: `        <p>Many people with Parkinsonâ€™s notice their voice changing: speaking more softly, sounding flatter, trailing off at the end of a sentence, or being asked to repeat themselves more often. These changes usually creep in slowly. Because your own voice sounds normal to you, family members often notice them before you do.</p>
        <p>A short, repeatable check-in turns â€œI think my voice is quieterâ€ into something you can see. VoiceSense doesnâ€™t compare you with anyone else. It learns your usual range from three sessions, then shows whether each later recording is in that range or drifting.</p>
        <p>Thatâ€™s useful when youâ€™re working on your voice with a speech-language pathologist, trying a new routine, or simply want something concrete to bring to your next appointment.</p>`,
  howIntro: 'Sit somewhere comfortable and quiet. Each step has a short how-to video in the app.',
  steps: [
    ['Room check', 'Stay silent for a couple of seconds so VoiceSense can measure the background sound where you are.'],
    ['Sustained â€œahhhâ€', 'Take a comfortable breath and hold â€œahhhâ€ in your normal voice for as long as you comfortably can.'],
    ['Reading passage', 'Read a short standard passage aloud at your normal voice and pace.'],
    ['Everyday phrases (optional)', 'Say three short phrases naturally, one at a time.'],
  ],
  howImage: shot('voicesense-task.jpg', 'VoiceSense room check screen with the note that recordings are processed on the device and never uploaded', 'The room check, with the on-device privacy note'),
  callout: `        <div class="ss-note"><strong>Your recordings stay on your phone.</strong> VoiceSense processes your voice on your device and never uploads the audio. Only the measurements are saved to your Club account.</div>`,
  measuresIntro: 'Six simple measures, each compared with your own usual range rather than a population average.',
  measures: [
    ['Voice Strength', 'How strong your voice is compared with your own usual range. Itâ€™s a relative score, not decibels, because every phoneâ€™s microphone is different.'],
    ['Sustained Voice', 'How long you can comfortably hold a steady â€œahhhâ€, in seconds.'],
    ['Pitch Variation', 'How much your voice naturally rises and falls, rather than staying flat.'],
    ['Speaking Rate', 'How quickly you move through the standard passage, in words per minute.'],
    ['Pause Pattern', 'How often you pause while speaking, and how long those pauses last.'],
    ['Voice Stability', 'A simplified quality score built from acoustic steadiness (jitter, shimmer and related features).'],
  ],
  tips: [
    'Use the same quiet room and the same seat each time.',
    'Hold the phone the same distance from your mouth, roughly a hand span.',
    'Speak at your comfortable everyday volume, not louder.',
    'Try to check in at a similar time of day and point in your medication schedule.',
  ],
  faqs: [
    ['Is my voice recorded and stored?', 'Your recording is processed on your phone and never uploaded. Only the resulting measurements are saved to your Club account, so they follow you to a new phone.'],
    ['Can a voice test tell me if I have Parkinsonâ€™s?', 'No. VoiceSense is for personal tracking. It compares you with your own baseline and does not diagnose Parkinsonâ€™s or any other condition.'],
    ['Why isnâ€™t Voice Strength shown in decibels?', 'Phone microphones vary a lot, so an absolute number wouldnâ€™t mean much. VoiceSense compares each session with your own usual range on the same setup instead.'],
    ['How often should I check in?', 'Do three sessions to build your baseline. On the free plan you can then retest every 30 days; Sense Suite+ removes the wait so you can check in as often as you like, for example weekly.'],
    ['Does it help with voice exercises?', 'Sense Suite+ includes guided voice practice with daily prompts. Itâ€™s wellness practice, not treatment. If youâ€™re in speech therapy, follow your therapistâ€™s plan and use VoiceSense to see your own trend.'],
  ],
});

toolPage({
  slug: 'parkinsons-walking-test',
  title: "At-Home Walking & Sit-to-Stand Check for Parkinson's | MoveSense",
  description: "Track Parkinson's walking and movement at home with MoveSense: sit-to-stand, a short walk and a turn, measured by your phone's motion sensors and compared with your own baseline. Free in The Club.",
  h1: "An at-home walking and movement check for Parkinsonâ€™s",
  lead: 'MoveSense uses the motion sensors already in your phone to measure everyday movements: getting up from a chair, a short walk, and turning around. It builds your personal baseline, then shows how each one changes over time.',
  trust: ['About 3â€“5 minutes', 'Uses your phoneâ€™s motion sensors', 'Free baseline in The Club'],
  heroImages: shot('movesense-dashboard.jpg', 'MoveSense dashboard with the safety-first note and a 0 of 3 baseline progress ring', 'Safety first, then three sessions to build your baseline'),
  whyTitle: 'Why track walking and getting up?',
  why: `        <p>Getting out of a chair, walking across a room and turning around are everyday moments where many people with Parkinsonâ€™s first notice that something is slower or harder than it used to be. Changes like shorter steps, a slower pace or turns that take more effort tend to build gradually, which makes them hard to judge from memory.</p>
        <p>Similar everyday tasks are part of many clinical movement assessments. MoveSense lets you do short versions at home, with your phone as the sensor, so you can see your own pattern between appointments instead of relying on how a single day felt.</p>`,
  howIntro: 'Youâ€™ll need a sturdy chair without arms against a wall, and a clear stretch of floor. Each step has a short how-to video in the app.',
  steps: [
    ['Choose how youâ€™ll carry your phone', 'Front pants pocket, tucked in your waistband, or held flat at your waist. Use the same method every session for a fair comparison.'],
    ['Sit-to-stand', 'Two trials of five rises from a sturdy, armless chair against a wall. Rise fully and sit at a comfortable pace.'],
    ['Short walk', 'Two trials of about 10 steps in a straight line at your comfortable pace.'],
    ['Turn and return', 'One 180Â° turn to the left and one to the right, with your phone secured at your waist.'],
    ['How did moving feel today?', 'Rate your mobility confidence from 1 to 10.'],
  ],
  howImage: shot('movesense-task.jpg', 'MoveSense chair test screen asking how you will hold your phone: in a pocket or tucked in a waistband', 'Pick one phone position and keep it'),
  callout: `        <div class="ss-safety"><strong>Safety first.</strong> Only do these tasks if a clinician or physical therapist has confirmed theyâ€™re appropriate for you. Use a sturdy chair against a wall, keep a stable surface nearby while turning and walking, ideally have someone nearby, and stop immediately if you feel unsteady.</div>`,
  measuresIntro: 'Six measures, each compared with your own usual range. You can also log falls, near-falls, freezing and walking aids as context; these arenâ€™t scored.',
  measures: [
    ['Sit-to-Stand', 'How quickly and consistently you rise from a chair, repeated several times (seconds).'],
    ['Walking Pace', 'How steady your walking speed and step timing are over a short walk (steps per minute).'],
    ['Step Consistency', 'How much your steps vary from one to the next, rather than a single average pace.'],
    ['Turning', 'How long and how smoothly you complete a standard 180Â° turn (seconds).'],
    ['Movement Smoothness', 'How steady and fluid your overall movement is, from the phoneâ€™s accelerometer and gyroscope.'],
    ['Mobility Confidence', 'Your own rating of how confident you felt moving today (out of 10).'],
  ],
  tips: [
    'Carry your phone the same way every time. Pocket, waistband and hand give different readings.',
    'Use the same chair and the same stretch of floor.',
    'If you use a cane or walker, use it as you normally would and log it, so sessions compare fairly.',
    'Try to check in at a similar time of day and point in your medication schedule.',
  ],
  faqs: [
    ['Is MoveSense safe to do on my own?', 'Only if your clinician or physical therapist agrees itâ€™s appropriate for you. Use a sturdy chair against a wall, keep something stable nearby, ideally have someone with you, and stop if you feel unsteady.'],
    ['Does it measure balance or predict falls?', 'No. MoveSense measures sit-to-stand, walking and turning. It doesnâ€™t assess balance or fall risk. You can log falls, near-falls and freezing yourself as context for your own records.'],
    ['Where should my phone be?', 'In a front pants pocket, tucked firmly in your waistband, or held flat at your waist. Any of these works, as long as you use the same one each time.'],
    ['Can I do it on a laptop?', 'No. MoveSense needs your phoneâ€™s motion sensors, so itâ€™s designed for a phone you carry while you move.'],
    ['How long does it take?', 'About 3 to 5 minutes, including two chair trials, two short walks and two turns.'],
  ],
});

toolPage({
  slug: 'parkinsons-finger-tapping-test',
  title: "Finger-Tapping Check for Parkinson's at Home | MotorSense",
  description: "A finger-tapping check for Parkinson's on your phone. MotorSense measures tap speed, rhythm, alternating taps, target accuracy and spiral tracing, compared with your own baseline. Free in The Club.",
  h1: "A finger-tapping check for Parkinsonâ€™s you can do at home",
  lead: 'MotorSense turns your touchscreen into a precise timer for fine-motor tasks: fast tapping, alternating taps, hitting moving targets and tracing a spiral. About three minutes, compared with your own usual range.',
  trust: ['About 3 minutes', 'Tests both hands', 'Free baseline in The Club'],
  heroImages: shot('motorsense-intro.jpg', 'MotorSense welcome screen: six quick fine-motor measures on your phone, about 3 minutes', 'The MotorSense welcome screen'),
  whyTitle: 'Why track finger tapping?',
  why: `        <p>Finger tapping is one of the tasks neurologists use in a Parkinsonâ€™s movement exam, watching for slowness, uneven rhythm and taps that get smaller or slower as you go. Fine-motor changes also show up in daily life: buttons, typing, handwriting, using a phone.</p>
        <p>A touchscreen can time every tap precisely. MotorSense uses that to give you a repeatable at-home check you can compare with yourself over weeks and months. It isnâ€™t the same as the exam in your neurologistâ€™s office; a screen canâ€™t see how wide your finger opens. But itâ€™s a consistent record of your own speed, rhythm and accuracy between visits.</p>`,
  howIntro: 'Sit comfortably with your phone on a stable surface or held in your other hand. Each step has a short how-to video in the app.',
  steps: [
    ['Set up', 'Choose your testing hand, how the phone is held, and which finger youâ€™ll use, and note anything unusual today.'],
    ['Single-target tap', 'Tap one button as fast as you can for 8 seconds. Three trials for each hand.'],
    ['Alternating tap', 'Tap between two targets as fast and accurately as you can. Three 10-second trials.'],
    ['Moving target hits', 'Tap 10 targets that appear in random spots on the screen. Two trials.'],
    ['Spiral trace', 'Trace a spiral outward from its centre with your finger.'],
    ['How did your hands feel today?', 'Rate your confidence with hand tasks.'],
  ],
  howImage: shot('motorsense-task.jpg', 'MotorSense setup screen choosing testing hand, phone setup and finger used', 'Record your setup so sessions compare fairly'),
  callout: `        <div class="ss-safety"><strong>Comfort first.</strong> Rest your hand naturally and stop any task that causes pain or cramping. These are quick screening tasks, not a substitute for a clinical exam.</div>`,
  measuresIntro: 'Six measures, each compared with your own usual range.',
  measures: [
    ['Tap Speed', 'How many times you can tap a single target in 8 seconds (taps per second).'],
    ['Tap Rhythm Consistency', 'How even the timing is between one tap and the next.'],
    ['Alternating Coordination', 'How quickly and accurately you can alternate taps between two targets (switches per second).'],
    ['Target Accuracy', 'How precisely you tap targets that appear in different spots on the screen (%).'],
    ['Tracing Steadiness', 'How closely you can trace a curved line with your finger.'],
    ['Movement Smoothness', 'How steady and fluid your finger movements are, rather than jerky or hesitant.'],
  ],
  tips: [
    'Use the same finger and the same hand setup each time.',
    'Keep the phone in the same place, either flat on a table or held in your other hand.',
    'Note tremor, stiffness or anything unusual when the app asks, so you can read the results in context.',
    'Try to check in at a similar time of day and point in your medication schedule.',
  ],
  faqs: [
    ['Is this the same as the tapping test my neurologist does?', 'Itâ€™s related but not the same. Your neurologist watches the size and speed of your finger movements in person. MotorSense times taps on a screen, which gives you a consistent record of speed, rhythm and accuracy at home.'],
    ['Which hand should I use?', 'MotorSense asks which hand youâ€™re testing and can test both, dominant and non-dominant. Keep the same choice from session to session.'],
    ['What if I have a tremor?', 'You can still use MotorSense. Note it in the setup questions so you can read your results in context, and stop any task that causes pain or cramping.'],
    ['Can I use a tablet or computer?', 'A phone or tablet with a touchscreen works. A laptop or desktop wonâ€™t give results that reflect your true baseline.'],
    ['Does MotorSense diagnose anything?', 'No. Itâ€™s personal tracking compared with your own baseline, not a diagnosis.'],
  ],
});

toolPage({
  slug: 'parkinsons-memory-thinking-check',
  title: "Memory & Thinking Check-In for Parkinson's | MindSense",
  description: "A short memory and thinking check-in for Parkinson's on your phone. MindSense tracks attention, response speed, working memory, mental flexibility and sequence recall against your own baseline. Free in The Club.",
  h1: "A short memory and thinking check-in for Parkinsonâ€™s",
  lead: 'Parkinsonâ€™s isnâ€™t only about movement. MindSense is a four-to-five-minute set of puzzles on your phone that tracks attention, response speed, memory and mental flexibility, compared with your own usual range.',
  trust: ['About 4â€“5 minutes', 'Compared with you, not others', 'Free baseline in The Club'],
  heroImages: shot('mindsense-intro.jpg', 'MindSense welcome screen describing the short cognitive check-ins', 'The MindSense welcome screen'),
  whyTitle: 'Why check in on thinking?',
  why: `        <p>Many people with Parkinsonâ€™s notice changes in thinking as well as movement: harder to focus, slower to respond, trouble juggling two things at once or switching between tasks. Some call it brain fog. These can come and go with sleep, stress, fatigue and medication timing.</p>
        <p>MindSense gives you a short, repeatable check-in so you can see your own pattern over time rather than relying on how one day felt. Itâ€™s about you compared with you. Itâ€™s not a dementia test and doesnâ€™t score you against anyone else.</p>`,
  howIntro: 'Find a quiet, distraction-free spot and do the tasks without help. Each step has a short how-to video in the app.',
  steps: [
    ['Attention', 'Tap the right targets while ignoring distractions. This also measures your response speed.'],
    ['Visual pattern recall', 'Watch a sequence of lit squares and repeat it. The sequence grows, and thereâ€™s usually a reverse-order round.'],
    ['Rule switching', 'Match by colour or by shape over 10 rounds. From round 7 the rule is hidden and you work it out.'],
    ['What comes next?', 'Answer three number-pattern questions.'],
    ['How clear did you feel?', 'Optionally rate your focus and clarity from 1 to 10.'],
  ],
  howImage: shot('mindsense-dashboard.jpg', 'MindSense dashboard with the note that it is personal tracking, not a diagnosis, and a 0 of 3 baseline ring', 'Personal tracking, not a diagnosis'),
  callout: '',
  measuresIntro: 'Six measures, shown with your average and observed range across your baseline sessions.',
  measures: [
    ['Attention', 'How consistently you pick the right target while ignoring distractions (out of 100).'],
    ['Response Speed', 'How quickly you respond when a target appears on screen (seconds).'],
    ['Working Memory', 'How well you hold a short visual pattern in mind and reproduce it (out of 100).'],
    ['Mental Flexibility', 'How accurately you adapt to a changing simple rule (out of 100).'],
    ['Sequence Recall', 'How accurately you recognise what comes next in a pattern (out of 100).'],
    ['Cognitive Confidence', 'Your own sense of how clear and focused you felt today (out of 10).'],
  ],
  tips: [
    'Use a quiet spot where you wonâ€™t be interrupted.',
    'Do the tasks yourself. A care partner can help you get set up, but not with the answers.',
    'Notice what else is going on (poor sleep, stress, a late dose) when a result looks different.',
    'Try to check in at a similar time of day and point in your medication schedule.',
  ],
  faqs: [
    ['Is MindSense a dementia or cognitive impairment test?', 'No. MindSense is a short, repeatable personal check-in. It does not diagnose cognitive impairment or replace a clinical assessment. If youâ€™re worried about memory or thinking, talk with your care team.'],
    ['Why do my scores change from day to day?', 'Results vary with sleep, stress, medication timing, fatigue, your device and your surroundings. Thatâ€™s why MindSense compares you with your own range across several sessions rather than one reading.'],
    ['Can my care partner help?', 'They can help you get set up, but do the tasks yourself so the results reflect you.'],
    ['Will I get better just from practice?', 'Early sessions can improve as the tasks become familiar. Thatâ€™s one reason a baseline is built from three sessions rather than one.'],
    ['How long does it take?', 'About 4 to 5 minutes.'],
  ],
});

// â”€â”€ Main explainer page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const mainFaqs = [
  ['Is Sense Suite free?', 'Yes. Every member of The Club can build a free baseline in all four tools and do one retest every 30 days. Sense Suite+ ($4.99/month) adds unlimited check-ins, guided practice and your results in your Doctor Visit Report.'],
  ['Does Sense Suite diagnose Parkinsonâ€™s?', 'No. Sense Suite is for personal tracking. It compares you with your own baseline, not with other people, and it is not a medical test. Talk with your care team about any change that worries you.'],
  ['What do I need?', 'A phone or tablet. MoveSense needs a phone you can carry at your waist, and the tapping tasks need a touchscreen. A laptop or desktop wonâ€™t give results that reflect your true baseline. Sign in to The Club so your results are saved to your account.'],
  ['How long does a check-in take?', 'About 3 minutes for VoiceSense and MotorSense, 3 to 5 minutes for MoveSense, and 4 to 5 minutes for MindSense. You can do one module at a time.'],
  ['How many sessions build my baseline?', 'Three sessions in a module. After that, each check-in is compared with your usual range.'],
  ['Is my voice recording uploaded?', 'No. VoiceSense processes your recording on your phone and never uploads it. Only your measurements are saved to your Club account.'],
  ['Can my care partner help?', 'Yes, with setup and safety, for example standing nearby during MoveSense. For MindSense, do the tasks yourself so the results reflect you.'],
  ['Can I share results with my doctor?', 'With Sense Suite+, your results go into your Doctor Visit Report: a one-page summary of your baseline, latest readings and what changed, with space for notes, ready to print or send to your care team.'],
  ['Can I cancel?', 'Yes. Plans are billed through Stripe and you can cancel anytime from Billing in The Club. You keep access until the end of the period youâ€™ve paid for.'],
  ['Iâ€™m in the Inner Circle. What do I pay?', 'TrendSense, which includes Sense Suite+, at half price: monthly if your Inner Circle is monthly, yearly if your Inner Circle is yearly. Itâ€™s applied automatically when you check out signed in to The Club.'],
];

page({
  file: 'sense-suite.html',
  slug: 'sense-suite',
  title: "Sense Suite | At-Home Parkinson's Tracking on Your Phone | Doing Life Today",
  description: "Sense Suite: four short phone check-ins for Parkinson's (voice, walking, finger tapping and thinking) that build your personal baseline and show what's changing. Free in The Club. Sense Suite+ $4.99/month.",
  ogImage: 'hub.jpg',
  crumbs: [{ name: 'Home', href: '/' }, { name: 'Sense Suite', href: '/sense-suite' }],
  schema: [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Sense Suite',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'iOS, Android, Web',
      description: "Four short phone check-ins for people living with Parkinson's (voice, movement, fine motor and thinking) that build a personal baseline and track change over time. For personal tracking only; not a medical device.",
      url: `${SITE}/sense-suite`,
      image: `${SITE}/Images/sense-suite/hub.jpg`,
      publisher: { '@type': 'Organization', name: 'Doing Life Today', url: SITE },
      offers: [
        { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' },
        { '@type': 'Offer', name: 'Sense Suite+', price: '4.99', priceCurrency: 'USD', description: 'Per month, or $49.99 per year' },
        { '@type': 'Offer', name: 'TrendSense', price: '9.99', priceCurrency: 'USD', description: 'Per month, or $99.99 per year. Includes Sense Suite+.' },
      ],
    },
    faqSchema(mainFaqs),
  ],
  main: `
    <section class="ss-hero">
      <div class="container">
        <div class="ss-hero-grid">
          <div>
            <div class="ss-pill">Free in The Club Â· Sense Suite</div>
            <h1>Know your personal Parkinsonâ€™s baseline.</h1>
            <p class="ss-lead">Sense Suite is four short at-home check-ins on your phone, covering <strong>voice, walking and movement, finger tapping, and memory and thinking</strong>. It builds <strong>your</strong> baseline, then shows how each measure changes over time. No population averages. Just you, compared with you.</p>
            ${startButtons('hero').replace('/sense-suite#plans', '#plans')}
            <ul class="ss-trust"><li>Free baseline</li><li>3â€“5 minutes per check-in</li><li>Works on the phone you have</li><li>Voice never uploaded</li></ul>
          </div>
          <div class="ss-shots">${shot('hub.jpg', 'The Sense Suite dashboard in The Club', 'Your Sense Suite dashboard')}</div>
        </div>
      </div>
    </section>

    <section class="ss-section">
      <div class="container ss-prose">
        <h2>What is Sense Suite?</h2>
        <p>Parkinsonâ€™s changes slowly, and most of it happens between appointments. Your neurologist may see you a few times a year, for a short visit, on one particular day. In between, itâ€™s hard to know whether your voice is a little softer, your walking a little slower, or your focus a little fuzzier than it was a few months ago.</p>
        <p>Sense Suite gives you a way to check. Itâ€™s a set of four short tests you do on your phone, each taking a few minutes. The first three sessions in each module build your <strong>personal baseline</strong>, your usual range on a normal day. After that, every check-in is compared with that range, so you can see whatâ€™s steady and whatâ€™s changing.</p>
        <p>Sense Suite is part of <a href="/theclub">The Club</a>, the Parkinsonâ€™s community created by Bryce Perry, who lives with Parkinsonâ€™s. Itâ€™s free to start for every member.</p>
      </div>
    </section>

    <section class="ss-section" id="tools">
      <div class="container">
        <h2>Four ways to measure yourself</h2>
        <p class="ss-sub">Use one module or all four. Each has short how-to videos built in.</p>
        <div class="ss-grid">
${TOOLS.map((t) => `          <div class="ss-card ss-tool"><img src="/Images/sense-suite/${t.img}" alt="${esc(t.name + ' screen in Sense Suite')}" width="412" height="839" loading="lazy"><span class="ss-tag">${t.name}</span><h3>${t.label}</h3><p>${t.blurb}</p><p><a class="ss-more" href="/${t.slug}">How the ${t.label.toLowerCase()} works</a></p></div>`).join('\n')}
        </div>
      </div>
    </section>

    <section class="ss-section">
      <div class="container">
        <h2>How it works</h2>
        <ol class="ss-steps">
          <li><strong>Open Sense Suite in The Club</strong>Join The Club free, then open Sense Suite on your phone or tablet.</li>
          <li><strong>Pick a module</strong>Start with whichever feels easiest today. Each one has a short video showing what to do.</li>
          <li><strong>Do three sessions to build your baseline</strong>Three sessions in a module establish your usual range. Try to test at a similar time of day and point in your medication schedule.</li>
          <li><strong>Check in again</strong>Free members can retest every 30 days. Sense Suite+ lets you check in whenever you like, for example weekly.</li>
          <li><strong>See what changed</strong>Each measure shows whether youâ€™re within your usual range, a little different, or meaningfully different.</li>
          <li><strong>Bring it to your appointment</strong>With Sense Suite+, your results go into your Doctor Visit Report, ready to print or send.</li>
        </ol>
      </div>
    </section>

    <section class="ss-section" id="numbers">
      <div class="container ss-prose">
        <h2>What the numbers mean</h2>
        <p>Sense Suite doesnâ€™t grade you against other people or tell you what â€œnormalâ€ is. Everyoneâ€™s phone, voice and body are different, so comparing you with a population average wouldnâ€™t tell you much. Instead, it learns how much <strong>your</strong> results naturally vary across your baseline sessions.</p>
        <p>When you check in again, each measure is labelled as <strong>within your usual range</strong>, a <strong>small change</strong>, or a <strong>meaningful change</strong>, depending on how far it has moved compared with that natural variation. One different reading isnâ€™t a trend. Sleep, stress, time since your last dose and even where you held your phone can all move a result.</p>
        <p>Look for patterns over several check-ins, and talk with your care team about any change that worries you.</p>
      </div>
    </section>

    <section class="ss-section">
      <div class="container">
        <h2>Who itâ€™s for</h2>
        <div class="ss-grid">
          <div class="ss-card"><h3>People living with Parkinsonâ€™s</h3><p>Who want something concrete to track between appointments, rather than relying on memory.</p></div>
          <div class="ss-card"><h3>The newly diagnosed</h3><p>Setting a baseline early gives you a reference point for everything that comes later. <a class="ss-more" href="/newly-diagnosed">Newly diagnosed? Start here</a></p></div>
          <div class="ss-card"><h3>Anyone trying something new</h3><p>A new exercise routine, voice practice or medication schedule. See how your own measures respond over time, and discuss it with your care team.</p></div>
          <div class="ss-card"><h3>Care partners</h3><p>Help with setup and stay nearby for the movement tasks, then look at the trends together. <a class="ss-more" href="/care-partners">Care partners guide</a></p></div>
        </div>
      </div>
    </section>

    <section class="ss-section">
      <div class="container">
        <h2>Bring it to your doctor. Talk it through with Lil Bryce.</h2>
        <div class="ss-grid">
          <div class="ss-card"><h3>Doctor Visit Report</h3><p>With Sense Suite+, your results go into a one-page summary: baseline, latest readings and what changed, how many sessions youâ€™ve done, your recent practice days, and space for notes for your care team. Print it or send it.</p></div>
          <div class="ss-card"><h3>Guided practice</h3><p>Sense Suite+ adds daily practice for voice, movement, hands and thinking, with reminders and streaks and drills that get harder as you go. Itâ€™s wellness practice, not treatment.</p></div>
          <div class="ss-card"><h3>Lil Bryce</h3><p>Lil Bryce, The Clubâ€™s AI coach, can see your results and talk them through with you, calmly and without alarm, and always points you back to your care team for medical questions.</p></div>
          <div class="ss-card"><h3>Patterns with TrendSense</h3><p>TrendSense connects Sense Suite with your medications, sleep and symptoms to show patterns, including medication ON/OFF impact. <a class="ss-more" href="/theclub#trendsense-heading">About TrendSense</a></p></div>
        </div>
      </div>
    </section>

    <section class="ss-section">
      <div class="container">
        <h2>Privacy and safety</h2>
        <div class="ss-grid">
          <div class="ss-card"><h3>Your voice stays on your phone</h3><p>VoiceSense processes recordings on your device and never uploads them. Only the measurements are saved.</p></div>
          <div class="ss-card"><h3>Saved privately to your account</h3><p>Sign in and your measurements are saved privately to your Club account, so they follow you to a new phone. If you arenâ€™t signed in, they stay on your device.</p></div>
          <div class="ss-card"><h3>Movement safety</h3><p>Only do MoveSense if a clinician or physical therapist agrees itâ€™s appropriate for you. Use a sturdy chair against a wall, keep something stable nearby, and stop if you feel unsteady.</p></div>
          <div class="ss-card"><h3>Comfort first</h3><p>Stop any tapping or tracing task that causes pain or cramping. These are quick check-ins, not a substitute for a clinical exam.</p></div>
        </div>
      </div>
    </section>

    <section class="ss-section" id="plans">
      <div class="container">
        <h2>Plans</h2>
        <p class="ss-sub">Your Sense Suite baseline is free for every member of The Club. Upgrade when you want to keep going.</p>
        <div class="ss-plans">
          <div class="ss-plan">
            <h3>Free</h3>
            <div class="ss-price">$0</div>
            <ul>
              <li>All four Sense Suite tools</li>
              <li>3-session personal baseline</li>
              <li>One retest every 30 days</li>
              <li>Results saved to your account</li>
            </ul>
            <a href="${CLUB}" class="btn btn-outline-primary" data-ss-cta="plan-free">Start free</a>
          </div>
          <div class="ss-plan ss-featured">
            <h3>Sense Suite+</h3>
            <div><div class="ss-price">$4.99<small>/month</small></div><div class="ss-alt">or $49.99/year Â· 2 months free</div></div>
            <ul>
              <li>Unlimited check-ins (no 30-day wait)</li>
              <li>Guided practice for voice, movement, dexterity and thinking</li>
              <li>Your results in your Doctor Visit Report</li>
              <li>Full history and trend charts</li>
            </ul>
            <a href="${CLUB}app?upgrade=plus" class="btn btn-primary" data-ss-cta="plan-plus">Get Sense Suite+</a>
          </div>
          <div class="ss-plan">
            <h3>TrendSense</h3>
            <div><div class="ss-price">$9.99<small>/month</small></div><div class="ss-alt">or $99.99/year Â· 2 months free</div></div>
            <ul>
              <li>Everything in Sense Suite+</li>
              <li>Patterns across your meds, sleep, symptoms and Sense Suite results</li>
              <li>Medication ON/OFF impact analysis</li>
              <li>Deeper Lil Bryce weekly insights</li>
            </ul>
            <a href="${CLUB}app?upgrade=trendsense" class="btn btn-outline-primary" data-ss-cta="plan-trendsense">Get TrendSense</a>
          </div>
        </div>
        <div class="ss-note"><strong>Inner Circle members:</strong> get TrendSense (which includes Sense Suite+) at <strong>half price</strong>. The discount is applied automatically at checkout; just sign in with your Club account.</div>
      </div>
    </section>

    <section class="ss-section ss-faq">
      <div class="container" style="max-width: 860px;">
        <h2>Questions</h2>
${faqHtml(mainFaqs)}
      </div>
    </section>

${closing('main')}
`,
});
