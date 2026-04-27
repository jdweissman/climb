# 🧗 Climb

**Outbound for founders who hate outbound.**

AI-powered sales development automation. Import prospects, create campaigns, and let AI handle personalization and follow-ups.

---

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local dev without Docker)
- PostgreSQL 15+ (if running locally)

### Option 1: Docker Compose (Recommended)

```bash
# Clone and enter the repo
git clone <repo-url> climb
cd climb

# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
# OPENAI_API_KEY=sk-...

# Start all services
docker-compose up -d

# Access the app
# Frontend: http://localhost:5173
# Backend: http://localhost:3001
# Database: localhost:5432
```

### Option 2: Local Development

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL and API keys
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev

# Database (if running locally)
# Create database and run schema.sql
psql -U postgres -c "CREATE DATABASE climb;"
psql -U postgres -d climb -f ../backend/schema.sql
```

---

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Frontend   │────▶│   Backend   │────▶│  PostgreSQL │
│  (Vite/     │     │  (Express/  │     │  (RLS +     │
│   React)    │     │   Node)     │     │   Tenants)  │
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   OpenAI    │
                    │   (LLM)     │
                    └─────────────┘
```

### Key Components

| Component | Tech | Purpose |
|-----------|------|---------|
| Frontend | React + Vite | Dashboard, campaign builder, prospect management |
| Backend | Express + TypeScript | REST API, business logic |
| Database | PostgreSQL 15 | Multi-tenant with Row Level Security |
| Auth | JWT + Tenant Context | Isolation between tenants |
| AI | OpenAI/Anthropic | Personalization, response classification |
| Email | SendGrid/Resend/SMTP | Campaign delivery |

---

## Multi-Tenancy

Climb uses **Row Level Security (RLS)** in PostgreSQL for tenant isolation:

1. Each request includes `x-tenant-id` header
2. Middleware sets `app.current_tenant_id` in Postgres session
3. RLS policies automatically filter all queries by tenant
4. Tenants cannot access each other's data (enforced at DB level)

```typescript
// Backend middleware sets tenant context
tenantStorage.run(tenantId, () => {
  next(); // All DB queries in this scope are tenant-scoped
});

// Database enforces isolation
CREATE POLICY tenant_isolation_prospects ON prospects
  USING (tenant_id = current_tenant_id());
```

---

## API Reference

### Prospects

```bash
# List prospects
GET /api/prospects

# Get single prospect
GET /api/prospects/:id

# Create prospect
POST /api/prospects
{
  "name": "John Doe",
  "email": "john@company.com",
  "company": "Acme Inc",
  "title": "CEO"
}

# Import prospects (bulk)
POST /api/prospects/import
{
  "prospects": [
    { "name": "...", "email": "...", "company": "..." }
  ]
}

# Update prospect
PUT /api/prospects/:id

# Delete prospect
DELETE /api/prospects/:id
```

### Campaigns

```bash
# List campaigns
GET /api/campaigns

# Create campaign
POST /api/campaigns
{
  "name": "Q2 Outreach",
  "templates": [
    { "subject": "Quick question", "body": "Hi {{name}}..." }
  ],
  "sequence": [
    { "stepNumber": 1, "templateId": "...", "delayDays": 0 },
    { "stepNumber": 2, "templateId": "...", "delayDays": 3 }
  ]
}

# Launch campaign
POST /api/campaigns/:id/launch

# Pause campaign
POST /api/campaigns/:id/pause
```

### Outreach

```bash
# Get stats
GET /api/outreach/stats

# List events
GET /api/outreach/events?campaignId=xxx&type=replied

# Log event (used by email service)
POST /api/outreach/events
{
  "campaignId": "...",
  "prospectId": "...",
  "type": "opened",
  "metadata": { "userAgent": "..." }
}
```

---

## Development

### Project Structure

```
climb/
├── backend/
│   ├── src/
│   │   ├── middleware/     # Tenant context, auth
│   │   ├── lib/            # DB wrapper, utilities
│   │   ├── routes/         # API route handlers
│   │   ├── services/       # Business logic (email, AI)
│   │   ├── types/          # TypeScript types
│   │   └── app.ts          # Express app
│   ├── schema.sql          # Database schema + RLS
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route pages
│   │   ├── hooks/          # React hooks
│   │   ├── lib/            # API client, utilities
│   │   ├── App.tsx         # Main app + routing
│   │   └── main.tsx        # Entry point
│   └── package.json
├── docker-compose.yml
└── README.md
```

### Running Tests

```bash
# Backend tests (TODO: Add Jest/Vitest)
cd backend
npm test

# Frontend tests (TODO: Add Vitest + React Testing Library)
cd frontend
npm test
```

### Database Migrations

For schema changes:

1. Edit `backend/schema.sql`
2. Create migration file: `migrations/002_add_column.sql`
3. Run: `psql -d climb -f migrations/002_add_column.sql`

---

## Roadmap (MVP → v1.0)

### Phase 1: Core (Weeks 1-2) ✅
- [x] Multi-tenant architecture
- [x] Prospect CRUD + CSV import
- [x] Campaign builder
- [x] Basic email sending

### Phase 2: AI Layer (Weeks 3-4)
- [ ] Prospect research agent (LinkedIn, company site)
- [ ] Personalization generator (LLM writes custom openers)
- [ ] Response classifier (interested/not interested)
- [ ] Auto follow-up scheduler

### Phase 3: Conversion (Weeks 5-6)
- [ ] Meeting booking (Cal.com integration)
- [ ] Analytics dashboard
- [ ] Stripe billing
- [ ] Onboarding flow

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, TypeScript, React Router |
| Backend | Node.js 20, Express, TypeScript |
| Database | PostgreSQL 15 (RLS for multi-tenancy) |
| AI | OpenAI/Anthropic (personalization, classification) |
| Email | SendGrid/Resend (transactional) |
| Deployment | Docker, Docker Compose |
| Auth | JWT + tenant context |

---

## License

MIT

---

**Built for founders who'd rather build than cold email.** 🧗
