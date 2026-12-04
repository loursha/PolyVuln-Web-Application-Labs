#!/usr/bin/env bash
# Generate a self-signed SSL certificate for the lab.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/../server/certs" && pwd)"
mkdir -p "$DIR"
openssl req -x509 -newkey rsa:2048 \
  -keyout "$DIR/server.key" -out "$DIR/server.crt" \
  -days 365 -nodes \
  -subj "/C=IN/ST=Tamil Nadu/L=Chennai/O=Wayfare Cabs Pvt Ltd/CN=wayfare.local"
echo "Certificate generated at $DIR"
