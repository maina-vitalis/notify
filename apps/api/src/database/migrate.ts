/**
 * Applies pending SQL migrations, then exits. Heroku runs it in the release
 * phase (see the root Procfile), before the new version goes live; a failure
 * cancels that deploy. It uses drizzle-orm's migrator rather than drizzle-kit,
 * which is a devDependency and so is gone after Heroku's build.
 *
 * It records applied migrations in the same table drizzle-kit uses
 * (drizzle.__drizzle_migrations), matched by folder name, so the two stay
 * interchangeable.
 */
import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('[migrate] DATABASE_URL is not set.');
  process.exit(1);
}

// dist/database/migrate.js → apps/api/src/database/migrations (the SQL isn't compiled)
const migrationsFolder = fileURLToPath(
  new URL('../../src/database/migrations', import.meta.url),
);

const db = drizzle({
  connection: {
    connectionString: databaseUrl,
    // same rule as app.module.ts: Heroku Postgres needs SSL, local doesn't
    ssl: databaseUrl.includes('localhost')
      ? false
      : { rejectUnauthorized: false },
  },
});

try {
  console.log(`[migrate] Applying migrations from ${migrationsFolder}`);
  await migrate(db, {
    migrationsFolder,
    migrationsTable: '__drizzle_migrations',
    migrationsSchema: 'drizzle',
  });
  console.log('[migrate] Database is up to date.');
} catch (error) {
  console.error('[migrate] Migration failed:', error);
  process.exitCode = 1;
} finally {
  await db.$client.end();
}
