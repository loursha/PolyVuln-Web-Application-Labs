# TinySteps Playschool

A PolyVuln web application lab. TinySteps is a fictional playschool in Chennai with a parent portal for tracking children's attendance, daily reports and fees. It looks and behaves like a real school management app, and it is intentionally insecure.

Your job is to find the weaknesses yourself. This README tells you how to run the application, not where to look.

> **Warning.** This application is deliberately vulnerable. Run it only on an isolated lab network or on your own machine. Never expose it to the internet.

## What is in the app

The parent portal has a landing page with programs (Playgroup, Nursery, LKG, UKG), parent registration, a dashboard showing children's attendance and fee status, child detail pages with daily teacher reports and parent comments, a photo gallery, a teacher directory with search, a help centre with FAQs, and account settings.

The admin panel has a dashboard with fee collection charts and program distribution, enquiry management, children listing, user management and teacher management.

## Architecture

```
Browser ──HTTP/HTTPS──▶ Node.js / Express (port 8080 + 443 self-signed)
                        ├── serves the built React SPA
                        ├── REST API under /api
                        └── MySQL 8 (tinysteps database)
```

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Recharts, Lucide icons, Vite 5 |
| Backend | Node.js 18, Express, bcryptjs, mysql2, helmet |
| Database | MySQL 8.0 |

## Quick start with Docker

```bash
git clone https://github.com/loursha/PolyVuln-Web-Application-Labs.git
cd PolyVuln-Web-Application-Labs/tinysteps-playschool
./scripts/gen-cert.sh
docker compose up -d --build
```

Open **http://localhost:8080** or **https://localhost** (accept the cert warning).

```bash
docker compose logs -f app        # follow logs
docker compose down -v            # stop and delete data
./scripts/reset-lab.sh            # restore seed data
```

## Seed data

The database has 7 users (1 admin, 1 staff, 5 parents), 7 children, 5 teachers, attendance records, daily reports, fee records and 3 admission enquiries. Register your own account, or use this demo parent:

| Role | Email | Password |
|---|---|---|
| Parent | deepa.m@gmail.com | Deepa@Parent1 |

Instructors receive admin credentials separately.

## Recommended tooling

Browser dev tools, Burp Suite or ZAP, curl, ffuf/gobuster with SecLists, sqlmap, openssl s_client, retire.js.

---

© PolyVuln 2026
