import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pg, getDbConfig } from './db_utils.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('========================================================================');
console.log(' SECTION 0: ENVIRONMENT SPECIFICATION');
console.log('========================================================================\n');

// CPU
const cpus = os.cpus();
const cpuModel = cpus[0]?.model || 'Unknown';
const logicalCores = cpus.length;

// Total RAM
const totalRamGb = (os.totalmem() / (1024 ** 3)).toFixed(2);
const freeRamGb = (os.freemem() / (1024 ** 3)).toFixed(2);

// OS
const osType = os.type();
const osRelease = os.release();
const osPlatform = os.platform();
const osArch = os.arch();

// Node.js
const nodeVersion = process.version;

// PostgreSQL version
let pgVersion = 'Unknown';
try {
  const config = getDbConfig('drug_visualizer_bench');
  const pool = new pg.Pool({ connectionString: config.connectionString });
  const client = await pool.connect();
  const res = await client.query('SELECT version()');
  pgVersion = res.rows[0].version;
  client.release();
  await pool.end();
} catch (e) {
  pgVersion = `Error: ${e.message}`;
}

// Playwright / Chromium version
let chromiumVersion = 'Not installed';
try {
  const pwPath = pathToFileURL(path.resolve(__dirname, 'node_modules', 'playwright', 'index.mjs')).href;
  const pw = await import(pwPath);
  const browser = await pw.chromium.launch();
  chromiumVersion = browser.version();
  await browser.close();
} catch (e) {
  chromiumVersion = `Error launching chromium: ${e.message}`;
}

console.log(`CPU Model:              ${cpuModel}`);
console.log(`CPU Cores / Threads:    ${logicalCores} logical processors`);
console.log(`System Memory (RAM):    ${totalRamGb} GB (${freeRamGb} GB free)`);
console.log(`Operating System:       ${osPlatform} ${osType} (${osRelease}, ${osArch})`);
console.log(`Node.js Version:        ${nodeVersion}`);
console.log(`PostgreSQL Version:     ${pgVersion.split(' on ')[0]}`);
console.log(`Playwright Browser:     Chromium ${chromiumVersion}`);
