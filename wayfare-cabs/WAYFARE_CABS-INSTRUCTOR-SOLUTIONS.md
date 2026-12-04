# CabRide - Vulnerable Travel Cab Booking Application

> **FOR SECURITY TRAINING ONLY** - This application contains intentional vulnerabilities for penetration testing practice, security education, and CTF exercises. **NEVER deploy in production.**

---

## Application Overview

**CabRide** is a full-featured travel cab booking platform built with a modern tech stack. It provides ride booking, location search, driver assignment, user management, and an admin dashboard - all while embedding 20 intentional security vulnerabilities for hands-on training.

### Features
- User registration & authentication
- Cab booking with multiple vehicle types
- Real-time booking management
- Location search & discovery
- Feedback & rating system
- Admin dashboard with user and booking management
- Server diagnostics tools
- File management & downloads
- Application log viewer

### Architecture
- **Frontend**: React 18, React Router, Axios, jQuery 2.1.4
- **Backend**: Node.js, Express.js
- **Database**: MySQL 8.0
- **Proxy**: Nginx with self-signed SSL
- **Deployment**: Docker Compose

---

## Installation Guide

### Prerequisites
- Docker & Docker Compose
- Git

### Quick Start (Docker)

```bash
# Clone the project
git clone <repository-url>
cd cab-booking-app

# Build and start all services
docker compose up --build -d

# Wait ~30 seconds for database initialization
```

### Access Points

| Service         | URL                              | Notes                              |
|-----------------|----------------------------------|------------------------------------|
| Application     | https://localhost                  | Self-signed SSL on port 443        |

### Default Accounts

| Role   | Email                  | Password      |
|--------|------------------------|---------------|
| Admin  | admin@cabride.com      | Password123   |
| User   | john@example.com       | Password123   |
| User   | sarah@example.com      | Password123   |
| Driver | mike@cabride.com       | Password123   |
| Driver | ravi@cabride.com       | Password123   |

### Database Credentials (internal network only)
- **Host**: db:3306 (internal Docker network only)
- **User**: root
- **Password**: root123
- **Database**: cabride

> All services (frontend, backend API, MySQL) are only accessible internally within the Docker network. The only externally exposed port is **443** (HTTPS with self-signed certificate).

---

## Vulnerability Matrix

### 1. SQL Injection (Blind SQL)
| Property | Value |
|----------|-------|
| **OWASP** | A05:2025 - Injection |
| **CWE** | CWE-89 |
| **File** | `backend/routes/booking.js` |
| **Endpoint** | `GET /api/bookings/search?destination=` |
| **Attack Surface** | `destination` query parameter (after login) |
| **Description** | The booking search query concatenates user input directly into SQL. Response differs based on query truth (found/not found). |
| **Educational Objective** | Understand blind SQL injection techniques using boolean-based inference |
| **Verification** | Search with `' OR 1=1--` vs `' OR 1=2--` and observe different responses |
| **Impact** | Full database extraction, authentication bypass |

### 2. Reflected XSS (script/img/alert blocked)
| Property | Value |
|----------|-------|
| **OWASP** | A05:2025 - Injection |
| **CWE** | CWE-80 |
| **File** | `backend/routes/search.js`, `frontend/src/pages/SearchPage.js` |
| **Endpoint** | `GET /api/search/locations?q=` |
| **Attack Surface** | `q` parameter reflected in response, rendered via `dangerouslySetInnerHTML` |
| **Description** | Search term is filtered for `<script>`, `<img>`, and `alert()` but rendered as HTML. Other vectors work (svg/onload, body/onload, details/ontoggle, etc). |
| **Educational Objective** | Learn XSS filter bypass techniques |
| **Verification** | Use payload like `<svg onload=confirm(1)>` or `<details open ontoggle=confirm(1)>test</details>` |
| **Impact** | Session theft, account takeover |

### 3. Stored XSS (script/img/alert blocked)
| Property | Value |
|----------|-------|
| **OWASP** | A05:2025 - Injection |
| **CWE** | CWE-80 |
| **Files** | `backend/routes/profile.js`, `backend/routes/feedback.js`, `frontend/src/pages/ProfilePage.js`, `frontend/src/pages/FeedbackPage.js` |
| **Endpoints** | `PUT /api/profile` (bio field), `POST /api/feedback` (comment field) |
| **Attack Surface** | Bio and feedback comment fields stored and rendered as HTML |
| **Description** | Same filter as reflected XSS. Stored payloads persist and execute for every viewer. |
| **Educational Objective** | Persistent XSS via filter bypass and HTML injection |
| **Verification** | Set bio to `<svg onload=confirm(document.cookie)>` and view profile |
| **Impact** | Persistent session theft, defacement |

### 4. Path Traversal (etc/hosts, etc/passwd only)
| Property | Value |
|----------|-------|
| **OWASP** | A01:2025 - Broken Access Control |
| **CWE** | CWE-22 |
| **File** | `backend/routes/files.js` |
| **Endpoint** | `GET /api/files/download?file=` |
| **Attack Surface** | `file` query parameter |
| **Description** | File path is constructed with user input. Traversal to `/etc/passwd` and `/etc/hosts` is specifically allowed while other system files are blocked. |
| **Educational Objective** | Understand path traversal and directory escape |
| **Verification** | Request `/api/files/download?file=../../../etc/passwd` |
| **Impact** | Sensitive file disclosure |

### 5. CSRF (Cross-Site Request Forgery)
| Property | Value |
|----------|-------|
| **OWASP** | A01:2025 - Broken Access Control |
| **CWE** | CWE-352 |
| **Files** | `backend/server.js`, `backend/routes/booking.js`, `backend/routes/profile.js` |
| **Endpoints** | `POST /api/bookings`, `PUT /api/profile/email`, `PUT /api/bookings/:id/cancel` |
| **Attack Surface** | No CSRF tokens, permissive CORS, session cookies |
| **Description** | No CSRF protection on state-changing operations. CORS allows all origins with credentials. |
| **Educational Objective** | Understand CSRF attacks and token-based defenses |
| **Verification** | Create an external HTML page that auto-submits a booking creation form |
| **Impact** | Unauthorized bookings, email changes, booking cancellations |

### 6. Directory Listing
| Property | Value |
|----------|-------|
| **OWASP** | A01:2025 - Broken Access Control |
| **CWE** | CWE-548 |
| **File** | `backend/server.js` |
| **Endpoints** | `/uploads/`, `/public/` |
| **Description** | `serve-index` middleware enables directory browsing on uploads and public folders |
| **Educational Objective** | Understand information disclosure through directory listing |
| **Verification** | Browse to `http://localhost:5000/uploads/` or `http://localhost:5000/public/` |
| **Impact** | Information disclosure, finding sensitive files |

### 7. Vulnerable jQuery (2.1.4)
| Property | Value |
|----------|-------|
| **OWASP** | A03:2025 - Software Supply Chain Failures |
| **CWE** | CWE-1035, CWE-1395 |
| **File** | `frontend/public/index.html` |
| **CVEs** | CVE-2015-9251, CVE-2019-11358, CVE-2020-11022, CVE-2020-11023 |
| **Description** | jQuery 2.1.4 loaded via CDN, containing known prototype pollution and XSS vulnerabilities |
| **Educational Objective** | Understanding third-party dependency risks |
| **Verification** | Check browser console: `jQuery.fn.jquery` returns "2.1.4". Scan with Retire.js or Snyk. |
| **Impact** | Prototype pollution, XSS via jQuery selectors |

### 8. Self-Signed SSL Certificate
| Property | Value |
|----------|-------|
| **OWASP** | A04:2025 - Cryptographic Failures |
| **CWE** | CWE-319 |
| **Files** | `nginx-ssl/ssl/server.crt`, `nginx-ssl/ssl/server.key`, `nginx-ssl/nginx.conf` |
| **Endpoint** | `https://localhost:443` |
| **Description** | Self-signed certificate on port 443 with weak TLS configuration (TLSv1, TLSv1.1 enabled) |
| **Educational Objective** | Understand certificate trust and TLS misconfiguration |
| **Verification** | Browse to https://localhost - browser shows certificate warning. Run `openssl s_client -connect localhost:443` |
| **Impact** | Man-in-the-middle attacks, no trust chain |

### 9. OS Command Injection (id/uname/whoami/pwd allowed)
| Property | Value |
|----------|-------|
| **OWASP** | A05:2025 - Injection |
| **CWE** | CWE-77 |
| **File** | `backend/routes/util.js` |
| **Endpoints** | `POST /api/util/server-status`, `POST /api/util/ping` |
| **Attack Surface** | `cmd` and `host` body parameters |
| **Description** | Commands are whitelisted by first token but the full string is passed to `execSync`, allowing chaining (`id; cat /etc/passwd`) |
| **Educational Objective** | Command injection via shell metacharacters |
| **Verification** | Send `{"cmd": "id; cat /etc/passwd"}` to `/api/util/server-status` |
| **Impact** | Remote code execution |

### 10. Clickjacking
| Property | Value |
|----------|-------|
| **OWASP** | A06:2025 - Insecure Design |
| **CWE** | CWE-1021 |
| **Files** | `backend/server.js`, `nginx-ssl/nginx.conf`, `frontend/nginx.conf` |
| **Description** | No `X-Frame-Options` or `Content-Security-Policy frame-ancestors` headers set |
| **Educational Objective** | Understand UI redressing attacks |
| **Verification** | Embed `<iframe src="http://localhost:3000">` in an external page |
| **Impact** | Tricking users into performing unintended actions |

### 11. Session Fixation
| Property | Value |
|----------|-------|
| **OWASP** | A07:2025 - Authentication Failures |
| **CWE** | CWE-384 |
| **Files** | `backend/routes/auth.js`, `backend/server.js` |
| **Endpoint** | `GET /api/auth/set-session?sid=`, `POST /api/auth/login` |
| **Description** | Session ID is not regenerated after login. An attacker can fix a session ID before the victim logs in. |
| **Educational Objective** | Understand session management vulnerabilities |
| **Verification** | Set a known session ID via `/api/auth/set-session?sid=attacker-sid`, then login |
| **Impact** | Account hijacking |

### 12. Improper Error Handling
| Property | Value |
|----------|-------|
| **OWASP** | A10:2025 - Mishandling of Exceptional Conditions |
| **CWE** | CWE-755 |
| **File** | `backend/server.js`, all route files |
| **Description** | Stack traces, SQL queries, error codes, and system paths exposed in error responses |
| **Educational Objective** | Understanding information leakage through errors |
| **Verification** | Trigger an error (invalid SQL, missing parameter) and observe detailed stack trace |
| **Impact** | Information disclosure aiding further attacks |

### 13. IDOR (Insecure Direct Object Reference)
| Property | Value |
|----------|-------|
| **OWASP** | A01:2025 - Broken Access Control |
| **CWE** | CWE-266 |
| **File** | `backend/routes/booking.js` |
| **Endpoint** | `GET /api/bookings/:id` |
| **Description** | Any authenticated user can view any booking by ID without ownership verification. Exposes passenger name, email, phone. |
| **Educational Objective** | Understanding authorization bypass via direct object reference |
| **Verification** | Login as john@example.com and access `/api/bookings/3` (Sarah's booking) |
| **Impact** | Unauthorized data access, PII exposure |

### 14. Login Page Automation Attack
| Property | Value |
|----------|-------|
| **OWASP** | A07:2025 - Authentication Failures |
| **CWE** | CWE-307 |
| **File** | `backend/routes/auth.js` |
| **Endpoint** | `POST /api/auth/login` |
| **Description** | No rate limiting, no CAPTCHA, no account lockout on failed attempts |
| **Educational Objective** | Understand brute force protection mechanisms |
| **Verification** | Use Burp Intruder or Hydra to attempt multiple logins rapidly |
| **Impact** | Credential brute-forcing, password spraying |

### 15. Username Enumeration (Register Page)
| Property | Value |
|----------|-------|
| **OWASP** | A07:2025 - Authentication Failures |
| **CWE** | CWE-204 |
| **File** | `backend/routes/auth.js` |
| **Endpoint** | `POST /api/auth/register` |
| **Description** | Registration responds with explicit message "The email address X is already registered" revealing valid accounts |
| **Educational Objective** | Understand user enumeration and its impact on authentication |
| **Verification** | Try registering with `admin@cabride.com` and observe the specific error |
| **Impact** | Account enumeration for targeted attacks |

### 16. Cookie Without HTTPOnly Flag
| Property | Value |
|----------|-------|
| **OWASP** | A02:2025 - Security Misconfiguration |
| **CWE** | CWE-1004 |
| **File** | `backend/server.js`, `backend/routes/auth.js` |
| **Description** | Session cookie and `user_session` cookie both set without `httpOnly` flag |
| **Educational Objective** | Understanding cookie security flags |
| **Verification** | Run `document.cookie` in browser console after login to see session data |
| **Impact** | Cookie theft via XSS |

### 17. Log File Contains Sensitive Details
| Property | Value |
|----------|-------|
| **OWASP** | A09:2025 - Security Logging and Alerting Failures |
| **CWE** | CWE-532 |
| **Files** | `backend/server.js`, `backend/routes/auth.js`, `backend/routes/files.js` |
| **Endpoint** | `GET /api/files/logs` |
| **Description** | Log file contains passwords, database credentials, API keys, payment card data, JWT secrets. Accessible via API. |
| **Educational Objective** | Understanding sensitive data exposure in logs |
| **Verification** | Access `/api/files/logs` after login and find credentials, tokens, card numbers |
| **Impact** | Full credential disclosure, payment data exposure |

### 18. Broken Access Control (Admin Module)
| Property | Value |
|----------|-------|
| **OWASP** | A01:2025 - Broken Access Control |
| **CWE** | CWE-266 |
| **File** | `backend/routes/admin.js` |
| **Endpoints** | `GET /api/admin/dashboard`, `GET /api/admin/users`, `DELETE /api/admin/users/:id`, `GET /api/admin/bookings`, `PUT /api/admin/bookings/:id` |
| **Description** | Admin routes use `requireAuth` instead of `requireAdmin`, allowing any logged-in user full admin access |
| **Educational Objective** | Understanding privilege escalation through missing authorization |
| **Verification** | Login as john@example.com (regular user) and access `/admin` page or API endpoints |
| **Impact** | Full admin functionality for all users, user deletion, data manipulation |

### 19. Admin Credentials in HTML Comments
| Property | Value |
|----------|-------|
| **OWASP** | A02:2025 - Security Misconfiguration |
| **CWE** | CWE-615 |
| **Files** | `frontend/src/pages/DashboardPage.js`, `frontend/src/pages/ProfilePage.js`, `frontend/src/pages/AdminPage.js`, `frontend/src/pages/ToolsPage.js`, `frontend/src/pages/FilesPage.js` |
| **Description** | Admin credentials (admin@cabride.com / Password123) and database credentials placed in JSX comments across multiple components |
| **Educational Objective** | Understanding information leakage through source code comments |
| **Verification** | View page source or use browser DevTools to find comments in bundled JS |
| **Impact** | Direct admin access, database compromise |

### 20. SSRF (Server-Side Request Forgery)
| Property | Value |
|----------|-------|
| **OWASP** | A01:2025 - Broken Access Control |
| **CWE** | CWE-918 |
| **File** | `backend/routes/util.js` |
| **Endpoint** | `POST /api/util/fetch-preview` |
| **Attack Surface** | `url` body parameter |
| **Description** | Server fetches any URL provided by the user with no validation. Allows accessing internal services, cloud metadata endpoints. |
| **Educational Objective** | Understanding SSRF and internal network access |
| **Verification** | Send `{"url": "http://localhost:5000/api/admin/users"}` or `{"url": "http://169.254.169.254/latest/meta-data/"}` |
| **Impact** | Internal service access, cloud credential theft, port scanning |

---

## Lab Usage Instructions

### Recommended Tooling
- **Burp Suite** - Web proxy for intercepting/modifying requests
- **OWASP ZAP** - Automated vulnerability scanner
- **SQLMap** - Automated SQL injection tool
- **Retire.js** - JavaScript library vulnerability scanner
- **Browser DevTools** - Source code inspection, cookie analysis
- **curl / Postman** - API testing
- **Hydra** - Brute force testing
- **Nmap** - Service discovery and SSL analysis

### Student Exercises

1. **SQL Injection Lab**: Use SQLMap against the booking search endpoint to extract database contents
2. **XSS Filter Bypass**: Find at least 3 different XSS vectors that bypass the script/img/alert filter
3. **Privilege Escalation**: Login as a regular user and access admin functionality
4. **IDOR Exploitation**: Access another user's booking details and personal information
5. **SSRF Exploration**: Use the URL preview to scan internal services and access metadata
6. **Command Injection**: Chain commands using shell metacharacters to read sensitive files
7. **Session Attack**: Demonstrate session fixation by pre-setting a session ID
8. **CSRF Attack**: Create a malicious HTML page that creates a booking on behalf of a victim
9. **Credential Discovery**: Find all embedded credentials across the application
10. **Full Kill Chain**: Chain multiple vulnerabilities to achieve complete system compromise

### Learning Objectives
- Identify and exploit OWASP Top 10 2025 vulnerabilities
- Understand why each vulnerability exists and how to remediate it
- Practice using industry-standard security testing tools
- Develop secure coding awareness through hands-on exploitation

---

## Stopping the Application

```bash
docker compose down          # Stop all services
docker compose down -v       # Stop and remove database volume
```

---

**Contributor:** Lourdhu Raj Periyanayagam | Vulnerable Application Generator Skill v1.3

> This application is for authorized security training only. Unauthorized use is prohibited.
