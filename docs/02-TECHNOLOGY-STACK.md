# LifeCoach AI - Technology Stack

**Optimized for:** Solo Developer, Cost Efficiency, Rapid Development  
**Target:** MVP Launch in 12 weeks

---

## Stack Overview

```
Frontend: Next.js 14 (App Router) + shadcn/ui + TailwindCSS
Backend: Next.js API Routes (Serverless)
Database: Supabase (PostgreSQL + Auth + Storage)
AI: OpenAI API (GPT-4o-mini for cost optimization)
Payments: Stripe
Hosting: Vercel (Frontend + API)
Ads: Custom integration (starter: Adsense or direct partnerships)
Analytics: Vercel Analytics + PostHog (free tier)
```

---

## Technology Decisions & Rationale

### 1. Frontend: Next.js 14 (App Router)

**Why Next.js?**
- ✅ **Full-stack in one framework** - No separate backend needed
- ✅ **Server components** - Reduce client-side JavaScript
- ✅ **API routes** - Built-in serverless functions
- ✅ **SEO-friendly** - Server-side rendering out of the box
- ✅ **Zero config deployment** - One command to Vercel
- ✅ **TypeScript native** - Type safety across frontend/backend

**Cost:** $0 (included in Vercel hosting)

**Alternatives Considered:**
- React + Express: More boilerplate, separate deployments
- Vue/Svelte: Smaller ecosystem for AI integrations
- Plain React SPA: Poor SEO, no server-side logic

---

### 2. UI Framework: shadcn/ui + TailwindCSS

**Why shadcn/ui?**
- ✅ **Copy-paste components** - No package bloat
- ✅ **Fully customizable** - Own the code
- ✅ **Built on Radix UI** - Accessible by default
- ✅ **Beautiful defaults** - Professional look instantly
- ✅ **Dark mode ready** - One line toggle

**Why TailwindCSS?**
- ✅ **Rapid prototyping** - No context switching
- ✅ **Tiny production builds** - Purges unused CSS
- ✅ **Consistent design system** - Predefined scales

**Cost:** $0

**Alternatives Considered:**
- Material UI: Too opinionated, larger bundle
- Chakra UI: Runtime CSS-in-JS overhead
- Bootstrap: Outdated design patterns

---

### 3. Backend & API: Next.js API Routes (Serverless)

**Why Serverless?**
- ✅ **Zero idle costs** - Pay only for execution time
- ✅ **Auto-scaling** - Handles traffic spikes automatically
- ✅ **No DevOps** - No servers to manage
- ✅ **Global edge network** - Fast worldwide
- ✅ **Integrated with frontend** - Same deployment

**Architecture:**
```
/app/api/
  ├── auth/          # Authentication endpoints
  ├── chat/          # Chat message handling
  ├── memory/        # User memory CRUD
  ├── subscription/  # Stripe webhooks
  └── ads/           # Ad serving logic
```

**Cost:** 
- First 100K requests/month: $0 (Vercel free tier)
- After: $0.60 per 1M requests

**Alternatives Considered:**
- Express/Fastify: Requires separate hosting, VM costs
- AWS Lambda: More complex setup, cold starts
- Supabase Edge Functions: Limited runtime, Deno-only

---

### 4. Database: Supabase (PostgreSQL)

**Why Supabase?**
- ✅ **Full PostgreSQL** - No limitations, all SQL features
- ✅ **Built-in auth** - Email/password, OAuth ready
- ✅ **Real-time subscriptions** - For live chat updates
- ✅ **Row Level Security** - Database-level access control
- ✅ **Storage included** - For future image uploads
- ✅ **Generous free tier** - 500MB database, 1GB storage
- ✅ **Auto backups** - Daily backups included

**Cost:**
- Free tier: 500MB database, 50GB bandwidth
- Pro ($25/mo): 8GB database, 250GB bandwidth
- Estimate: ~$0-25/month for MVP phase

**Schema Approach:**
- Keep tables flat initially
- Add indexes on query patterns
- Use JSONB for flexible memory storage
- Partition large tables later if needed

**Alternatives Considered:**
- MongoDB Atlas: NoSQL not ideal for transactional data
- PlanetScale: No free tier storage, pricier
- Railway Postgres: Less mature, fewer features
- AWS RDS: Overkill, expensive for small scale

---

### 5. AI Provider: OpenAI API

**Why OpenAI?**
- ✅ **Best-in-class models** - GPT-4 family
- ✅ **Flexible pricing** - Multiple model tiers
- ✅ **Streaming responses** - Better UX
- ✅ **Function calling** - For structured outputs
- ✅ **Strong moderation** - Built-in safety

**Model Strategy (Cost Optimization):**

| Use Case | Model | Cost (per 1M tokens) |
|----------|-------|---------------------|
| Simple queries, greetings | GPT-4o-mini | $0.15 input, $0.60 output |
| Complex coaching, planning | GPT-4o | $2.50 input, $10 output |
| Memory embeddings | text-embedding-3-small | $0.02 |

**Optimization Tactics:**
1. **Route intelligently** - Use mini for 80% of queries
2. **Limit context window** - Only send relevant memory
3. **Cache common responses** - Store answers to FAQs
4. **Set max_tokens** - Cap response length
5. **Stream responses** - Better UX, same cost

**Estimated Cost:**
- Average prompt: 500 tokens input, 300 output
- Using GPT-4o-mini: ~$0.0003 per conversation turn
- 1000 conversations/day: ~$9/month

**Alternatives Considered:**
- Anthropic Claude: Great quality but pricier
- Google Gemini: Less mature API, docs lacking
- Open-source (Llama): Requires GPU hosting ($$$)
- Groq: Fast but limited features

---

### 6. Authentication: Supabase Auth

**Why Supabase Auth?**
- ✅ **Included with Supabase** - No extra service
- ✅ **Email + Social OAuth** - All providers
- ✅ **Password reset built-in** - Email verification
- ✅ **JWT-based** - Stateless, scalable
- ✅ **Row Level Security** - Secure by default

**Cost:** $0 (included)

**Alternatives Considered:**
- Clerk: $29/mo after 5K users
- Auth0: Complex pricing, overkill
- NextAuth: DIY approach, more code to maintain

---

### 7. Payments: Stripe

**Why Stripe?**
- ✅ **Industry standard** - Trusted by users
- ✅ **Subscription billing** - Built-in recurring payments
- ✅ **Checkout pages** - Hosted, no PCI compliance
- ✅ **Webhook system** - Reliable event handling
- ✅ **Test mode** - Full development environment
- ✅ **Global payments** - 135+ currencies

**Cost:**
- 2.9% + $0.30 per transaction
- No monthly fees

**Implementation:**
- Use Stripe Checkout (hosted pages)
- Webhook for subscription status updates
- Store subscription_id in Supabase

**Alternatives Considered:**
- Paddle: Higher fees (5% + card fees)
- Lemon Squeezy: Newer, less proven
- Custom PayPal: More complex integration

---

### 8. Hosting: Vercel

**Why Vercel?**
- ✅ **Zero-config Next.js** - Built by Next.js team
- ✅ **Global CDN** - Edge caching worldwide
- ✅ **Automatic HTTPS** - Free SSL certificates
- ✅ **Preview deployments** - Every git push
- ✅ **Analytics included** - Web vitals tracking
- ✅ **Generous free tier** - 100GB bandwidth

**Cost:**
- Free (Hobby): 100GB bandwidth, serverless functions
- Pro ($20/mo): 1TB bandwidth, priority support
- Estimate: $0-20/month for MVP

**Deployment Flow:**
1. Push to GitHub
2. Vercel auto-deploys
3. Preview URL ready in ~60 seconds
4. Merge to main → Production deploy

**Alternatives Considered:**
- Netlify: Similar but less Next.js optimized
- AWS Amplify: More complex, slower deploys
- Railway: Good but less CDN coverage
- Self-hosted VPS: DevOps overhead, not cost-effective

---

### 9. Ad Platform: Google AdSense (MVP)

**Why AdSense for MVP?**
- ✅ **Easy integration** - Script tag + ad units
- ✅ **Automatic optimization** - Google handles targeting
- ✅ **No minimum traffic** - Start immediately
- ✅ **Reliable payments** - Monthly payouts

**Implementation:**
- Static banner ads (300x250, 728x90)
- Show after every X prompts
- Track impressions in database

**Revenue Estimate:**
- RPM (Revenue per 1000 views): $1-5
- 1000 free users, 10 ads/user/day: $10-50/day potential

**Future Migration Path:**
- Phase 2: Direct advertiser partnerships (higher CPM)
- Phase 3: Premium sponsorships
- Phase 4: Affiliate deals (wellness products)

---

### 10. Analytics: Vercel Analytics + PostHog

**Vercel Analytics:**
- ✅ Real User Monitoring (RUM)
- ✅ Web Vitals tracking
- ✅ Free tier: 100K events/month

**PostHog (Product Analytics):**
- ✅ Event tracking (button clicks, feature usage)
- ✅ User journeys & funnels
- ✅ Feature flags (A/B testing)
- ✅ Free tier: 1M events/month

**Cost:** $0 for MVP phase

**Key Metrics to Track:**
- User signups (daily, weekly)
- Messages sent per user
- Free → Pro conversion rate
- Ad impression & click-through rate
- Session duration
- Feature adoption

---

### 11. Error Tracking: Sentry (Optional but Recommended)

**Why Sentry?**
- ✅ **Real-time error alerts** - Email/Slack notifications
- ✅ **Stack traces** - Debug production issues
- ✅ **Performance monitoring** - Slow query detection
- ✅ **Free tier** - 5K errors/month

**Cost:** $0 for MVP

---

### 12. Email (Transactional): Resend

**Why Resend?**
- ✅ **Developer-first** - Great DX, simple API
- ✅ **React Email templates** - Write emails in JSX
- ✅ **High deliverability** - Better than SendGrid
- ✅ **Free tier** - 3K emails/month

**Use Cases:**
- Welcome emails
- Password resets
- Subscription receipts
- Weekly summaries (Phase 2)

**Cost:** $0 for MVP (grows to $20/mo at 500K emails)

---

## Development Tools

| Tool | Purpose | Cost |
|------|---------|------|
| VS Code | IDE | Free |
| GitHub | Version control | Free |
| Cursor / Copilot | AI coding assistant | $20/mo |
| Postman | API testing | Free |
| Figma | Design (if needed) | Free |
| Linear | Project management | $8/user |

---

## Total Monthly Cost Breakdown

### MVP Launch (0-100 users)

| Service | Cost |
|---------|------|
| Vercel Hosting | $0 (free tier) |
| Supabase Database | $0 (free tier) |
| OpenAI API | ~$20 (light usage) |
| Stripe | $0 (% of revenue) |
| Domain (.com) | $15/year ≈ $1.25/mo |
| **Total** | **~$21.25/month** |

### Scale (100-1000 users)

| Service | Cost |
|---------|------|
| Vercel Hosting | $20 (Pro tier) |
| Supabase Database | $25 (Pro tier) |
| OpenAI API | ~$150-300 |
| Stripe | % of revenue |
| Sentry/Analytics | $0 (free tiers) |
| Email (Resend) | $0 (free tier) |
| **Total** | **~$195-345/month** |

**Revenue Target:**
- 1000 users × 10% paid × $10/mo = $1000/mo revenue
- **Gross margin: ~65-80%**

---

## Infrastructure Scaling Plan

### Phase 1: 0-1K users
- Stay on free tiers
- OpenAI bill should be under $50/mo

### Phase 2: 1K-10K users
- Upgrade Vercel to Pro ($20)
- Upgrade Supabase to Pro ($25)
- AI costs: $300-600/mo
- Consider caching layer (Upstash Redis free tier)

### Phase 3: 10K-100K users
- Vercel Team plan ($40/seat)
- Supabase Team ($599/mo)
- AI costs: $3-6K/mo
- Add monitoring (Datadog/NewRelic)
- CDN for media assets (Cloudflare R2)

### Phase 4: 100K+ users
- Enterprise contracts with providers
- Dedicated AI infrastructure (lower costs)
- Multi-region database replication
- Custom ad server

---

## Developer Experience (DX) Toolkit

### Local Development

```bash
# Single command to run everything
npm run dev

# Runs:
# - Next.js dev server (localhost:3000)
# - Supabase local instance (Docker)
# - TypeScript type checking
# - TailwindCSS watching
```

### Code Quality

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript strict mode** - Catch bugs early
- **Husky** - Pre-commit hooks
- **Conventional Commits** - Clean git history

### Testing Strategy

**MVP Phase (Minimal Testing):**
- Manual testing for critical paths
- Playwright for auth/payment flows
- TypeScript as "test" layer

**Post-MVP:**
- Add Jest for unit tests
- Playwright for E2E
- Aim for 70%+ coverage on critical paths

---

## Security Considerations

| Layer | Implementation |
|-------|---------------|
| Authentication | Supabase Auth (JWT tokens) |
| Authorization | Row Level Security (RLS) in Supabase |
| API Protection | Rate limiting on API routes |
| Data Encryption | TLS in transit, encrypted at rest (Supabase) |
| Secrets | Environment variables (Vercel/Supabase) |
| Content Security | OpenAI moderation API |
| Payment Security | Stripe Checkout (PCI compliant) |

---

## Migration & Exit Strategy

If you need to migrate away from any service:

| Service | Migration Path | Effort |
|---------|---------------|---------|
| Vercel | Move to Railway/Render/AWS | Medium |
| Supabase | Standard PostgreSQL dump | Easy |
| OpenAI | Switch to Anthropic/Azure OpenAI | Low |
| Stripe | Move to Paddle/Lemon Squeezy | High |

**Key:** Use open standards (PostgreSQL, REST APIs) to avoid lock-in.

---

## Summary: Why This Stack?

1. **Solo-Developer Friendly:** Minimal context switching, one language (TypeScript)
2. **Cost-Effective:** ~$20/month to start, scales linearly
3. **Fast Development:** 12-week MVP is achievable
4. **Production-Ready:** Same tools used by billion-dollar companies
5. **Future-Proof:** Easy to scale, migrate, or extend

**Next:** Review the technical architecture diagrams to see how these pieces fit together.
