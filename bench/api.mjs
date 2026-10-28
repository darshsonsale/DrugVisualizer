import { performance } from 'node:perf_hooks';

console.log('========================================================================');
console.log(' SECTION 2: SERVER LATENCY & THROUGHPUT BENCHMARK (Table 2)');
console.log('========================================================================\n');

const B = 'http://localhost:3000/api/v1';
const D = 'drug-ibuprofen-001';

console.log(`Connecting to backend API at ${B}...`);

// Verify ready endpoint first
try {
  const readyRes = await fetch(`${B}/health/ready`);
  if (!readyRes.ok) {
    console.error(`Readiness check returned status ${readyRes.status}`);
  } else {
    const readyJson = await readyRes.json();
    console.log(`Backend ready state: ${JSON.stringify(readyJson.data)}`);
  }
} catch (e) {
  console.error(`Failed to connect to backend: ${e.message}`);
  process.exit(1);
}

// Fetch quiz data to construct answers payload for quiz submission
const qRes = await fetch(`${B}/quizzes/drug/${D}`);
if (!qRes.ok) {
  console.error(`Failed to fetch quiz for ${D}: status ${qRes.status}`);
  process.exit(1);
}
const qJson = await qRes.json();
const q = qJson.data;
const answers = q.questions.map(x => ({ question_id: x.id, selected_option_id: x.options[0].id }));

const E = {
  'Drug catalogue': () => fetch(`${B}/drugs`),
  'Pathway, before food': () => fetch(`${B}/drugs/${D}/pathway?condition=BEFORE_FOOD`),
  'Pathway, after food': () => fetch(`${B}/drugs/${D}/pathway?condition=AFTER_FOOD`),
  'Quiz retrieval': () => fetch(`${B}/quizzes/drug/${D}`),
  'Quiz submission': () => fetch(`${B}/quizzes/${q.id}/attempts`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ answers })
  }),
  'Invalid condition (400)': () => fetch(`${B}/drugs/${D}/pathway?condition=DURING_FOOD`)
};

const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];

console.log('------------------------------------------------------------------------');
console.log('Table 2: Endpoint Latency (500 requests per endpoint, 20 warmup)');
console.log('Endpoint | status | p50 (ms) | p95 (ms) | p99 (ms) | Payload (kB)');
console.log('------------------------------------------------------------------------');

const results = [];

for (const [k, f] of Object.entries(E)) {
  // 20 warmup requests
  for (let i = 0; i < 20; i++) {
    await (await f()).arrayBuffer();
  }
  const t = [];
  let b = 0, s = 0;
  for (let i = 0; i < 500; i++) {
    const t0 = performance.now();
    const r = await f();
    const buf = await r.arrayBuffer();
    t.push(performance.now() - t0);
    b = buf.byteLength;
    s = r.status;
  }
  t.sort((x, y) => x - y);
  const p50 = pct(t, 0.5).toFixed(2);
  const p95 = pct(t, 0.95).toFixed(2);
  const p99 = pct(t, 0.99).toFixed(2);
  const kb = (b / 1024).toFixed(1);
  console.log(`${k.padEnd(25)} | status ${s} | p50 ${p50.padStart(6)} | p95 ${p95.padStart(6)} | p99 ${p99.padStart(6)} ms | ${kb.padStart(5)} kB`);
  results.push({ endpoint: k, status: s, p50, p95, p99, payloadKb: kb });
}

console.log('\n------------------------------------------------------------------------');
console.log('Concurrency Throughput: Pathway, after food (N=2000 total requests per tier)');
console.log('------------------------------------------------------------------------');

for (const c of [1, 10, 25, 50, 100]) {
  let n = 0;
  const N = 2000;
  const t0 = performance.now();
  await Promise.all(
    Array.from({ length: c }, async () => {
      while (n < N) {
        n++;
        await (await E['Pathway, after food']()).arrayBuffer();
      }
    })
  );
  const elapsedSec = (performance.now() - t0) / 1000;
  const rps = (N / elapsedSec).toFixed(1);
  console.log(`Throughput @${c.toString().padEnd(3)} clients: ${rps.padStart(7)} req/s (${elapsedSec.toFixed(2)}s elapsed)`);
}

console.log('\nAPI latency and throughput benchmarks complete.');
