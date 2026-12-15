#!/usr/bin/env bash
# Local development ONLY: existing local MySQL database with Snowglide schema.
set -euo pipefail
cd "$(dirname "$0")/.."
php -r 'if(!extension_loaded("mysqli")){fwrite(STDERR,"PHP mysqli is missing. Install PHP with mysqli before using accounts.\n");exit(1);}'
read -r -p 'Local MySQL host [127.0.0.1]: ' PUZZLE_DB_HOST
PUZZLE_DB_HOST=${PUZZLE_DB_HOST:-127.0.0.1}
read -r -p 'Local MySQL port [3306]: ' PUZZLE_DB_PORT
PUZZLE_DB_PORT=${PUZZLE_DB_PORT:-3306}
read -r -p 'Local test database: ' PUZZLE_DB_NAME
read -r -p 'Local MySQL username: ' PUZZLE_DB_USER
read -r -s -p 'Local MySQL password: ' PUZZLE_DB_PASS; echo
export PUZZLE_DB_HOST PUZZLE_DB_PORT PUZZLE_DB_NAME PUZZLE_DB_USER PUZZLE_DB_PASS
printf '%s\n' 'Open http://127.0.0.1:8000 — local development only; Codd is required for submission.'
exec php -S 127.0.0.1:8000
