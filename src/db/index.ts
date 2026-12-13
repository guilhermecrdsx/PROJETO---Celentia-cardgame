import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const hasExplicitSqlConfig = Boolean(
      process.env.SQL_HOST &&
        process.env.SQL_USER &&
        process.env.SQL_DB_NAME
    );

    global._postgresPool = new Pool(
      hasExplicitSqlConfig
        ? {
            host: process.env.SQL_HOST,
            user: process.env.SQL_USER,
            password: process.env.SQL_PASSWORD,
            database: process.env.SQL_DB_NAME,
            ...(process.env.SQL_PORT ? { port: Number(process.env.SQL_PORT) } : {}),
            max: 10,
            connectionTimeoutMillis: 15000,
            idleTimeoutMillis: 30000,
          }
        : {
            connectionString: process.env.DATABASE_URL,
            max: 10,
            connectionTimeoutMillis: 15000,
            idleTimeoutMillis: 30000,
          }
    );

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

export const pool = createPool();

export const db = drizzle(pool, { schema });


