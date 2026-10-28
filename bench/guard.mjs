import { pg, getDbConfig } from './db_utils.mjs';

const targetDb = process.env.BENCH_DB_NAME || 'drug_visualizer_bench';
const config = getDbConfig(targetDb);

const pool = new pg.Pool({ connectionString: config.connectionString });

try {
  const client = await pool.connect();
  const res = await client.query('SELECT current_database() AS db, inet_server_addr() AS host, inet_server_port() AS port, current_user AS usr');
  client.release();
  await pool.end();

  const { db, host, port, usr } = res.rows[0];

  if (db !== targetDb) {
    console.error(`GUARD CRITICAL VIOLATION: Current database is '${db}', expected '${targetDb}'! ABORTING ALL OPERATIONS.`);
    process.exit(1);
  }

  if (db === 'drug_visualizer_dev' || db.includes('prod')) {
    console.error(`GUARD CRITICAL VIOLATION: Target database cannot be '${db}'! ABORTING.`);
    process.exit(1);
  }

  console.log(`[GUARD PASSED] Positively verified isolated target: DB='${db}', User='${usr}', Host='${host || 'localhost'}', Port=${port}`);
  process.exit(0);
} catch (err) {
  console.error(`GUARD ERROR: Failed to connect or query database: ${err.message}`);
  process.exit(1);
}
