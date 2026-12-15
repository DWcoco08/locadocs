import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// id = client ms * 1024 + random. As INTEGER PRIMARY KEY it is the rowid: time ordered for date ranges, no extra index write, and conflicts drop retried duplicates.
export const ev = sqliteTable('ev', {
  id: integer().primaryKey(),
  job: text(), // convert job id, null for views
  kind: text(), // viewer Kind or 'none', null for runs
  ok: integer({ mode: 'boolean' }).notNull(),
  ms: integer(), // run duration
  n: integer(), // run file count
})
