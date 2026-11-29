// Footer layout check. Not deployed (assets come from public/ only).
// Run: PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs CHROME=/path/to/chromium node tests/footer-layout.mjs
// Checks, at desktop, laptop and phone widths:
//  - row 1 (retry/next hints and buttons) comes first, the key notes next, credit/copyright last
//  - at >=1000px the buttons sit on the retry/next line
//  - credit and copyright share the last line at >=1000px
//  - nothing overflows the viewport horizontally
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
import { fileURLToPath } from 'node:url';
const page = fileURLToPath(new URL('../public/index.html', import.meta.url));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let fails = 0;
const check = (ok, msg) => { if (!ok) { fails++; console.log('FAIL', msg); } };
for (const [name, w] of [['desktop', 1280], ['laptop', 1000], ['phone', 390]]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('file://' + page);
  const m = await p.evaluate(() => {
    const top = el => Math.round(el.getBoundingClientRect().top);
    const bot = el => Math.round(el.getBoundingClientRect().bottom);
    const f = document.querySelector('footer');
    const rows = [...f.querySelectorAll(':scope > .frow')];
    const hints = [...rows[0].querySelectorAll(':scope > span:not(.sp)')];
    const notes = rows[1] ? [...rows[1].querySelectorAll(':scope > span')] : [];
    const spans = [...f.querySelectorAll('span')];
    const credit = spans.find(s => /Org manual/.test(s.textContent) && !s.querySelector('span'));
    const copy = spans.find(s => /© 2026/.test(s.textContent) && !s.querySelector('span'));
    const btns = ['unlock', 'wipe'].map(id => document.getElementById(id));
    return { rows: rows.length, hints: hints.map(top), hintsBot: Math.max(...hints.map(bot)), btns: btns.map(top), btnsBot: Math.max(...btns.map(bot)),
      notesTop: Math.min(...notes.map(top)), notesBot: Math.max(...notes.map(bot)), notes: notes.length,
      credit: top(credit), copy: top(copy), links: f.querySelectorAll('a').length,
      overflow: document.documentElement.scrollWidth > innerWidth };
  });
  check(m.rows === 3, `${name}: three footer rows`);
  check(m.hints.length === 2, `${name}: retry and next hints`);
  check(m.notes === 3, `${name}: three key notes`);
  check(m.links === 2, `${name}: both links kept`);
  check(m.notesTop >= Math.max(m.hintsBot, m.btnsBot), `${name}: key notes below hints and buttons`);
  check(Math.min(m.credit, m.copy) >= m.notesBot, `${name}: credit/copyright below key notes`);
  check(!m.overflow, `${name}: no horizontal overflow`);
  if (w >= 1000) {
    check(new Set(m.hints).size === 1, `${name}: hints on one line`);
    check(m.btns.every(t => Math.abs(t - m.hints[0]) <= 4), `${name}: buttons on hint line`);
    check(Math.abs(m.credit - m.copy) <= 4, `${name}: credit and copyright on one line`);
  }
  await p.close();
}
await b.close();
console.log(fails ? `${fails} failing` : 'footer layout: all pass');
process.exit(fails ? 1 : 0);
