import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = p => readFileSync(new URL(p,import.meta.url),'utf8');
assert.deepEqual(readdirSync(new URL('public/',import.meta.url)).sort(),['app.js','index.html','progress.json','style.css']);
const raw=read('public/progress.json');
assert(!/([a-z]:[\\/]|@[a-z]|https?:|\.cr3|\.lrcat|\.xmp|\.jpe?g|\.png|ghp_|bearer |<script)/i.test(raw),'Review for identifying data, paths or credentials');
const d=JSON.parse(raw);
const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s).toISOString().startsWith(s);
const text=s=>typeof s==='string'&&s.trim().length>0;
assert(validDate(d.updated)&&validDate(d.asOf)&&d.asOf<=d.updated);
assert(d.steps[d.current-1]&&d.rules.length&&d.samples.length===2);
const ids=new Set();
for(const x of d.trials){
 assert(/^t\d+$/.test(x.id)&&!ids.has(x.id));
 ids.add(x.id);
 assert(validDate(x.date)&&x.date<=d.asOf);
 for(const k of ['title','problem','tried','result','next','source','topic'])assert(text(x[k]),x.id+' '+k);
 assert(['改善','退步','取捨','發現','方法','規則'].includes(x.kind));
 assert(d.rules.some(a=>a[0]===x.rule));
}
assert(d.trials.every((t,i,a)=>!i||t.date>=a[i-1].date));
for (const a of d.changes) assert(/^#(home|compare|trials|rules|plan)$/.test(a[4])||ids.has(a[4].slice(7))||(/^#rule-\d+$/.test(a[4])&&d.rules[+a[4].slice(6)]));
for (const v of d.reviews) {
 assert(validDate(v.date)&&v.date<=d.asOf&&text(v.label)&&text(v.scope)&&text(v.verdict));
 assert(v.rows.length&&v.rows.every(r=>r.length===4&&r.every(text)));
}
for(const a of d.samples)for(const [i,n] of a.exact.entries())assert(n===null?a.swap[i]===null:0<=n&&n<=a.swap[i]&&a.swap[i]<=a.n);
for(const [,n,m,s,l,k] of d.budgets)assert(m+s<=n&&l>=k&&n<=5248);
console.log('Checked '+ids.size+' records, '+d.rules.length+' rules, '+d.scenes.length+' scenes.');
