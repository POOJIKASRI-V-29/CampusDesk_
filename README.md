# CampusDesk — Your Campus. One Workspace.

**A centralized, role-based academic workspace designed to simplify how students and professors manage courses, assignments, submissions, and group collaboration.**

<p align="center">
  <a href="https://campusdesk-production-b8c19244.up.railway.app/"><strong>Live Application</strong></a>
  &nbsp; | &nbsp;
  <a href="https://github.com/POOJIKASRI-V-29/CampusDesk_"><strong>GitHub Repository</strong></a>
</p>

CampusDesk brings essential academic workflows into one platform, providing students with a structured space to access coursework and professors with tools to manage courses, monitor submissions, and track academic progress.

Built using React, Tailwind CSS, Node.js, Express, and PostgreSQL, CampusDesk preserves its original group-assignment workflow while extending the platform with course management, professor accounts, enrollment, and individual/group submission support.

---

## Overview

CampusDesk is designed around three core goals:

- **Centralized Coursework:** Organize courses, assignments, deadlines, and submissions in one place.
- **Role-Based Access:** Provide separate experiences for students, professors, and administrators.
- **Simplified Collaboration:** Support individual assignments, group submissions, leader-based acknowledgment, and progress monitoring.

## Features

### Authentication & User Management
- Student registration and JWT-based authentication.
- Secure password hashing using bcrypt.
- Role-based access control.
- Administrator-controlled professor account provisioning.

### Course Management
- Create and manage academic courses.
- Assign courses to professors.
- Enroll students into courses.
- Display course-specific assignment collections.

### Student Workspace
- Role-aware student dashboard.
- Course cards and assignment views.
- Individual and group assignment workflows.
- Assignment acknowledgment and submission status tracking.

### Professor Dashboard
- Professor-specific dashboard.
- Course and assignment management.
- Submission progress monitoring.
- Status-based filtering of submissions.
- Assignment analytics.

### Group Collaboration
- Create and manage student groups.
- Individual and group submission types.
- Group leader identification and management.
- Server-side leader authorization for group acknowledgment.
- Existing group workflow and audit trail preservation.

### Additional Capabilities
- Assignment notifications.
- OneDrive-linked assignment workflow.
- Submission acknowledgment records.
- Responsive interface.
- Light and dark theme support.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| Styling | Tailwind CSS |
| UI & Visualization | Lucide, Recharts |
| Backend | Node.js, Express.js |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| Database | PostgreSQL 16 |
| Containerization | Docker, Docker Compose |

---

## Project Structure

```text
CampusDesk/
│
├── backend/
│   ├── db/
│   │   ├── schema.sql
│   │   └── round2-migration.sql
│   │
│   └── src/
│       ├── routes/
│       │   ├── auth
│       │   ├── courses
│       │   ├── groups
│       │   ├── assignments
│       │   └── dashboard
│       │
│       └── middleware/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       └── pages/
│
├── docs/
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/POOJIKASRI-V-29/CampusDesk_.git
cd CampusDesk_
```

### 2. Configure environment variables

Create your local environment file:

```bash
cp .env.example .env
```

Configure the required environment variables:

- Set a strong, unique `POSTGRES_PASSWORD`.
- Configure a cryptographically random `JWT_SECRET` of at least 32 characters.
- Ensure database credentials match your Docker Compose configuration.

Never commit your `.env` file or expose production credentials.

### 3. Build and start the application

From the project root:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

### 4. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:4000 |
| API Health Check | http://localhost:4000/api/health |

---

## Database Setup & Migration

CampusDesk supports both fresh database initialization and migration from the earlier Task 1 database.

### Fresh Installation

The `schema.sql` file includes the Round 2 database additions. Docker Compose initializes the database using the configured schema.

### Existing Task 1 Database

If you already have a PostgreSQL volume from the earlier version, apply the additive migration once:

```bash
docker compose exec -T db psql \
  -U joineazy \
  -d joineazy \
  < backend/db/round2-migration.sql
```

The default database and user remain `joineazy` for compatibility with the existing database volume.

If you customized these values, use your configured credentials.

**Database safety:** The persistent Docker volume is named `postgres_data`. Avoid running `docker compose down -v` unless you intentionally want to delete your local database.

---

## Professor Account Provisioning

Professor accounts cannot be created through public student registration.

An administrator must provision professor accounts through the protected API.

**Endpoint**

```http
POST /api/auth/professors
Authorization: Bearer <ADMIN_JWT>
Content-Type: application/json
```

**Request Body**

```json
{
  "name": "Professor Name",
  "email": "professor@example.edu",
  "password": "a-long-unique-password"
}
```

After creating a professor account:

1. Sign in using the professor credentials.
2. Create a course.
3. Enroll students using the course enrollment endpoint.

**Student Enrollment**

```http
POST /api/courses/:id/enroll-by-email
```

```json
{
  "email": "student@example.edu"
}
```

---

## API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Authenticate and receive JWT |
| GET | `/api/auth/me` | Retrieve authenticated user |
| POST | `/api/auth/professors` | Provision a professor (admin only) |

### Courses

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/courses` | List accessible courses |
| POST | `/api/courses` | Create a course |
| POST | `/api/courses/:id/enroll-by-email` | Enroll a student |
| GET | `/api/courses/:id/assignments` | Retrieve course assignments |

### Assignments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/assignments` | List assignments |
| POST | `/api/assignments` | Create an assignment |
| PUT | `/api/assignments/:id` | Update an assignment |
| DELETE | `/api/assignments/:id` | Delete an assignment |
| POST | `/api/assignments/:id/confirm` | Acknowledge an assignment |
| GET | `/api/assignments/:id/progress` | View submission progress |
| GET | `/api/assignments/:id/submissions?status=ALL\|PENDING\|ACKNOWLEDGED` | Filter submissions |

### Groups

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/groups` | Retrieve student groups |
| POST | `/api/groups` | Create a group |
| PATCH | `/api/groups/:id/leader` | Update group leader |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/summary` | Retrieve role-aware dashboard counts |
| GET | `/api/dashboard/analytics` | Retrieve professor/admin analytics |

---

## Database Design

The Round 2 implementation introduces the following database additions:

| Table / Field | Purpose |
|---|---|
| `courses` | Stores course information, descriptions, course codes, and professor ownership. |
| `course_students` | Manages student-course enrollment relationships. |
| `assignments.course_id` | Associates assignments with courses. |
| `assignments.submission_type` | Differentiates individual and group assignments. |
| `student_groups.leader_id` | Identifies the current group leader. |
| `submissions` | Stores individual/group acknowledgment and submission metadata. |

Legacy group submission records are retained during migration and backfilled as acknowledged group submissions.

---

## UI/UX Design

CampusDesk follows a modern academic SaaS design language focused on clarity, accessibility, and usability.

### Color Palette

| Color | Hex Code | Usage |
|---|---|---|
| Navy | `#142D4E` | Primary branding |
| Steel Blue | `#2878A8` | Interactive elements |
| Amber | `#E6A34A` | Highlights and accents |
| Mist | `#F2F5F8` | Background surfaces |

### Design Principles

- Clean, card-based layouts.
- Responsive course and assignment grids.
- Clear deadline indicators.
- Compact submission status indicators.
- Role-specific navigation and dashboards.
- Light and dark theme support.

---

## Security Considerations

CampusDesk incorporates several application-level security practices:

- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based route authorization.
- Administrator-only professor provisioning.
- Parameterized database queries.
- Input validation using Zod.
- Environment-based credential management.

Production deployments should additionally use HTTPS, secure token handling, appropriate CORS restrictions, and properly managed secrets.

---

## Deployment

CampusDesk is deployed on Railway.

**Live Application:** https://campusdesk-production-b8c19244.up.railway.app/

**Source Code:** https://github.com/POOJIKASRI-V-29/CampusDesk_

The deployed application is available through the live URL. Local development and self-hosting instructions are provided above.

---

## Project Status

CampusDesk includes the Round 2 course management, professor dashboard, enrollment, and individual/group assignment foundations alongside the preserved original group-assignment workflow.

The application is deployed and available online.

---

**CampusDesk — Your Campus. One Workspace.**
