import { defineConfig } from 'drizzle-kit'

// Generate only; wrangler applies the SQL (migrations_dir in wrangler.toml).
export default defineConfig({ dialect: 'sqlite', schema: './schema.ts', out: './drizzle' })
