import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pwPath = pathToFileURL(path.resolve(__dirname, 'node_modules', 'playwright', 'index.mjs')).href;
const { chromium } = await import(pwPath);

console.log('========================================================================');
console.log(' SECTION 3: CLIENT RESPONSIVENESS BENCHMARK');
console.log('========================================================================\n');

const URL = 'http://localhost:5173/explore?drug=drug-ibuprofen-001&view=3d';

const med = a => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};

const p95 = a => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length * 0.95)];
};

console.log('--- Headless Client Responsiveness (n=15 iterations) ---');
const bHeadless = await chromium.launch({ headless: true });
const load = [];
const sw = [];
let selHeadless = [];

try {
  for (let i = 0; i < 15; i++) {
    const ctx = await bHeadless.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const t0 = Date.now();
    await p.goto(URL);
    await p.waitForSelector('.viewport-hotspot', { state: 'visible', timeout: 30000 });
    load.push(Date.now() - t0);

    for (const c of ['After Food', 'Before Food']) {
      const t1 = Date.now();
      await Promise.all([
        p.waitForResponse(r => r.url().includes('pathway?condition=')),
        p.getByText(c, { exact: true }).first().click()
      ]);
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      sw.push(Date.now() - t1);
    }

    if (i === 0) {
      selHeadless = await p.evaluate(async () => {
        const o = [];
        const h = [...document.querySelectorAll('.viewport-hotspot')];
        for (let r = 0; r < 30; r++) {
          for (const e of h) {
            const s = performance.now();
            e.click();
            await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z)));
            o.push(performance.now() - s);
          }
        }
        return o;
      });
    }

    await ctx.close();
    process.stdout.write(`Iteration ${i + 1}/15 complete (Load: ${load[i]} ms)\r`);
  }
  console.log('\nHeadless testing completed successfully.');
  console.log(`Time to interactive: median ${med(load)} ms, p95 ${p95(load)} ms (n=15)`);
  console.log(`Condition switch: median ${med(sw)} ms (n=${sw.length})`);
  console.log(`Node selection to next frame (headless): median ${med(selHeadless).toFixed(1)} ms (n=${selHeadless.length})`);
} finally {
  await bHeadless.close();
}

console.log('\n--- Headed Client Responsiveness (Display / Refresh Measurement) ---');
let headedResult = null;
try {
  const bHeaded = await chromium.launch({ headless: false });
  try {
    const ctx = await bHeaded.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(URL);
    await p.waitForSelector('.viewport-hotspot', { state: 'visible', timeout: 30000 });

    const selHeaded = await p.evaluate(async () => {
      const o = [];
      const h = [...document.querySelectorAll('.viewport-hotspot')];
      for (let r = 0; r < 30; r++) {
        for (const e of h) {
          const s = performance.now();
          e.click();
          await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z)));
          o.push(performance.now() - s);
        }
      }
      return o;
    });

    headedResult = med(selHeaded).toFixed(1);
    console.log(`Node selection to next frame (headed): median ${headedResult} ms (n=${selHeaded.length})`);
    await ctx.close();
  } finally {
    await bHeaded.close();
  }
} catch (err) {
  console.warn(`Headed browser execution unavailable: ${err.message}`);
  console.log('Node selection to next frame (headed): UNAVAILABLE (Headless result is NOT substituted per safeguard 8)');
}
