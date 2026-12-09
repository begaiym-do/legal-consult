#!/usr/bin/env bash
# Check the database on a local PostgreSQL 16 (developer machine or CI): fresh database,
# Supabase stand-in, all_migrations.sql, seed.sql, then every test in supabase/tests.
# Usage: scripts/db/check-local.sh   (needs psql and a running PostgreSQL with pgTAP)
set -euo pipefail
cd "$(dirname "$0")/../.."
DB="${CHECK_DB:-legal_consult_check}"
PSQL=(env PGOPTIONS=--search_path=public,extensions psql -X -q -v ON_ERROR_STOP=1 ${PGHOST:+-h "$PGHOST"})
"${PSQL[@]}" -d postgres -c "drop database if exists $DB" -c "create database $DB"
"${PSQL[@]}" -d "$DB" -f supabase/local/supabase-stub.sql
"${PSQL[@]}" -d "$DB" -f supabase/all_migrations.sql
"${PSQL[@]}" -d "$DB" -f supabase/seed.sql
fail=0
for t in supabase/tests/*.sql; do
  out=$("${PSQL[@]}" -d "$DB" -t -A -f "$t" 2>&1) || { echo "$out"; echo "FAIL (error): $t"; fail=1; continue; }
  if echo "$out" | grep -qE '^not ok|# Looks like'; then echo "$out" | grep -E '^not ok|#' ; echo "FAIL: $t"; fail=1
  else echo "ok: $t ($(echo "$out" | grep -c '^ok'))"; fi
done
exit $fail
