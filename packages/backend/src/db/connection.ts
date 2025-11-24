import knex, { Knex } from 'knex';
import config from './knexfile';

const environment = process.env.NODE_ENV || 'development';

// Check if we should use mock database (no PostgreSQL/Docker available)
const useMockDb = process.env.USE_MOCK_DB === 'true' || !process.env.DATABASE_URL;

let db: any;

if (useMockDb) {
  console.log('⚠️  Using mock in-memory database');
  console.log('   Data will not persist between restarts');
  console.log('   To use PostgreSQL, set DATABASE_URL in .env');
  
  // Use mock database
  const mockDb = await import('./mockDb');
  db = mockDb.default;
} else {
  const knexConfig = config[environment];

  if (!knexConfig) {
    throw new Error(`No database configuration found for environment: ${environment}`);
  }

  db = knex(knexConfig);
}

export default db;
