import {drizzle} from 'drizzle-orm/node-postgres';
import {Pool} from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const databaseUrl = process.env['DATABASE_URL'];
    const useConnectionString = Boolean(databaseUrl && !process.env['SQL_HOST']);

    global._postgresPool = new Pool(
      useConnectionString
        ? {
            connectionString: databaseUrl,
            ssl: process.env['PGSSLMODE'] === 'disable' ? false : {rejectUnauthorized: false},
            max: 10,
            connectionTimeoutMillis: 15000,
          }
        : {
            host: process.env['SQL_HOST'],
            user: process.env['SQL_USER'],
            password: process.env['SQL_PASSWORD'],
            database: process.env['SQL_DB_NAME'],
            max: 10,
            connectionTimeoutMillis: 15000,
          },
    );

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

export const pool = createPool();
export const db = drizzle(pool, {schema});
