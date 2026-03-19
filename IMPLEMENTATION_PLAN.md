# IMPLEMENTATION_PLAN

## Objective
Build a team-first, text-first AI sales practice platform where reps run simulated buyer calls and managers track objection handling performance.

## Locked MVP Decisions
- Team/org-first buyer model
- Text-first roleplay sessions
- Scoring scope: objection handling + outcome score
- Stack: Next.js + Supabase + Bun

## Milestones

### Phase 1: Foundation
- Auth + workspace membership model
- App shell + protected workspace routes
- CI (lint/typecheck/test/build)

### Phase 2: Scenario Authoring
- Scenario CRUD
- Objection pack definitions and difficulty levels

### Phase 3: Simulation Engine
- Session creation
- Turn loop + transcript persistence

### Phase 4: Scoring + Reports
- Objection score
- Outcome score
- Session review + workspace report views

### Phase 5: Billing + Entitlements
- Checkout endpoint (test mode)
- Webhook endpoint
- Feature gating by workspace subscription

### Phase 6: Beta Hardening
- Input validation, rate limiting, logging
- E2E smoke coverage
