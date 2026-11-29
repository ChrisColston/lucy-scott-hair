import type { Config } from 'drizzle-kit';

// Reads the connection string from the environment (e.g. .env.local or
// `netlify env:get DATABASE_URL`). Never hardcode it here.
const databaseUrl = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;

if (!databaseUrl) {
  throw new Error('Set DATABASE_URL before running drizzle-kit');
}

export default {
  schema: './lib/schema.ts',
  out: './drizzle',
  driver: 'pg',
  dbCredentials: {
    connectionString: databaseUrl,
  },
} satisfies Config;
