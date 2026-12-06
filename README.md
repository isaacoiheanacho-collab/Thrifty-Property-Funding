# Thrifty Property Funding

A standalone web platform for the Thrifty Property Funding programme, administered by Thrifty Technologies.

## Project boundary

This is a separate product from Thrifty ROSCA. It must not reuse ROSCA databases, tenants, circles, saver memberships, contribution or payout logic, APIs, or assumptions.

The programme is administered by Thrifty. Applicants are assessed by Thrifty and do not become members merely by submitting an interest application. Membership begins only after Thrifty has approved the application, the applicant has selected a category, required documents have been accepted and signed, and Thrifty has verified acceptance and confirmed membership.

## Technology

- Public website: HTML, CSS and browser JavaScript
- Backend: Node.js, Express and TypeScript
- Database: PostgreSQL (schema and migrations to be designed before collecting real applications)

## Repository layout

- `frontend/public` — public-facing website
- `backend` — API service
- `database/migrations` — database migration notes and, later, versioned SQL
- `docs` — programme boundaries, roadmap and implementation decisions

## Local development

Requirements: Node.js 20 or later and Yarn or npm.

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

The initial API exposes `GET /api/health` and serves the public website. The interest form is intentionally a non-submitting prototype until the privacy notice, lawful basis, data model, security controls and application workflow have been approved.

## Important launch restrictions

Do not publish unapproved category prices, contribution schedules, returns, allocation promises, guarantees, legal claims or regulatory statements. Illustrative figures discussed during planning are not approved programme terms. Obtain specialist UK legal and regulatory review before accepting applications or funds.

Never store signed agreements or identity documents in the public web directory. Private documents require controlled storage, least-privilege access, audit logging and a documented retention policy.
