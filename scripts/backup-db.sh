#!/bin/bash
set -e

BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
DB_NAME="${DB_NAME:-rj_agri_mart_db}"
DB_USER="${DB_USER:-rj_agri_mart_user}"
FILENAME="rj-agri-mart-$TIMESTAMP.sql.gz"

mkdir -p "$BACKUP_DIR"

docker compose exec -T postgres pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_DIR/$FILENAME"

echo "Backup created: $BACKUP_DIR/$FILENAME"
