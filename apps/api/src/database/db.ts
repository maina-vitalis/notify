import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema/index.js';

console.log(process.env.DATABASE_URL);

export type Database = NodePgDatabase<typeof schema>;
export const db: Database = drizzle(process.env.DATABASE_URL!, { schema });
