#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if docker compose ps --status running 2>/dev/null | grep -q wayfare-db; then
  docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -e "DROP DATABASE IF EXISTS wayfare;"'
  docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD"' < db/init.sql
  docker compose restart app
elif systemctl list-units --type=service 2>/dev/null | grep -q wayfare; then
  mysql -uroot -e "DROP DATABASE IF EXISTS wayfare;"
  mysql -uroot < db/init.sql
  systemctl restart wayfare
else
  echo "No running Wayfare deployment found." >&2; exit 1
fi
echo "Lab reset complete."
