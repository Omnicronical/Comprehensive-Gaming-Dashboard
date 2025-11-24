import type { Knex } from 'knex';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config: { [key: string]: Knex.Config } = {
  development: {
    client: process.env.DB_CLIENT || 'better-sqlite3',
    connection:
      process.env.DB_CLIENT === 'postgresql'
        ? process.env.DATABASE_URL || {
            host: 'localhost',
            port: 5432,
            user: 'gaming_analytics',
            password: 'dev_password',
            database: 'gaming_analytics_db',
          }
        : {
            filename: process.env.SQLITE_PATH || './data/gaming_analytics.db',
          },
    useNullAsDefault: true, // Required for SQLite
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: 'knex_migrations',
      directory: path.join(__dirname, 'migrations'),
      extension: 'ts',
    },
    seeds: {
      directory: path.join(__dirname, 'seeds'),
      extension: 'ts',
    },
  },

  production: {
    client: process.env.DB_CLIENT || 'postgresql',
    connection: process.env.DATABASE_URL,
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: 'knex_migrations',
      directory: path.join(__dirname, 'migrations'),
      extension: 'ts',
    },
  },
};

export default config;
