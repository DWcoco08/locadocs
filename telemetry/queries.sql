-- npx wrangler d1 execute locadocs-t --remote --file queries.sql
-- runs per job per day, last 30 days (rowid range, no full scan)
SELECT date(id / 1024000, 'unixepoch') AS date, job, count(*) AS runs FROM ev WHERE id >= (unixepoch() - 30 * 86400) * 1024000 AND job IS NOT NULL GROUP BY date, job ORDER BY date DESC, runs DESC;
-- fail rate per tool, last 30 days
SELECT coalesce(job, 'view:' || kind) AS tool, count(*) AS total, round(100.0 * sum(ok = 0) / count(*), 1) AS fail_pct FROM ev WHERE id >= (unixepoch() - 30 * 86400) * 1024000 GROUP BY tool ORDER BY total DESC;
-- p50 duration of ok runs per job, last 30 days (lower median)
SELECT job, ms AS p50_ms, cnt AS runs FROM (SELECT job, ms, row_number() OVER (PARTITION BY job ORDER BY ms) AS r, count(*) OVER (PARTITION BY job) AS cnt FROM ev WHERE id >= (unixepoch() - 30 * 86400) * 1024000 AND job IS NOT NULL AND ok = 1) WHERE r = (cnt + 1) / 2 ORDER BY runs DESC;
