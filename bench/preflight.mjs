// Non-destructive preflight check for DrugTrek benchmark
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, '../backend');

// Import database config from compiled backend
const dbConfigUrl = pathToFileURL(path.resolve(backendDir, 'dist/config/database.js')).href;
const pgUrl = pathToFileURL(path.resolve(backendDir, 'node_modules/pg/lib/index.js')).href;
const { dbConfig } = await import(dbConfigUrl);
const { default: pg } = await import(pgUrl);

console.log('================================================================');
console.log('        DRUGTREK BENCHMARK: NON-DESTRUCTIVE PREFLIGHT          ');
console.log('================================================================');

console.log(`[Config Check] Configured Host : ${dbConfig.host}`);
console.log(`[Config Check] Configured Port : ${dbConfig.port}`);
console.log(`[Config Check] Configured User : ${dbConfig.user}`);
console.log(`[Config Check] Configured SSL  : ${dbConfig.ssl}`);
console.log(`[Config Check] Password Config : ${dbConfig.password ? 'PRESENT (Verified Non-Empty)' : 'NOT SET'}`);

// 1. Verify Authentication against maintenance DB 'postgres'
const client = new pg.Client({
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  password: dbConfig.password,
  database: 'postgres'
});

try {
  await client.connect();
  console.log('\n[1. PostgreSQL Authentication]');
  console.log('  ✔ Connection to PostgreSQL server SUCCEEDED.');

  const identityRes = await client.query('SELECT current_user, inet_server_addr() AS host, inet_server_port() AS port, version();');
  const row = identityRes.rows[0];
  console.log(`  ✔ Verified Connected User  : ${row.current_user}`);
  console.log(`  ✔ Verified Server Host     : ${row.host || dbConfig.host}`);
  console.log(`  ✔ Verified Server Port     : ${row.port || dbConfig.port}`);
  console.log(`  ✔ Verified Engine Version  : ${row.version.split(',')[0]}`);

  // 2. Discover existing databases
  console.log('\n[2. Database Inspection]');
  const dbsRes = await client.query(`
    SELECT datname FROM pg_database 
    WHERE datname IN ('drug_visualizer_dev', 'drug_visualizer_bench', 'drug_visualizer_test')
    ORDER BY datname;
  `);
  const foundDbs = dbsRes.rows.map(r => r.datname);
  console.log(`  Discovered relevant databases: ${foundDbs.length > 0 ? foundDbs.join(', ') : 'None'}`);

  const benchExists = foundDbs.includes('drug_visualizer_bench');
  console.log(`  - 'drug_visualizer_bench' exists: ${benchExists ? 'YES' : 'NO (Will be created once approved)'}`);
  console.log(`  - 'drug_visualizer_dev' exists  : ${foundDbs.includes('drug_visualizer_dev') ? 'YES (Protected - Will NOT be touched)' : 'NO'}`);
  console.log(`  - 'drug_visualizer_test' exists : ${foundDbs.includes('drug_visualizer_test') ? 'YES' : 'NO'}`);

  if (benchExists) {
    // If benchmark DB already exists, non-destructively inspect its tables
    const benchClient = new pg.Client({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      database: 'drug_visualizer_bench'
    });
    try {
      await benchClient.connect();
      const tablesRes = await benchClient.query(`
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        ORDER BY table_name;
      `);
      console.log(`  - 'drug_visualizer_bench' current table count: ${tablesRes.rows.length}`);
      if (tablesRes.rows.length > 0) {
        console.log(`    Existing tables in bench: ${tablesRes.rows.map(r => r.table_name).join(', ')}`);
      }
      await benchClient.end();
    } catch (e) {
      console.warn('  - Note on drug_visualizer_bench connection:', e.message);
    }
  }

  // 3. Inspect protected dev database state (read-only)
  if (foundDbs.includes('drug_visualizer_dev')) {
    const devClient = new pg.Client({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      database: 'drug_visualizer_dev'
    });
    await devClient.connect();
    const devTablesRes = await devClient.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
    `);
    const usersCountRes = await devClient.query('SELECT count(*)::int AS c FROM users;');
    console.log('\n[3. Protected Database Snapshot (drug_visualizer_dev)]');
    console.log(`  ✔ Confirmed Tables in Dev: ${devTablesRes.rows.length}`);
    console.log(`  ✔ Confirmed Users in Dev : ${usersCountRes.rows[0].c} (Includes candidate accounts; preserved)`);
    await devClient.end();
  }

  await client.end();
  console.log('\n================================================================');
  console.log('PREFLIGHT RESULT: ALL PREREQUISITES VERIFIED & READY FOR APPROVAL');
  console.log('================================================================');
} catch (err) {
  console.error('\n❌ PREFLIGHT FAILED:', err.message);
  process.exit(1);
}
