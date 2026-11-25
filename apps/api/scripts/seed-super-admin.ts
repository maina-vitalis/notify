import { PasswordHasher } from '@nestjs/authentication';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { config } from 'dotenv';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { user } from '../src/database/schema/user-schema.js';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));

config({
  path: [
    resolve(scriptDirectory, '../.env'),
    resolve(scriptDirectory, '../../../.env'),
  ],
  quiet: true,
});

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];

  if (!value?.trim()) {
    throw new Error(
      `${name} is required. Set it in apps/api/.env or pass it in the environment.`,
    );
  }

  return value;
}

async function seedSuperAdmin(): Promise<void> {
  const databaseUrl = requiredEnvironmentVariable('DATABASE_URL');
  const email = requiredEnvironmentVariable('SUPER_ADMIN_EMAIL')
    .trim()
    .toLowerCase();
  const password = requiredEnvironmentVariable('SUPER_ADMIN_PASSWORD');
  const name = process.env.SUPER_ADMIN_NAME?.trim() || 'Super Administrator';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('SUPER_ADMIN_EMAIL must be a valid email address.');
  }

  if (password.length < 8) {
    throw new Error(
      'SUPER_ADMIN_PASSWORD must be at least 12 characters long.',
    );
  }

  const databaseHostname = new URL(databaseUrl).hostname;
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl:
      databaseHostname === 'localhost' || databaseHostname === '127.0.0.1'
        ? false
        : { rejectUnauthorized: false },
  });
  const database = drizzle({ client: pool });

  try {
    const [existingSuperAdmin] = await database
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email))
      .limit(1);

    const passwordHash = await new PasswordHasher().hash(password);
    const now = new Date();

    const [seededSuperAdmin] = await database
      .insert(user)
      .values({
        id: randomUUID(),
        name,
        email,
        passwordHash,
        platformRole: 'super_admin',
        emailVerified: true,
        banned: false,
        banReason: null,
        banExpires: null,
      })
      .onConflictDoUpdate({
        target: user.email,
        set: {
          name,
          passwordHash,
          platformRole: 'super_admin',
          emailVerified: true,
          banned: false,
          banReason: null,
          banExpires: null,
          updatedAt: now,
        },
      })
      .returning({
        id: user.id,
        name: user.name,
        email: user.email,
        platformRole: user.platformRole,
        emailVerified: user.emailVerified,
      });

    if (!seededSuperAdmin) {
      throw new Error('The super admin could not be seeded.');
    }

    const action = existingSuperAdmin ? 'updated' : 'created';
    console.log(`Super admin ${action} successfully.`);
    console.log(`ID: ${seededSuperAdmin.id}`);
    console.log(`Email: ${seededSuperAdmin.email}`);
    console.log(`Name: ${seededSuperAdmin.name}`);
    console.log(`Role: ${seededSuperAdmin.platformRole}`);
    console.log(`Email verified: ${seededSuperAdmin.emailVerified}`);
  } finally {
    await pool.end();
  }
}

seedSuperAdmin().catch((error: unknown) => {
  console.error('Failed to seed the super admin.');
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
