#!/usr/bin/env bash
# Run on Codd, after reviewing schema.sql. Requires course permission for a
# private home-directory config readable by your PHP process.
set -euo pipefail
umask 077
schema=${1:-$HOME/snowglide-schema.sql}
config="$HOME/.snowglide-db.json"
[ -f "$schema" ] || { echo "Schema file not found: $schema"; exit 1; }
command -v mysql >/dev/null || { echo 'MySQL CLI missing; contact course staff.'; exit 1; }
php -r 'if(!extension_loaded("mysqli")){fwrite(STDERR,"PHP CLI mysqli is missing; contact course staff.\n");exit(1);}'
if [ -e "$config" ]; then echo 'Private config already exists. No overwrite performed. Move it to a private backup if you need to reconfigure.'; exit 1; fi
printf '%s\n' 'Use only the assigned Codd database and course-supported configuration. Never enter your SSH password unless it is also your assigned MySQL password.'
read -r -p 'Assigned MySQL host: ' SG_HOST
read -r -p 'Assigned MySQL port [3306]: ' SG_PORT
SG_PORT=${SG_PORT:-3306}
read -r -p 'Assigned MySQL database name: ' SG_NAME
read -r -p 'Assigned MySQL username: ' SG_USER
[[ -n "$SG_HOST" && -n "$SG_NAME" && -n "$SG_USER" && "$SG_PORT" =~ ^[0-9]+$ ]] || { echo 'Invalid settings.'; exit 1; }
echo 'Enter your assigned MySQL password at the mysql prompt to import the reviewed schema.'
mysql -h "$SG_HOST" -P "$SG_PORT" -u "$SG_USER" -p "$SG_NAME" < "$schema"
echo 'Schema import completed. Enter the same MySQL password for the private PHP configuration.'
read -r -s -p 'MySQL password: ' SG_PASS; echo
export SG_HOST SG_PORT SG_NAME SG_USER SG_PASS
trap 'unset SG_PASS' EXIT
# File is created atomically, with restrictive permissions, outside public_html.
php -r '$p=$argv[1];$f=fopen($p,"x");if(!$f)exit(1);chmod($p,0600);$x=[];foreach(["HOST","PORT","NAME","USER","PASS"] as $k)$x[$k]=getenv("SG_".$k);fwrite($f,json_encode($x,JSON_THROW_ON_ERROR));fclose($f);' "$config"
unset SG_PASS
echo 'Private config created (0600). Open Snowglide and click Check server connection.'
echo 'If the web PHP process cannot read this file, use the instructor-supported environment configuration; never make the file public or relax its permissions.'
