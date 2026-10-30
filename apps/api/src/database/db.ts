import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema/index.js';

const isLocal = process.env.DATABASE_URL?.includes('localhost');

export type Database = NodePgDatabase<typeof schema>;
export const db: Database = drizzle({
  connection: {
    connectionString: process.env.DATABASE_URL!,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  },
  schema,
});
