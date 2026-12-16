#!/usr/bin/env bash
set -euo pipefail
APP_DIR=/opt/rj-agri-mart
ARCHIVE="$(realpath "${1:?Pass the release tar.gz path}")"
cd "$APP_DIR"
test -f docker-compose.yml
test -f docker-compose.prod.yml
BACKUP_DIR="/opt/rj-agri-mart-releases/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
compose() { docker compose -f docker-compose.yml -f docker-compose.prod.yml "$@"; }
# Preserve a database backup and the previous application files before updating.
compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "$BACKUP_DIR/database.sql.gz"
python3 - "$ARCHIVE" "$BACKUP_DIR" <<'PY'
import hashlib, json, pathlib, sys, tarfile
app = pathlib.Path('/opt/rj-agri-mart').resolve()
archive, backup = sys.argv[1:]
with tarfile.open(archive) as bundle:
    members = bundle.getmembers()
    manifest = json.load(bundle.extractfile('release-manifest.json'))
    allowed = set(manifest['files']) | {'release-manifest.json'}
    for member in members:
        target = (app / member.name).resolve()
        if not member.isfile() or not target.is_relative_to(app) or member.name not in allowed:
            raise SystemExit('Unsafe archive entry: ' + member.name)
        if member.name in manifest['files']:
            actual = hashlib.sha256(bundle.extractfile(member).read()).hexdigest()
            if actual != manifest['files'][member.name]:
                raise SystemExit('Checksum failed: ' + member.name)
    with tarfile.open(pathlib.Path(backup) / 'previous-code.tar.gz', 'w:gz') as previous:
        for member in members:
            if (app / member.name).is_file():
                previous.add(app / member.name, arcname=member.name, recursive=False)
    bundle.extractall(app, members=members, filter='data')
PY
# Build first so dependency failures do not stop the running containers.
compose build backend frontend
compose up -d --no-deps backend frontend
compose exec -T backend python manage.py check
compose ps
curl --fail --silent --show-error https://rjagrimart.com/ >/dev/null
echo "Deployment complete. Previous code and database: $BACKUP_DIR"
