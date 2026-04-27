# Development Notes

## Key Decisions

### Why "Climb"?
- Short, memorable, action-oriented
- No category baggage (not "CRM", not "SDR tool")
- Implies progress/growth without being salesy
- Domain available: getclimb.com, climb.so

### Why Not Fork 6degrees?
- 6degrees paused due to Vettable overlap concerns
- Cleaner to start fresh than rebrand existing repo
- Shared components copied (tenant middleware, DB wrapper, RLS)
- Can extract to monorepo later if both products succeed

### Architecture Choices

**Multi-tenancy via RLS**
- PostgreSQL Row Level Security enforces isolation at DB level
- Backend sets `app.current_tenant_id` per request
- All queries automatically scoped to tenant
- More secure than application-level filtering

**Copy vs Extract**
- Chose to copy 3 core files from 6degrees
- Faster MVP (no monorepo setup overhead)
- 6degrees is paused, no sync needed
- Can refactor to shared package at $50k MRR

**Flat Pricing Model**
- $99/month flat (unlimited users, no per-seat BS)
- Targets founders who ARE the SDR team
- Undercuts Outreach/SalesLoft ($100-150/user/month)

---

## MVP Scope (4-6 weeks)

### Phase 1: Core ✅ (Week 1)
- [x] Repo structure
- [x] Multi-tenant backend
- [x] Prospect CRUD + import
- [x] Campaign CRUD
- [x] Basic frontend (dashboard, prospects, campaigns, settings)
- [x] Docker Compose setup
- [ ] Email sending integration
- [ ] Response tracking

### Phase 2: AI Layer (Weeks 2-4)
- [ ] Prospect research agent
- [ ] Personalization generator (LLM)
- [ ] Response classifier
- [ ] Auto follow-up scheduler

### Phase 3: Conversion (Weeks 5-6)
- [ ] Cal.com integration
- [ ] Analytics dashboard
- [ ] Stripe billing
- [ ] Onboarding flow

---

## Next Steps (Immediate)

1. **Test local setup**
   ```bash
   cd ~/climb
   cp .env.example .env
   # Add OPENAI_API_KEY to .env
   docker-compose up -d
   ```

2. **Add email provider integration**
   - Start with Resend (simplest API)
   - Create `backend/src/services/email.ts`
   - Add send endpoint to outreach routes

3. **Build AI personalization**
   - Create `backend/src/services/ai.ts`
   - Prompt template for custom openers
   - Endpoint: POST /api/ai/personalize

4. **Dogfood setup**
   - Import your cognitivebytes prospects
   - Create first campaign
   - Send to 10 test contacts

---

## Technical Debt (Known)

- No authentication yet (using header-based tenant ID)
- No rate limiting
- No email queue (sending synchronously)
- No tests (add Vitest + React Testing Library)
- Frontend is basic (needs polish, better UX)

**Priority:** Add auth before any real users. Everything else can wait.

---

## Competitive Landscape

| Competitor | Price | Weakness | Our Angle |
|------------|-------|----------|-----------|
| Outreach | $100+/user | Enterprise, complex | Simple, founder-focused |
| SalesLoft | $100+/user | Team-oriented | Individual founder |
| Instantly | $37/month | Generic, no AI | AI-native personalization |
| Smartlead | $69/month | Cold email tool | Full outbound workflow |
| Lavender | $29/month | Email coaching only | End-to-end automation |

**Differentiation:** AI does the work, humans review. Not "AI-assisted", AI-native.

---

## Metrics to Track

- Emails sent per campaign
- Open rate (%)
- Reply rate (%)
- Meetings booked
- Time to first reply
- Customer acquisition cost
- MRR growth

**North Star:** Meetings booked per 100 emails sent

---

## Resources

- 6degrees repo: `~/6degrees` (reference for shared components)
- Resend API: https://resend.com/docs
- Cal.com API: https://cal.com/docs/api
- OpenAI API: https://platform.openai.com/docs

---

*Last updated: April 27, 2026*
