import { pg, getDbConfig } from './db_utils.mjs';

const config = getDbConfig('drug_visualizer_bench');
const pool = new pg.Pool({ connectionString: config.connectionString });

const client = await pool.connect();

console.log('========================================================================');
console.log(' SECTION 1: SEED VERIFICATION (Actual Database Measurements)');
console.log('========================================================================\n');

// 1. Current DB Check
const curDbRes = await client.query('SELECT current_database() AS db');
console.log(`Connected Database: ${curDbRes.rows[0].db}`);
if (curDbRes.rows[0].db !== 'drug_visualizer_bench') {
  console.error('Target violation! Exiting.');
  process.exit(1);
}

// 2. Drugs Count
const drugsRes = await client.query('SELECT id, name FROM drugs ORDER BY name ASC');
console.log(`\nDrugs Count: ${drugsRes.rowCount} (Expected: 4)`);
drugsRes.rows.forEach(r => console.log(` - [${r.id}] ${r.name}`));

// 3. Nodes per Drug Pathway
const nodesPerDrugRes = await client.query(`
  SELECT p.drug_id, d.name AS drug_name, COUNT(n.id)::int AS node_count
  FROM pathways p
  JOIN drugs d ON d.id = p.drug_id
  JOIN pathway_nodes n ON n.pathway_id = p.id
  GROUP BY p.drug_id, d.name
  ORDER BY d.name ASC;
`);
console.log('\nPathway Nodes per Drug:');
let totalNodes = 0;
nodesPerDrugRes.rows.forEach(r => {
  totalNodes += r.node_count;
  console.log(` - ${r.drug_name} (${r.drug_id}): ${r.node_count} nodes`);
});
console.log(`Total Nodes: ${totalNodes} (Expected: 27 nodes across 4 drugs: 7, 7, 8, 5)`);

// 4. Edges Count
const edgesRes = await client.query('SELECT COUNT(*)::int AS edge_count FROM pathway_edges');
console.log(`\nPathway Edges Count: ${edgesRes.rows[0].edge_count} (Expected: 23)`);

// 5. Domain Tables Count
const tablesRes = await client.query(`
  SELECT table_name 
  FROM information_schema.tables 
  WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE'
    AND table_name NOT IN ('schema_migrations')
  ORDER BY table_name ASC;
`);
console.log(`\nDomain Tables Count: ${tablesRes.rowCount} (Expected: 13 domain tables, excluding schema_migrations)`);
tablesRes.rows.forEach(r => console.log(` - ${r.table_name}`));

// 6. Pathway & Quiz association for each drug
const pathwayQuizRes = await client.query(`
  SELECT 
    d.id AS drug_id,
    d.name AS drug_name,
    COUNT(DISTINCT p.id)::int AS pathway_count,
    COUNT(DISTINCT q.id)::int AS quiz_count
  FROM drugs d
  LEFT JOIN pathways p ON p.drug_id = d.id
  LEFT JOIN quizzes q ON q.drug_id = d.id
  GROUP BY d.id, d.name
  ORDER BY d.name ASC;
`);
console.log('\nPathway & Quiz Verification per Drug:');
pathwayQuizRes.rows.forEach(r => {
  console.log(` - ${r.drug_name}: Pathways=${r.pathway_count}, Quizzes=${r.quiz_count}`);
});

client.release();
await pool.end();
