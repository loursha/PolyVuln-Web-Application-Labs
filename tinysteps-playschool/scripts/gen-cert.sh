#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")/../server/certs" && pwd)"
mkdir -p "$DIR"
openssl req -x509 -newkey rsa:2048 -keyout "$DIR/server.key" -out "$DIR/server.crt" -days 365 -nodes -subj "/C=IN/ST=Tamil Nadu/L=Chennai/O=TinySteps Educare Pvt Ltd/CN=tinysteps.local"
echo "Certificate generated at $DIR"
