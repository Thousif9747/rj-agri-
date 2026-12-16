#!/usr/bin/env bash
# Run on the deployment host as Certbot's deploy hook after renewal.
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CERT_DIR="${RENEWED_LINEAGE:-/etc/letsencrypt/live/rjagrimart.com}"
openssl x509 -in "$CERT_DIR/fullchain.pem" -noout -checkend 86400
install -d -m 700 "$PROJECT_DIR/nginx/ssl"
install -m 644 "$CERT_DIR/fullchain.pem" "$PROJECT_DIR/nginx/ssl/fullchain.pem"
install -m 600 "$CERT_DIR/privkey.pem" "$PROJECT_DIR/nginx/ssl/privkey.pem"
cd "$PROJECT_DIR"
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T nginx nginx -t
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T nginx nginx -s reload
