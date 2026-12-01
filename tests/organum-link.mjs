// Checks the header links to Organum. Run: node tests/organum-link.mjs
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const header = html.match(/<header class="top">[\s\S]*?<\/header>/)?.[0] || '';
const ok = /<a class="link" href="https:\/\/organum\.puddingtime\.net" target="_blank" rel="noopener">Organum, an online org-mode editor<\/a>/.test(header);
console.log(ok ? 'organum link: pass' : 'FAIL organum link missing from header');
process.exit(ok ? 0 : 1);
