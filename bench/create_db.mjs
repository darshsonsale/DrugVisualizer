import { pg, getDbConfig } from './db_utils.mjs';

const targetDb = 'drug_visualizer_bench';
const config = getDbConfig(targetDb);

const pool = new pg.Pool({
  host: config.host,
  port: config.port,
  user: config.user,
  password: config.password,
  database: 'postgres',
});

try {
  const client = await pool.connect();
  console.log(`Connected to maintenance database 'postgres' on ${config.host}:${config.port} as ${config.user}`);

  const checkRes = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb]);
  if (checkRes.rowCount > 0) {
    console.log(`Database '${targetDb}' already exists.`);
    client.release();
    await pool.end();

    // Inspect existing bench DB
    const benchPool = new pg.Pool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: targetDb
    });
    const bClient = await benchPool.connect();
    const tablesRes = await bClient.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'"
    );
    bClient.release();
    await benchPool.end();

    console.log(`Existing '${targetDb}' contains ${tablesRes.rowCount} tables:`, tablesRes.rows.map(r => r.table_name).join(', ') || 'none');
    console.log('Proceeding with existing benchmark database without recreating it.');
    process.exit(0);
  }

  console.log(`Database '${targetDb}' does not exist. Creating '${targetDb}' now...`);
  await client.query(`CREATE DATABASE "${targetDb}"`);
  console.log(`Database '${targetDb}' created successfully.`);

  const verifyRes = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb]);
  if (verifyRes.rowCount === 0) {
    throw new Error(`Failed to verify creation of '${targetDb}'!`);
  }
  console.log(`Positive verification confirmed: '${targetDb}' is ready.`);

  client.release();
  await pool.end();
  process.exit(0);
} catch (err) {
  console.error(`Database setup error: ${err.message}`);
  process.exit(1);
}
