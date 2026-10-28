import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'frontend', 'dist', 'assets');

console.log('========================================================================');
console.log(' FRONTEND BUNDLE SIZE MEASUREMENT');
console.log('========================================================================\n');

if (!fs.existsSync(distDir)) {
  console.error(`Dist assets directory not found at: ${distDir}. Run 'npm run build' first.`);
  process.exit(1);
}

const files = fs.readdirSync(distDir);
const jsFiles = files.filter(f => f.endsWith('.js'));

console.log(`Found ${jsFiles.length} JavaScript asset file(s):`);

let totalRawBytes = 0;
let totalGzipBytes = 0;

for (const file of jsFiles) {
  const filePath = path.join(distDir, file);
  const content = fs.readFileSync(filePath);
  const rawBytes = content.length;
  const gzipBytes = zlib.gzipSync(content).length;

  totalRawBytes += rawBytes;
  totalGzipBytes += gzipBytes;

  console.log(` - ${file.padEnd(35)} Raw: ${(rawBytes / 1024).toFixed(2).padStart(8)} kB | Gzip: ${(gzipBytes / 1024).toFixed(2).padStart(7)} kB`);
}

const totalRawKb = (totalRawBytes / 1024).toFixed(2);
const totalGzipKb = (totalGzipBytes / 1024).toFixed(2);

console.log('------------------------------------------------------------------------');
console.log(`Total JS Bundle: Raw: ${totalRawKb} kB | Gzip: ${totalGzipKb} kB`);
console.log('========================================================================');
