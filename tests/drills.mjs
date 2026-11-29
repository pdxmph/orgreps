// Runs every drill's `sol` through the emulator and checks it solves the drill.
// Run: node tests/drills.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const a = html.indexOf('/*ENGINE-START*/'), b = html.indexOf('/*ENGINE-END*/');
const ctx = {};
vm.runInNewContext(html.slice(a, b) + ';this.STAGES=STAGES;this.freshState=freshState;this.feed=feed;this.isSolved=isSolved;', ctx);
let n = 0, bad = 0;
for (const st of ctx.STAGES) for (const d of st.drills) {
  if (d.recall) continue;
  n++;
  const S = ctx.freshState(d);
  for (const k of d.keys) ctx.feed(S, k);
  if (!ctx.isSolved(S, d)) { bad++; console.log('UNSOLVED', d.id); }
}
console.log(`${n} drills, ${bad} unsolved`);
process.exit(bad ? 1 : 0);
