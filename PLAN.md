# 🏋️ Rutia — Roadmap de Desarrollo

---

## Phase 1: Core MVP
**Goal:** I use it 3x/week for 2 weeks

**Features:**
- [ ] Authentication (email/password with Auth.js)
- [ ] Database schema (users, exercises, routines, workout logs)
- [ ] 15 exercises hardcoded (Spanish only)
- [ ] Create weekly routine (assign exercises to days)
- [ ] Log workouts (sets, reps, weight)
- [ ] View progress (simple table)
- [ ] Responsive UI (works on mobile web)

**Success criteria:**
- App deployed to production  
- I log 20+ workouts  
- Basic flow works smoothly

**Tech learnings:**
- Next.js App Router deep dive  
- Drizzle ORM  
- Server Actions  
- PostgreSQL optimization  

---

## Phase 2: UX Polish
**Goal:** Delightful to use

**Features:**
- [ ] Progress charts (weight over time per exercise)
- [ ] Quick log (copy last workout)
- [ ] Rest timer with notifications
- [ ] Search/filter exercises
- [ ] Dark mode
- [ ] PWA support (install on mobile)

**Success criteria:**
- Logging a workout takes < 2 minutes  
- Friends ask for access  

---

## Phase 3: Exercise Database
**Goal:** Dynamic exercises, not hardcoded

**Features:**
- [ ] CRUD exercises (users can create)
- [ ] Exercise fields: name, description, muscle group (single)
- [ ] Public/private exercises
- [ ] Seed 50 common exercises
- [ ] Exercise library page with filters
- [ ] Exercise picker with search

**Database changes:**
- `exercises` table (user-created)
- `muscle_groups` table
- Migration from hardcoded to DB

**Success criteria:**
- 100+ exercises in database  
- Users creating custom exercises  

---

## Phase 4: Visual Sharing
**Goal:** Viral growth through social sharing

**Features:**
- [ ] Generate workout image (canvas/OG image)
- [ ] Share to Instagram/Twitter with one click
- [ ] Beautiful card with Rutia branding
- [ ] QR code to copy routine
- [ ] Export routine to text format
- [ ] Public routine pages (shareable links)

**Design inspiration:**
- Runna (running app cards)
- Strava (workout summaries)

**Tech:**
- @vercel/og or node-canvas
- Dynamic OG images

**Success criteria:**
- 10+ shares on social media  
- 5+ users come from shared routines  

---

## Phase 5: Social Features
**Goal:** 5-10 active users

**Features:**
- [ ] Public/private routines (toggle)
- [ ] Copy routine from other users
- [ ] Follow users
- [ ] Activity feed (workouts from people you follow)
- [ ] Kudos/likes on workouts
- [ ] PR celebrations (confetti animation)
- [ ] Comments on workouts (optional)

**What NOT to build:**
- ❌ Public leaderboards (toxic, demotivating)
- ❌ Tier lists (impossible to validate)
- ❌ Global rankings

**What to build instead:**
- ✅ Private circles (you + 5 friends)
- ✅ Personal bests tracking
- ✅ Achievements/badges (streaks, volume milestones)

**Success criteria:**
- 10 active users  
- Users checking feed daily  

---

## Phase 6: Advanced Exercises
**Goal:** Professional-grade exercise data

**Features:**
- [ ] Primary + secondary muscle groups
- [ ] Custom tags per exercise
- [ ] Exercise variations/alternatives
- [ ] Equipment required (barbell, dumbbells, machine, bodyweight)
- [ ] Difficulty level (beginner, intermediate, advanced)
- [ ] Video embeds (YouTube links)
- [ ] Exercise notes (form tips, cues)

**Success criteria:**
- Exercise library feels complete  
- Users rarely need to create custom exercises  

---

## Phase 7: Routine Builder Pro
**Goal:** Create complex routines easily

**Features:**
- [ ] Routine templates (PPL, Upper/Lower, Full Body, etc.)
- [ ] Multi-week programs (8-12 week plans)
- [ ] Progressive overload built-in (auto-increment weight)
- [ ] Advanced logging: rest-pause, drop sets, RIR, RPE
- [ ] Custom rest times per exercise
- [ ] Supersets/circuits
- [ ] Deload weeks

**Success criteria:**
- Creating a routine takes < 5 minutes  
- Trainers can build client programs  

---

## Phase 8: Trainer Mode
**Goal:** Trainers can manage clients

**Features:**
- [ ] User roles: ATHLETE, TRAINER
- [ ] Trainer dashboard (all clients overview)
- [ ] Assign routines to clients
- [ ] View client progress
- [ ] Client compliance tracking (missed workouts)
- [ ] In-app messaging (trainer ↔ client)
- [ ] Trainer profile page (public)

**Pricing:**
- Free tier: max 3 clients  
- Trainer tier ($15/mo): unlimited clients  

**Success criteria:**
- 1 real trainer using it with 5+ clients  
- Trainer finds value, willing to pay  

---

## Phase 9: AI Coach
**Goal:** Smart coaching based on YOUR data

**Features:**
- [ ] Workout analysis with GPT-4o-mini
- [ ] Detect plateaus (no progress in 4+ weeks)
- [ ] Suggest deload weeks
- [ ] Progressive overload recommendations
- [ ] Predict PRs (1RM calculator + trend analysis)
- [ ] Routine suggestions based on history
- [ ] RAG: chat with your workout data

**Tech stack:**
- OpenAI API (GPT-4o-mini)
- pgvector (embeddings)
- Vercel AI SDK
- RAG pattern (like Zelody project)

**Micro-project tie-in:**
- Build "VectorPlay" first (learn RAG)
- Apply learnings here

**Success criteria:**
- AI suggestions feel personalized (not generic)  
- Users act on AI recommendations  

---

## Phase 10: Mobile Preparation
**Goal:** Prepare for native mobile app

**Features:**
- [ ] Refactor Server Actions → tRPC
- [ ] API routes type-safe
- [ ] Monorepo setup (Turborepo)
  - `apps/web` (Next.js)
  - `apps/mobile` (Expo - placeholder)
  - `packages/api` (tRPC routers)
  - `packages/db` (Drizzle schemas)
  - `packages/ui` (shared components)

**Why this phase:**
- Server Actions don't work from React Native  
- tRPC allows code sharing between web + mobile  
- Prepare for Phase 11  

**Tech learnings:**
- tRPC setup  
- Monorepo patterns  
- Shared code architecture  

---

## Phase 11: Mobile App
**Goal:** Native mobile experience

**Features:**
- [ ] React Native app (Expo)
- [ ] Shared tRPC API
- [ ] Native features:
  - [ ] Push notifications (workout reminders)
  - [ ] Camera (progress photos)
  - [ ] Offline mode (log workouts without internet)
- [ ] App Store + Play Store submission

**Success criteria:**
- 50+ mobile installs  
- Mobile DAU > Web DAU  

---

## Phase 12: Internationalization
**Goal:** Support multiple languages

**Only build if users request it.**

**Features:**
- [ ] i18n with next-intl
- [ ] Languages: Spanish (default), English, Portuguese
- [ ] Exercise translations table
- [ ] Exercise aliases (bench press = press de banca)
- [ ] Locale-aware formatting (kg vs lbs, date formats)

---

## Phase 13: Monetization
**Goal:** Sustainable revenue

**Build when:**
- 100+ active weekly users  
- Product-market fit validated  

**Pricing tiers:**

### Free:
- 3 routines max  
- 50 workout logs/month  
- Basic progress charts  
- No AI coach  

### Pro ($5/mo):
- Unlimited routines  
- Unlimited logs  
- AI coach  
- Advanced analytics  
- Export data  

### Trainer ($15/mo):
- All Pro features  
- Unlimited clients  
- Trainer dashboard  
- Priority support  

**Features:**
- Stripe Checkout integration  
- Subscription management  
- Usage limits enforcement  
- Billing dashboard  
- Invoice generation  

---

## Phase 14: Scale & Performance
**Goal:** Handle 10k+ users

**Only build when needed.**

**Features:**
- Database optimization (connection pooling, read replicas)
- Redis caching (Upstash)
- Background jobs (Inngest)
- Rate limiting (custom implementation)
- CDN for static assets
- Image optimization (workout share images)
- Monitoring (Sentry, Vercel Analytics)
- Load testing

**Migration option (if Vercel costs > $500/mo):**
- Self-host Next.js on AWS ECS  
- Migrate Neon → AWS RDS  
- CloudFront CDN  
- Estimated cost: $200-300/mo vs $500+ on Vercel
