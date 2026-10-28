import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const backendDir = path.resolve(projectRoot, 'backend');

const pgPath = pathToFileURL(path.resolve(backendDir, 'node_modules', 'pg', 'lib', 'index.js')).href;
const dotenvPath = pathToFileURL(path.resolve(backendDir, 'node_modules', 'dotenv', 'lib', 'main.js')).href;

const { default: pg } = await import(pgPath);
const { default: dotenv } = await import(dotenvPath);

dotenv.config({ path: path.resolve(backendDir, '.env') });

export { pg, dotenv, backendDir, projectRoot };

export function getDbConfig(targetDatabase = 'drug_visualizer_bench') {
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT || '5432', 10);
  const user = process.env.DB_USER || 'postgres';
  const password = process.env.DB_PASSWORD || '';
  
  const connectionString = process.env.DATABASE_URL || `postgresql://${user}:${encodeURIComponent(password)}@${host}:${port}/${targetDatabase}`;

  return {
    host,
    port,
    user,
    password,
    database: targetDatabase,
    connectionString,
  };
}
