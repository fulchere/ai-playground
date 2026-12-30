#!/usr/bin/env bash
# Import Supabase dumps into the Studio ai_playground DB.
# Run ON THE STUDIO after db/migrations have been applied.
#
#   ./db/import-supabase-dump.sh /path/to/forgekit-public-data.sql[.gz]
#
# Expects, next to the public dump, an auth dump named
# <public-dump-basename>-auth.sql (data-only, --schema=auth
# --table=auth.users --table=auth.identities). Identity rows are merged
# FIRST so the profiles -> users foreign key is satisfied when the public
# data (which includes profiles) is restored.
set -euo pipefail

DUMP="${1:?dump file required (.sql or .sql.gz)}"
DB="${DATABASE:-ai_playground}"
PSQL="/opt/homebrew/opt/postgresql@18/bin/psql"
HERE="$(dirname "$0")"

if [[ "$DUMP" == *.gz ]]; then
  gunzip -c "$DUMP" > /tmp/forgekit-public-data.sql
  DUMP=/tmp/forgekit-public-data.sql
fi

AUTH_DUMP="${DUMP%.sql}-auth.sql"
if [[ -f "$AUTH_DUMP" ]]; then
  echo "staging auth.users + auth.identities ..."
  "$PSQL" -d "$DB" -v ON_ERROR_STOP=1 -q <<'SQL'
create schema if not exists auth_import;
create table if not exists auth_import.users (
  id uuid primary key, email text, email_confirmed_at timestamptz,
  created_at timestamptz, updated_at timestamptz, last_sign_in_at timestamptz
);
create table if not exists auth_import.identities (
  id uuid primary key, user_id uuid not null, provider text not null,
  provider_id text, identity_data jsonb not null default '{}'::jsonb
);
SQL
  "$PSQL" -d "$DB" -v ON_ERROR_STOP=1 -q -f "$AUTH_DUMP"
  echo "merging identities into public.users ..."
  "$PSQL" -d "$DB" -v ON_ERROR_STOP=1 -q -f "$HERE/import/merge-auth-identities.sql"
else
  echo "WARNING: $AUTH_DUMP not found — public.users will stay empty and the public data restore may fail on the profiles FK. Restore auth identities before cutover."
fi

echo "restoring public data into $DB ..."
"$PSQL" -d "$DB" -v ON_ERROR_STOP=1 -q -f "$DUMP"

"$PSQL" -d "$DB" -Atc "select 'users=' || count(*) from public.users;" \
  -Atc "select 'profiles=' || count(*) from public.profiles;" \
  -Atc "select 'api_keys=' || count(*) from public.api_keys;" \
  -Atc "select 'usage_events=' || count(*) from public.usage_events;"
