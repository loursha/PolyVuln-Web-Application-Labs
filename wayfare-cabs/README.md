# Wayfare Cabs

A PolyVuln web application lab. Wayfare Cabs is a fictional ride-booking service in Chennai. It looks and behaves like a real cab app, and it is intentionally insecure.

Your job is to find the weaknesses yourself. This README tells you how to run the application, not where to look.

> **Warning.** This application is deliberately vulnerable. Run it only on an isolated lab network or on your own machine. Never expose it to the internet, and never reuse any of its passwords or keys elsewhere.

## What is in the app

The rider app has a home page with a booking widget (16 pickup/drop points across Chennai, four ride types: auto, mini, sedan, SUV), fare estimates, promo codes, ride history with driver details, ride feedback, a help centre with search, and an account page with profile photo import, email and name management.

The admin panel has a revenue dashboard with charts, ride management, driver management, user management and promo code listing.

## Architecture

```
Browser ──HTTP/HTTPS──▶ Node.js / Express (port 8080 + 443 self-signed)
                        ├── serves the built React SPA
                        ├── REST API under /api
                        └── MySQL 8 (wayfare database)
```

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Recharts, Lucide icons, Vite 5 |
| Backend | Node.js 18, Express, bcryptjs, mysql2, helmet |
| Database | MySQL 8.0 |
| Deployment | Docker Compose, or local install |

## Quick start with Docker

```bash
git clone https://github.com/loursha/PolyVuln-Web-Application-Labs.git
cd PolyVuln-Web-Application-Labs/wayfare-cabs
./scripts/gen-cert.sh        # generate the self-signed SSL certificate
docker compose up -d --build
```

The first start takes a minute or two while MySQL loads the seed. Then open **http://localhost:8080** or **https://localhost** (accept the self-signed cert warning).

```bash
docker compose logs -f app      # follow the application log
docker compose down              # stop the lab
docker compose down -v           # stop and delete the database volume
./scripts/reset-lab.sh           # restore seed data and restart
```

## Running without Docker

```bash
# 1. MySQL 8 running locally
mysql -uroot < db/init.sql

# 2. Generate cert
./scripts/gen-cert.sh

# 3. API
cd server && npm install
DB_HOST=127.0.0.1 DB_USER=wayfare DB_PASSWORD=WFApp2024 DB_NAME=wayfare npm start

# 4. Storefront (dev mode with hot reload)
cd client && npm install && npm run dev     # http://localhost:5173

# For production: npm run build in client/ and copy client/dist to server/public
```

## Seed data

The database starts with 7 users, 6 drivers, 38 rides and 3 promo codes. You can register your own account, or use this demo rider:

| Role | Username | Password |
|---|---|---|
| Rider | priya.rider | Chennai@123 |

Instructors receive admin and staff credentials separately.

## Resetting between sessions

Run `./scripts/reset-lab.sh` to restore the seed database and restart the app.

## Recommended tooling

A browser with developer tools, Burp Suite Community or OWASP ZAP, `curl`, a content discovery tool (ffuf, feroxbuster, gobuster) with SecLists wordlists, sqlmap, and `openssl s_client` for certificate inspection.

## Rules of engagement

Attack only your own lab instance. Stay within the application and its container. Write up each finding with the request that proves it, the impact, and how you would fix it.

---

© PolyVuln 2026
