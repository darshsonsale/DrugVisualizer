# Task: re-measure DrugTrek's performance numbers on THIS machine

You are working inside the DrugTrek / Drug Path Visualiser repo (`backend/`, `frontend/`).
Goal: reproduce the measurements below on this laptop and report real values.
**Do not modify any application code.** Put all helper scripts in a new `bench/` folder.
If a step fails, report the failure and do not invent or estimate numbers.

## 0. Record the environment
Report: CPU model, core/thread count, RAM, OS and version, Node.js version, PostgreSQL version, browser engine version used by Playwright.

## 1. Set up
1. Start PostgreSQL. Create the DB named in `backend/.env` (copy `backend/.env.example` if no `.env` exists).
2. `cd backend && npm ci && npm run migrate:up && npm run db:seed`
3. Confirm the seeded data. Run these SQL counts and report each:
   - `SELECT COUNT(*) FROM drugs;`
   - `SELECT drug_id, COUNT(*) FROM pathways p JOIN pathway_nodes n ON n.pathway_id=p.id GROUP BY drug_id;`
   - `SELECT COUNT(*) FROM pathway_edges;`
   - the number of domain tables (exclude migration and metadata tables).
   Paper claims: 4 drugs, nodes 7 / 7 / 8 / 5 (= 27), 23 edges, 13 domain tables. Flag any mismatch, and say if any drug has no pathway or quiz.
4. Start the backend: `NODE_ENV=production npm run build && NODE_ENV=production npm start`. It must listen on `http://localhost:3000`.

## 2. Server latency (Table 2)
Create `bench/api.mjs` and run it with `node bench/api.mjs`:
```js
const B='http://localhost:3000/api/v1', D='drug-ibuprofen-001';
const q=(await (await fetch(`${B}/quizzes/drug/${D}`)).json()).data;
const answers=q.questions.map(x=>({question_id:x.id,selected_option_id:x.options[0].id}));
const E={
 'Drug catalogue':()=>fetch(`${B}/drugs`),
 'Pathway, before food':()=>fetch(`${B}/drugs/${D}/pathway?condition=BEFORE_FOOD`),
 'Pathway, after food':()=>fetch(`${B}/drugs/${D}/pathway?condition=AFTER_FOOD`),
 'Quiz retrieval':()=>fetch(`${B}/quizzes/drug/${D}`),
 'Quiz submission':()=>fetch(`${B}/quizzes/${q.id}/attempts`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({answers})}),
 'Invalid condition (400)':()=>fetch(`${B}/drugs/${D}/pathway?condition=DURING_FOOD`)};
const pct=(a,p)=>a[Math.min(a.length-1,Math.floor(p*a.length))];
for(const[k,f]of Object.entries(E)){for(let i=0;i<20;i++)await(await f()).arrayBuffer();
 const t=[];let b=0,s=0;for(let i=0;i<500;i++){const t0=performance.now();const r=await f();const buf=await r.arrayBuffer();t.push(performance.now()-t0);b=buf.byteLength;s=r.status;}
 t.sort((x,y)=>x-y);console.log(`${k} | status ${s} | p50 ${pct(t,.5).toFixed(2)} | p95 ${pct(t,.95).toFixed(2)} | p99 ${pct(t,.99).toFixed(2)} ms | ${(b/1024).toFixed(1)} kB`);}
for(const c of[1,10,25,50,100]){let n=0;const N=2000,t0=performance.now();
 await Promise.all(Array.from({length:c},async()=>{while(n<N){n++;await(await E['Pathway, after food']()).arrayBuffer();}}));
 console.log(`Throughput @${c} clients: ${(N/((performance.now()-t0)/1000)).toFixed(1)} req/s`);}
```

## 3. Client responsiveness
1. `cd frontend && npm ci && VITE_API_BASE_URL=http://localhost:3000/api/v1 npm run build`, then `npx vite preview --port 5173 --strictPort`.
2. Report the JS bundle size from the build output: raw kB and gzip kB.
3. `npm i -D playwright && npx playwright install chromium`, then create `bench/client.mjs` and run it with `node bench/client.mjs`:
```js
import { chromium } from 'playwright';
const URL='http://localhost:5173/explore?drug=drug-ibuprofen-001&view=3d';
const b=await chromium.launch();const load=[],sw=[];let sel=[];
const med=a=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};
const p95=a=>{a=[...a].sort((x,y)=>x-y);return a[Math.floor(a.length*.95)]};
for(let i=0;i<15;i++){const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();
 const t0=Date.now();await p.goto(URL);await p.waitForSelector('.viewport-hotspot',{state:'visible'});load.push(Date.now()-t0);
 for(const c of['After Food','Before Food']){const t1=Date.now();
  await Promise.all([p.waitForResponse(r=>r.url().includes('pathway?condition=')),p.getByText(c,{exact:true}).first().click()]);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));sw.push(Date.now()-t1);}
 if(i===0){sel=await p.evaluate(async()=>{const o=[],h=[...document.querySelectorAll('.viewport-hotspot')];
  for(let r=0;r<30;r++)for(const e of h){const s=performance.now();e.click();await new Promise(z=>requestAnimationFrame(()=>requestAnimationFrame(z)));o.push(performance.now()-s);}return o;});}
 await ctx.close();}
console.log(`Time to interactive: median ${med(load)} ms, p95 ${p95(load)} ms (n=15)`);
console.log(`Condition switch: median ${med(sw)} ms (n=${sw.length})`);
console.log(`Node selection to next frame: median ${med(sel).toFixed(1)} ms (n=${sel.length})`);
await b.close();
```
Also run once with `chromium.launch({headless:false})` and report that node-selection median as well. Headless mode has no real display refresh, so the headed value is the one for the paper.

## 4. Integrity checks
In `backend/`, run `npm run db:test`, `npm run db:test:variations`, `npm run test:api` and `npm run db:test:quiz`.
Report passed/total for each suite and the grand total. The paper claims 46/46.

## 5. Report back in exactly this format
- Environment (section 0)
- Seed counts versus the paper's claims (section 1.3)
- Table: Endpoint | p50 (ms) | p95 (ms) | p99 (ms) | Payload (kB)
- Throughput at 1 / 10 / 25 / 50 / 100 clients (req/s)
- Time to interactive (median, p95), condition switch (median), node selection (median, headless and headed)
- JS bundle (raw / gzip kB)
- Integrity checks (passed/total per suite, and overall)
- Any errors, skipped steps or deviations from these instructions
