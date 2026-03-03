# LifeCoach AI - Technical Architecture

**Version:** 1.0  
**Last Updated:** 2025-12-13

---

## System Overview

LifeCoach AI is a serverless, full-stack application built on Next.js 14, leveraging managed services for database, authentication, and AI processing. The architecture prioritizes simplicity, cost efficiency, and scalability.

---

## High-Level Architecture

```mermaid
graph TB
    User[User Browser]
    CDN[Vercel Edge Network CDN]
    Next[Next.js Application]
    API[Next.js API Routes]
    DB[(Supabase PostgreSQL)]
    Auth[Supabase Auth]
    OpenAI[OpenAI API]
    Stripe[Stripe API]
    Ads[Ad Network]
    
    User --> CDN
    CDN --> Next
    Next --> API
    API --> DB
    API --> Auth
    API --> OpenAI
    API --> Stripe
    Next --> Ads
    
    style User fill:#e1f5ff
    style CDN fill:#ffe1e1
    style Next fill:#e1ffe1
    style API fill:#fff4e1
    style DB fill:#f0e1ff
    style OpenAI fill:#ffe1f0
```

---

## Component Architecture

### 1. Frontend Layer (Next.js Client Components)

```mermaid
graph LR
    A[App Shell] --> B[Chat Interface]
    A --> C[Dashboard]
    A --> D[Settings]
    A --> E[Subscription]
    
    B --> B1[Message List]
    B --> B2[Input Box]
    B --> B3[Ad Display]
    
    C --> C1[Today View]
    C --> C2[Quick Actions]
    
    D --> D1[Profile]
    D --> D2[Memory Manager]
    D --> D3[Preferences]
    
    E --> E1[Plan Selector]
    E --> E2[Payment Form]
```

**Key Components:**

| Component | Responsibility | State Management |
|-----------|---------------|------------------|
| [`ChatInterface`](app/components/ChatInterface.tsx) | Message display + input | React useState |
| [`MessageList`](app/components/MessageList.tsx) | Render conversation | Optimistic updates |
| [`AdBanner`](app/components/AdBanner.tsx) | Display ads to free users | Local counter |
| [`SubscriptionModal`](app/components/SubscriptionModal.tsx) | Upgrade flow | Stripe Checkout |
| [`MemoryViewer`](app/components/MemoryViewer.tsx) | Show/edit user memory | Server state sync |

---

### 2. API Layer (Next.js API Routes)

```mermaid
graph TB
    Client[Client Request]
    
    subgraph API Routes
        Chat[/api/chat]
        Memory[/api/memory]
        Sub[/api/subscription]
        AdTrack[/api/ads/track]
        Auth[/api/auth/callback]
    end
    
    subgraph Middleware
        RateLimit[Rate Limiter]
        AuthCheck[Auth Validator]
        SubCheck[Subscription Checker]
    end
    
    Client --> RateLimit
    RateLimit --> AuthCheck
    AuthCheck --> SubCheck
    SubCheck --> Chat
    SubCheck --> Memory
    SubCheck --> Sub
    SubCheck --> AdTrack
```

**API Endpoints:**

| Route | Method | Purpose | Rate Limit |
|-------|--------|---------|------------|
| `/api/chat` | POST | Send message, get AI response | 5/min free, 30/min pro |
| `/api/memory` | GET | Fetch user memories | 10/min |
| `/api/memory` | PUT | Update memory | 10/min |
| `/api/memory` | DELETE | Delete memory item | 10/min |
| `/api/subscription/create` | POST | Create Stripe checkout | 3/hour |
| `/api/subscription/webhook` | POST | Handle Stripe events | Unlimited |
| `/api/ads/track` | POST | Log ad impression | 100/hour |
| `/api/ads/unlock` | POST | Unlock prompts after ad | 20/hour |

---

### 3. Data Flow: Chat Message

```mermaid
sequenceDiagram
    participant U as User
    participant C as Chat Component
    participant API as /api/chat
    participant RL as Rate Limiter
    participant DB as Supabase
    participant AI as OpenAI
    
    U->>C: Type message
    C->>C: Optimistic update (show message)
    C->>API: POST /api/chat
    API->>RL: Check rate limit
    RL-->>API: OK
    API->>DB: Check subscription tier
    DB-->>API: user.tier = 'free'
    API->>DB: Check prompt count since last ad
    DB-->>API: count = 4
    API-->>C: Error: "Watch ad to continue"
    C->>C: Show ad modal
    U->>C: Watch ad
    C->>API: POST /api/ads/unlock
    API->>DB: Reset prompt counter
    API-->>C: OK
    C->>API: POST /api/chat (retry)
    API->>DB: Fetch user memory context
    DB-->>API: memory object
    API->>AI: Send prompt + context
    AI-->>API: Stream response
    API-->>C: Stream response chunks
    C->>C: Update UI in real-time
    API->>DB: Save message + response
    DB-->>API: OK
```

---

### 4. Database Schema (PostgreSQL)

```mermaid
erDiagram
    users ||--o{ conversations : has
    users ||--o{ memories : has
    users ||--o| subscriptions : has
    conversations ||--o{ messages : contains
    users ||--o{ ad_impressions : generates
    
    users {
        uuid id PK
        string email UK
        string name
        string tier
        timestamp created_at
        timestamp last_active
        jsonb preferences
    }
    
    conversations {
        uuid id PK
        uuid user_id FK
        string title
        timestamp created_at
        timestamp updated_at
        boolean archived
    }
    
    messages {
        uuid id PK
        uuid conversation_id FK
        string role
        text content
        integer token_count
        timestamp created_at
        jsonb metadata
    }
    
    memories {
        uuid id PK
        uuid user_id FK
        string category
        text content
        float[] embedding
        timestamp created_at
        timestamp updated_at
    }
    
    subscriptions {
        uuid id PK
        uuid user_id FK
        string stripe_subscription_id UK
        string status
        string tier
        timestamp current_period_end
        timestamp created_at
    }
    
    ad_impressions {
        uuid id PK
        uuid user_id FK
        string ad_id
        boolean clicked
        timestamp created_at
    }
```

**Detailed Schema:**

### Table: [`users`](docs/schema/users.sql)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'elite')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active TIMESTAMPTZ DEFAULT NOW(),
  preferences JSONB DEFAULT '{}',
  prompt_count_since_ad INT DEFAULT 0
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_tier ON users(tier);
```

### Table: [`conversations`](docs/schema/conversations.sql)

```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT DEFAULT 'New Chat',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  archived BOOLEAN DEFAULT false
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at DESC);
```

### Table: [`messages`](docs/schema/messages.sql)

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  token_count INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
```

### Table: [`memories`](docs/schema/memories.sql)

```sql
CREATE TABLE memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('goal', 'preference', 'habit', 'trigger', 'relationship', 'health')),
  content TEXT NOT NULL,
  embedding vector(1536), -- for future semantic search
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_memories_user_id ON memories(user_id);
CREATE INDEX idx_memories_category ON memories(category);
-- Vector index for similarity search (Phase 2)
-- CREATE INDEX ON memories USING ivfflat (embedding vector_cosine_ops);
```

### Table: [`subscriptions`](docs/schema/subscriptions.sql)

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  tier TEXT NOT NULL CHECK (tier IN ('pro', 'elite')),
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_id ON subscriptions(stripe_subscription_id);
```

### Table: [`ad_impressions`](docs/schema/ad_impressions.sql)

```sql
CREATE TABLE ad_impressions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  ad_id TEXT NOT NULL,
  clicked BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ad_impressions_user_id ON ad_impressions(user_id);
CREATE INDEX idx_ad_impressions_created_at ON ad_impressions(created_at);
```

---

## 5. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant S as Supabase Auth
    participant DB as Database
    
    U->>F: Click "Sign Up"
    F->>S: signUp(email, password)
    S->>S: Hash password
    S->>DB: Insert user record
    S-->>U: Send verification email
    U->>U: Click email link
    U->>S: Verify email
    S->>DB: Update email_confirmed
    S-->>F: Return session + JWT
    F->>F: Store JWT in cookie
    F->>F: Redirect to /chat
    
    Note over F,DB: On subsequent requests
    F->>S: Get session from JWT
    S-->>F: Return user object
    F->>F: Render protected route
```

**Session Management:**
- JWT stored in HTTPOnly cookie
- 7-day expiry (with refresh token)
- Automatic renewal on activity
- Row Level Security enforces data access

---

## 6. AI Prompt Orchestration

```mermaid
flowchart TD
    Start[User Message] --> CheckTier{Check User Tier}
    CheckTier -->|Free| CheckCount{Prompt Count >= 5?}
    CheckTier -->|Pro/Elite| FetchMemory
    CheckCount -->|Yes| ShowAd[Show Ad Modal]
    CheckCount -->|No| FetchMemory[Fetch User Memory]
    ShowAd --> WatchAd[User Watches Ad]
    WatchAd --> ResetCount[Reset Counter]
    ResetCount --> FetchMemory
    
    FetchMemory --> BuildContext[Build Context Window]
    BuildContext --> ClassifyIntent[Classify Intent]
    
    ClassifyIntent --> RouteModel{Route to Model}
    RouteModel -->|Simple| MiniModel[GPT-4o-mini]
    RouteModel -->|Complex| StandardModel[GPT-4o]
    
    MiniModel --> Stream[Stream Response]
    StandardModel --> Stream
    
    Stream --> Moderate[Check Content]
    Moderate --> SafetyCheck{Safe?}
    SafetyCheck -->|No| CrisisMsg[Show Crisis Resources]
    SafetyCheck -->|Yes| Display[Display to User]
    
    Display --> SaveMsg[Save to Database]
    SaveMsg --> UpdateMemory[Update Memory if Needed]
    UpdateMemory --> End[Complete]
    CrisisMsg --> End
```

**System Prompt Template:**

```typescript
const SYSTEM_PROMPT = `You are LifeCoach AI, a supportive, empathetic life companion.

Your personality traits:
- ${personality === 'coach' ? 'Motivating and action-oriented' : personality === 'calm' ? 'Gentle and reassuring' : 'Direct and practical'}
- Warm but professional
- Non-judgmental
- Encouraging without being pushy

Remember about the user:
${userMemories.map(m => `- ${m.content}`).join('\n')}

Guidelines:
1. NOT a therapist - for serious mental health issues, refer to professionals
2. Focus on practical coaching, organization, productivity
3. Ask clarifying questions when needed
4. Celebrate small wins
5. If user mentions self-harm or crisis, provide crisis resources immediately

Respond naturally, conversationally, and helpfully.`;
```

---

## 7. Ad Serving Logic

```mermaid
flowchart TD
    UserSends[User Sends Message] --> CheckTier{Subscription Tier}
    CheckTier -->|Pro/Elite| Process[Process Normally]
    CheckTier -->|Free| CheckCounter{Counter >= 5?}
    
    CheckCounter -->|No| Increment[Increment Counter]
    Increment --> Process
    
    CheckCounter -->|Yes| LockChat[Lock Chat Input]
    LockChat --> DisplayAd[Display Ad Modal]
    DisplayAd --> LoadAd[Load Ad from Network]
    LoadAd --> WaitForAd{Ad Loaded?}
    
    WaitForAd -->|Fail| ShowUpgrade[Show Upgrade Button]
    WaitForAd -->|Success| ShowAd[Show Ad]
    
    ShowAd --> Timer[5-Second Timer]
    Timer --> TrackImpression[Log Impression to DB]
    TrackImpression --> ResetCounter[Reset Counter to 0]
    ResetCounter --> UnlockChat[Unlock Chat]
    UnlockChat --> Process
    
    ShowUpgrade --> UserClick{User Action}
    UserClick -->|Upgrade| Stripe[Redirect to Stripe]
    UserClick -->|Close| DisplayAd
```

**Ad Placement Strategy:**
- **Banner position:** Above chat input, non-intrusive
- **Modal ads:** Full-screen after threshold
- **Frequency:** Every 5 prompts for free users
- **Dismissal:** Only after 5-second view or click

---

## 8. Subscription & Payment Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant API as API Route
    participant S as Stripe
    participant DB as Database
    participant W as Webhook
    
    U->>F: Click "Upgrade to Pro"
    F->>API: POST /api/subscription/create
    API->>DB: Fetch user email
    API->>S: Create Checkout Session
    S-->>API: session.url
    API-->>F: Return checkout URL
    F->>S: Redirect to Stripe Checkout
    U->>S: Enter payment info
    S->>S: Process payment
    S-->>U: Show success page
    S->>W: POST webhook event
    W->>API: checkout.session.completed
    API->>DB: Update user.tier = 'pro'
    API->>DB: Create subscription record
    API-->>W: 200 OK
    U->>F: Return to app
    F->>API: Fetch user data
    API->>DB: Get updated user
    DB-->>API: user.tier = 'pro'
    API-->>F: User object
    F->>F: Hide ads, show pro features
```

**Stripe Webhook Events to Handle:**

| Event | Action |
|-------|--------|
| `checkout.session.completed` | Activate subscription |
| `customer.subscription.updated` | Update subscription status |
| `customer.subscription.deleted` | Cancel subscription, revert to free |
| `invoice.payment_failed` | Mark as past_due, send email |
| `invoice.payment_succeeded` | Extend billing period |

---

## 9. Memory System Architecture

```mermaid
graph TB
    subgraph Input
        UserMsg[User Message]
        AssistantResp[AI Response]
    end
    
    subgraph Processing
        Extract[Extract Key Info]
        Classify[Classify Category]
        Embed[Generate Embedding]
    end
    
    subgraph Storage
        DB[(PostgreSQL)]
        Vector[Vector Store]
    end
    
    subgraph Retrieval
        Query[Query Context]
        Rank[Rank by Relevance]
        Format[Format for Prompt]
    end
    
    UserMsg --> Extract
    AssistantResp --> Extract
    Extract --> Classify
    Classify --> Embed
    Embed --> DB
    Embed --> Vector
    
    Query --> Vector
    Vector --> Rank
    Rank --> Format
    Format --> System[System Prompt]
```

**Memory Categories & Examples:**

| Category | Example | Usage |
|----------|---------|-------|
| **Goals** | "I want to lose 10 pounds" | Remind user, track progress |
| **Preferences** | "I'm vegetarian" | Filter meal suggestions |
| **Habits** | "I meditate every morning" | Reinforce positive behavior |
| **Triggers** | "Stressed when working late" | Proactive check-ins |
| **Relationships** | "Sister's birthday in May" | Remember important dates |
| **Health** | "Lower back pain from desk work" | Provide relevant advice |

**Memory Extraction (Phase 1 - Simple):**
```typescript
// Use GPT-4o-mini to extract memories from conversation
const extractMemories = async (messages: Message[]) => {
  const prompt = `Extract important facts to remember about this user from the conversation.
  Format as JSON array with: { category: string, content: string }`;
  
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'system', content: prompt }, ...messages],
    response_format: { type: 'json_object' }
  });
  
  return JSON.parse(response.choices[0].message.content);
};
```

---

## 10. Caching Strategy

```mermaid
graph LR
    Request[User Request] --> CDN{CDN Cache}
    CDN -->|HIT| Return[Return Cached]
    CDN -->|MISS| Server[Next.js Server]
    
    Server --> AppCache{App Cache}
    AppCache -->|HIT| Return
    AppCache -->|MISS| Database[(Database)]
    
    Database --> Save[Save to Cache]
    Save --> Return
```

**Caching Layers:**

| Layer | What to Cache | TTL | Tool |
|-------|--------------|-----|------|
| **CDN** | Static assets, pages | 1 year | Vercel Edge |
| **Server** | API responses | 5-60 min | Next.js cache |
| **Database** | Read-heavy queries | 1-10 min | Supabase |
| **AI** | Common prompts | 1 hour | Redis (Phase 2) |

**Example: Cache Common Greeting**

```typescript
// Cache "hello" responses to save costs
const cache = new Map();

export async function POST(req: Request) {
  const { message } = await req.json();
  
  if (message.toLowerCase().includes('hello')) {
    const cached = cache.get('greeting');
    if (cached && Date.now() - cached.timestamp < 3600000) { // 1 hour
      return Response.json(cached.data);
    }
  }
  
  const response = await callOpenAI(message);
  
  if (message.toLowerCase().includes('hello')) {
    cache.set('greeting', { data: response, timestamp: Date.now() });
  }
  
  return Response.json(response);
}
```

---

## 11. Error Handling & Monitoring

```mermaid
flowchart TD
    Error[Error Occurs] --> Classify{Error Type}
    
    Classify -->|User Error| Log1[Log to Console]
    Classify -->|API Error| Log2[Log to Sentry]
    Classify -->|Critical| Log3[Log + Alert]
    
    Log1 --> Show1[Show Friendly Message]
    Log2 --> Show2[Show Generic Error]
    Log3 --> Show3[Fallback Mode]
    
    Show1 --> Recover1[Allow Retry]
    Show2 --> Recover2[Suggest Support]
    Show3 --> Recover3[Graceful Degradation]
```

**Error Categories:**

| Type | Example | User Message | Action |
|------|---------|--------------|--------|
| **Validation** | Invalid email | "Please enter a valid email" | Show inline error |
| **Rate Limit** | Too many requests | "Slow down! Take a breath." | Disable submit 60s |
| **AI Timeout** | OpenAI slow | "AI is thinking... this might take a moment" | Show loader |
| **Payment** | Stripe fails | "Payment didn't go through. Please try again." | Retry button |
| **Auth** | Session expired | "Session expired. Please log in again." | Redirect to login |
| **Critical** | Database down | "We're having technical difficulties. We'll be back soon!" | Show status page |

---

## 12. Performance Optimization

### Metrics to Track

| Metric | Target | Tool |
|--------|--------|------|
| **Time to First Byte (TTFB)** | < 200ms | Vercel Analytics |
| **First Contentful Paint (FCP)** | < 1.5s | Lighthouse |
| **Largest Contentful Paint (LCP)** | < 2.5s | Web Vitals |
| **Time to Interactive (TTI)** | < 3.5s | Lighthouse |
| **AI Response Time** | < 3s (streaming) | Custom logging |
| **Database Query Time** | < 100ms | Supabase logs |

### Optimization Techniques

**Frontend:**
- Code splitting (Next.js automatic)
- Image optimization (next/image)
- Lazy loading (React.lazy)
- Prefetch links (next/link)

**Backend:**
- Connection pooling (Supabase handles)
- Query optimization (indexes)
- Parallel requests (Promise.all)
- Streaming responses (SSE)

**AI:**
- Smart model routing
- Context window management
- Prompt caching (Phase 2)
- Batch processing (Phase 2)

---

## 13. Security Architecture

```mermaid
graph TB
    User[User] -->|HTTPS| Vercel[Vercel Edge]
    Vercel -->|TLS| Next[Next.js]
    Next -->|JWT| Auth[Supabase Auth]
    Next -->|RLS| DB[(Database)]
    
    subgraph Security Layers
        RateLimit[Rate Limiting]
        CSRF[CSRF Protection]
        XSS[XSS Prevention]
        SQL[SQL Injection Protection]
        Encrypt[Data Encryption]
    end
    
    Next --> RateLimit
    Next --> CSRF
    Next --> XSS
    DB --> SQL
    DB --> Encrypt
```

**Security Checklist:**

- [x] **HTTPS only** - Vercel enforces TLS
- [x] **HTTPOnly cookies** - Session tokens secure
- [x] **CSRF tokens** - Next.js built-in
- [x] **SQL injection** - Parameterized queries
- [x] **XSS protection** - React escapes by default
- [x] **Rate limiting** - Per-route limits
- [x] **Content Security Policy** - Headers configured
- [x] **Data encryption** - At rest (Supabase) & in transit
- [x] **API key rotation** - Environment variables
- [x] **Audit logging** - Track critical actions

---

## 14. Deployment Pipeline

```mermaid
flowchart LR
    Dev[Local Dev] -->|git push| GitHub[GitHub Repo]
    GitHub -->|webhook| Vercel[Vercel Build]
    Vercel --> Tests{Run Tests}
    Tests -->|Fail| Notify[Slack/Email Alert]
    Tests -->|Pass| Build[Build App]
    Build --> Deploy[Deploy to Edge]
    Deploy --> Health{Health Check}
    Health -->|Fail| Rollback[Auto Rollback]
    Health -->|Pass| Live[Live in Production]
    
    Live --> Monitor[Monitoring]
    Monitor --> Sentry[Sentry Errors]
    Monitor --> Analytics[Usage Analytics]
    
    Rollback --> Notify
```

**Deployment Strategy:**

1. **Development:** 
   - Work in feature branches
   - Run locally with `npm run dev`
   - Supabase local instance for testing

2. **Staging:**
   - Push to `develop` branch
   - Auto-deploy to staging.lifecoach.ai
   - Run E2E tests
   - Manual QA

3. **Production:**
   - Merge to `main` branch
   - Auto-deploy to lifecoach.ai
   - Canary release (5% traffic, then 100%)
   - Monitor for 1 hour

4. **Rollback:**
   - One-click rollback in Vercel
   - Or `git revert` + push

---

## 15. Scalability Considerations

### Current Architecture Limits

| Resource | Limit | Scale Path |
|----------|-------|------------|
| **Vercel Functions** | 10s timeout | Move long tasks to background jobs |
| **Database connections** | 25 (free tier) | Upgrade to Pro, connection pooling |
| **Storage** | 1GB (free tier) | Upgrade, move media to Cloudflare R2 |
| **Bandwidth** | 100GB/month | Upgrade to Pro, use CDN |

### Scaling Roadmap

**0-1K users:** Current architecture sufficient  
**1K-10K users:** Add Redis for caching, upgrade database  
**10K-100K users:** Introduce background job queue (BullMQ + Redis)  
**100K+ users:** Microservices, dedicated AI inference, multi-region database

---

## Summary

This architecture achieves:

✅ **Simplicity:** Single codebase, minimal services  
✅ **Cost Efficiency:** ~$20/month to start  
✅ **Speed:** Serverless = instant scaling  
✅ **Security:** Industry-standard practices  
✅ **Maintainability:** One developer can manage it  
✅ **Scalability:** Clear path to 100K+ users

**Next:** Review the 12-week development timeline to see how this architecture will be built incrementally.
