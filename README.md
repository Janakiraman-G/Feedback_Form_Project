# KauFeedback — QR-Based Patient Feedback System

KauFeedback is a modern, mobile-friendly patient feedback platform designed for hospitals and clinics. Patients can scan QR codes placed in departments or rooms to access a sleek feedback form pre-populated with their exact location and department, while management logs into a real-time, glassmorphism-themed administrative dashboard to view analytics, reviews, and generate new QR signage.

---

## 🚀 Key Features

1. **Patient Feedback Portal**:
   - **QR Integration**: Decodes parameters like `?location=Block+A&department=Cardiology` to lock or auto-select form inputs.
   - **Mobile First Design**: Fully responsive, high-contrast, modern UI featuring micro-animations.
   - **Custom Star Ratings**: Visual 5-star interactive review selector.
   - **Thank You Page**: An animated, reassuring success screen.

2. **Management Analytics Dashboard**:
   - **Key Performance Indicators (KPIs)**: Total submissions, today's submission counts, and overall average ratings.
   - **Auto-Refresh**: Polls endpoints automatically every 30 seconds to keep stats real-time.
   - **Log Stream & Filters**: Full tabular view of responses with instant search and filtering by location, department, or rating.
   - **Dynamic QR Code Generator**: Enables admins to select locations and departments, render high-contrast QR codes, copy the direct link, download as a PNG, or print flyer templates.
   - **Hospital Directory Manager**: Form inputs to add new departments and services/doctors on the fly.

3. **Observability & DevOps (Optional Enhancements)**:
   - **Docker Containers**: Standardized Dockerfiles for quick packaging.
   - **Docker Compose**: Orchestrates PostgreSQL, the Express API, the React client, Prometheus, and Grafana.
   - **Metrics & Scrapes**: Custom request latencies, request counts, and feedback rating gauges exposed via `/metrics` (using `prom-client`).
   - **Grafana Provisioning**: Autoloads Prometheus data source and pre-built KPI dashboards on startup.
   - **Kubernetes & Helm**: Ready-to-use manifests and Helm charts for cloud deployment.
   - **CI/CD**: GitHub Actions workflow.

---

## 🛠 Tech Stack

- **Frontend**: React (Vite, TypeScript, Vanilla CSS, Lucide Icons, HTML5 Canvas QR)
- **Backend**: Node.js (Express, TypeScript, Prisma ORM, Zod validation, JWT, bcryptjs)
- **Database**: PostgreSQL (Prisma schema configured, easily adaptable to SQLite)
- **Monitoring**: Prometheus, Grafana
- **Containers & Orchestration**: Docker, Docker Compose, Kubernetes, Helm

---

## 📂 Project Structure

```text
Feedback_Form_Project/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Handlers for auth, admin, masters, and feedback
│   │   ├── middleware/       # JWT Authentication, validation, and Prometheus metrics
│   │   ├── routes/           # API Endpoint routers
│   │   ├── services/         # Prisma database clients
│   │   └── index.ts          # Main Express listener
│   ├── prisma/
│   │   ├── schema.prisma     # Prisma DB Schema definition (PostgreSQL)
│   │   ├── seed.ts           # Seeding script for admin and masters
│   │   └── migration.sql     # Plain SQL database migration script
│   ├── Dockerfile
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/       # PatientForm, Dashboard, Login, QRGenerator, Navbar
│   │   ├── styles/           # Theme variables & glassmorphic stylesheet
│   │   ├── App.tsx           # Route manager and client state
│   │   └── config.ts         # Dynamic API endpoint resolution
│   ├── Dockerfile
│   └── vite.config.ts
├── k8s/                      # Kubernetes manifests
│   ├── db-deployment.yaml
│   ├── backend-deployment.yaml
│   └── ingress.yaml
├── helm/                     # Helm chart for production installs
├── prometheus/               # Scraper config
│   └── prometheus.yml
├── grafana/                  # Dashboard provisioning
│   └── provisioning/
├── docker-compose.yml
├── .env.example
├── .github/workflows/        # CI/CD pipelines
└── README.md
```
## 🔒 Default Credentials (Seeded)

- **Admin User**: `admin@kaufeedback.com`
- **Admin Password**: `admin123`
- **Grafana Admin User**: `admin`
- **Grafana Admin Password**: `admin`

---
