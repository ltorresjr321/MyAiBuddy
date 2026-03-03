# LifeCoach AI - Cost Optimization Strategy

**Goal:** Keep operational costs under $100/month for first 100 users, scale economically to 10K+ users

---

## Cost Structure Overview

### Fixed Costs (Monthly)

| Service | Tier | Cost |
|---------|------|------|
| Domain Registration | .com | $1.25/mo (amortized) |
| Vercel Hosting | Hobby → Pro | $0 → $20 |
| Supabase Database | Free → Pro | $0 → $25 |
| **Subtotal Fixed** | | **$1.25 → $46.25** |

### Variable Costs (Usage-Based)

| Service | Unit Cost | MVP Usage | Cost |
|---------|-----------|-----------|------|
| OpenAI API | Per 1M tokens | ~5M tokens/mo | $20-50 |
| Stripe | 2.9% + $0.30 | $100 revenue | $3.20 |
| Emails (Resend) | Per 1K emails | 1K emails | $0 |
| **Subtotal Variable** | | | **$23-53** |

### **Total Estimated Monthly Cost**

| Phase | Users | Total Cost | Cost per User |
|-------|-------|------------|---------------|
| **MVP Launch** | 0-100 | $25-100 | $0.25-1.00 |
| **Early Growth** | 100-1,000 | $150-400 | $0.15-0.40 |
| **Scale** | 1,000-10,000 | $800-2,000 | $0.08-0.20 |

---

## Primary Cost Driver: OpenAI API

### Token Economics

**Average Conversation:**
- User message: 50 tokens
- System prompt + memory: 200 tokens
- AI response: 300 tokens
- **Total per turn: 550 tokens**

**Cost per Conversation Turn:**

| Model | Input Cost | Output Cost | Total per Turn |
|-------|-----------|-------------|----------------|
| GPT-4o-mini | 500 × $0.15/1M = $0.000075 | 300 × $0.60/1M = $0.00018 | **$0.000255** |
| GPT-4o | 500 × $2.50/1M = $0.00125 | 300 × $10/1M = $0.003 | **$0.00425** |

**Monthly AI Cost Scenarios:**

| Users | Msgs/User/Day | Model Split | Monthly Cost |
|-------|---------------|-------------|--------------|
| 100 | 10 | 90% mini, 10% standard | $22.95 |
| 1,000 | 10 | 90% mini, 10% standard | $229.50 |
| 10,000 | 10 | 90% mini, 10% standard | $2,295 |

---

## Optimization Strategy 1: Smart Model Routing

### Intent Classification

Route to cheaper GPT-4o-mini for:
- ✅ Greetings ("Hi", "Hello", "How are you")
- ✅ Simple questions ("What time is it?")
- ✅ Casual chat
- ✅ Short responses (< 100 tokens)
- ✅ Emotional check-ins

Route to GPT-4o for:
- 🎯 Complex planning requests
- 🎯 Multi-step problem solving
- 🎯 Long-form content generation
- 🎯 Nuanced emotional support

### Implementation

```typescript
async function classifyIntent(message: string): Promise<'simple' | 'complex'> {
  const simplePatterns = [
    /^(hi|hello|hey|good morning|good evening)/i,
    /^how are you/i,
    /^(thanks|thank you)/i,
    /^(yes|no|ok|okay)/i
  ];
  
  if (message.length < 50) return 'simple';
  if (simplePatterns.some(pattern => pattern.test(message))) return 'simple';
  
  // Use GPT-4o-mini to classify (costs $0.000008)
  const classification = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'Classify this query as "simple" or "complex".' },
      { role: 'user', content: message }
    ],
    max_tokens: 5
  });
  
  return classification.choices[0].message.content.includes('simple') ? 'simple' : 'complex';
}
```

**Cost Savings:** 70-80% reduction in AI spend

---

## Optimization Strategy 2: Response Caching

### What to Cache

**High cache-hit rate:**
- Common greetings
- FAQ answers
- Feature explanations
- Error messages

**Do NOT cache:**
- Personalized responses
- Time-sensitive info
- User-specific advice

### Implementation

```typescript
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

async function getCachedResponse(messageHash: string): Promise<string | null> {
  return await redis.get(`ai:response:${messageHash}`);
}

async function cacheResponse(messageHash: string, response: string, ttl: number = 3600) {
  await redis.setex(`ai:response:${messageHash}`, ttl, response);
}

// Usage in chat API
const messageHash = hashMessage(userMessage.toLowerCase().trim());
const cached = await getCachedResponse(messageHash);

if (cached) {
  return cached; // $0 cost!
}

const aiResponse = await callOpenAI(userMessage);
await cacheResponse(messageHash, aiResponse, 3600); // Cache for 1 hour
```

**Tool:** Upstash Redis (free tier: 10K requests/day)

**Cost Savings:** 15-25% reduction via cache hits

---

## Optimization Strategy 3: Context Window Management

### Problem
Loading entire conversation history is expensive:
- 100 message history = 10,000+ tokens
- At $0.15/1M tokens = $0.0015 per request
- Unnecessary for most conversations

### Solution: Smart Context Pruning

```typescript
function buildContextWindow(messages: Message[], maxTokens: number = 2000) {
  // Always include: last 5 messages + important memories
  let context = [];
  let tokenCount = 0;
  
  // Add recent messages (most relevant)
  const recentMessages = messages.slice(-5);
  for (const msg of recentMessages) {
    const tokens = estimateTokens(msg.content);
    if (tokenCount + tokens > maxTokens) break;
    context.unshift(msg);
    tokenCount += tokens;
  }
  
  return context;
}

function estimateTokens(text: string): number {
  // Rough estimate: 1 token ≈ 4 characters
  return Math.ceil(text.length / 4);
}
```

**Cost Savings:** 40-60% reduction in input tokens

---

## Optimization Strategy 4: Rate Limiting & Tier Management

### Free Tier Limits

**Aggressive rate limits to protect costs:**
- 5 messages per minute
- 50 messages per day
- Ad required every 5 messages → forces upgrade or ads

```typescript
// Rate limiting logic
async function checkRateLimit(userId: string, tier: string) {
  const limits = {
    free: { perMinute: 5, perDay: 50 },
    pro: { perMinute: 30, perDay: 1000 },
    elite: { perMinute: 100, perDay: 10000 }
  };
  
  const userLimit = limits[tier];
  const minuteKey = `ratelimit:${userId}:minute`;
  const dayKey = `ratelimit:${userId}:day`;
  
  const minuteCount = await redis.incr(minuteKey);
  const dayCount = await redis.incr(dayKey);
  
  if (minuteCount === 1) await redis.expire(minuteKey, 60);
  if (dayCount === 1) await redis.expire(dayKey, 86400);
  
  if (minuteCount > userLimit.perMinute) {
    throw new RateLimitError('Slow down! Try again in a minute.');
  }
  
  if (dayCount > userLimit.perDay) {
    throw new RateLimitError('Daily limit reached. Upgrade for unlimited messages!');
  }
}
```

**Cost Protection:** Caps free user AI spend at ~$3/user/month

---

## Optimization Strategy 5: Prompt Engineering for Brevity

### System Prompt Optimization

**Bad (wasteful):**
```
You are LifeCoach AI, a friendly, supportive, empathetic, caring, 
understanding, and helpful AI companion designed to assist users with 
their daily lives, productivity, emotional wellbeing, goal setting, 
habit formation, and overall life optimization. [500+ tokens]
```

**Good (efficient):**
```
You're LifeCoach AI: supportive, practical, non-judgmental. 
Focus on actionable advice. Keep responses under 150 words unless details needed.
[30 tokens]
```

**Cost Savings:** 90% reduction in system prompt tokens

### Response Length Control

```typescript
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [...],
  max_tokens: 300, // Hard cap ← prevents runaway costs
  temperature: 0.7
});
```

---

## Optimization Strategy 6: Batch Processing

### Memory Extraction (Async)

Instead of extracting memories after every message:
- Queue messages for batch processing
- Run extraction job once per hour
- Use GPT-4o-mini in batch mode (50% discount)

```typescript
// Add to queue
await queue.add('extract-memories', { userId, conversationId });

// Process batch every hour
cron.schedule('0 * * * *', async () => {
  const jobs = await queue.getJobs(['waiting']);
  const messages = await db.getMessagesForMemoryExtraction(jobs);
  
  // Single API call with multiple conversations
  const memories = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'Extract key facts from these conversations...' },
      { role: 'user', content: JSON.stringify(messages) }
    ]
  });
  
  await saveMemories(memories);
});
```

**Cost Savings:** 50% on batch API calls (OpenAI batch mode)

---

## Optimization Strategy 7: Tiered AI Quality

### Different Models by Tier

| Tier | Primary Model | Fallback | Max Tokens/Response |
|------|--------------|----------|---------------------|
| Free | GPT-4o-mini | None | 150 |
| Pro | GPT-4o-mini (90%), GPT-4o (10%) | GPT-4o-mini | 300 |
| Elite | GPT-4o | GPT-4o-mini | 500 |

**Rationale:** Elite users expect premium, free users get "good enough"

---

## Optimization Strategy 8: Ad Revenue Offsetting

### Ad Revenue Targets

**Google AdSense Performance:**
- CPM (cost per 1000 views): $2-5
- Click-through rate: 1-3%
- CPC (cost per click): $0.50-2.00

**Revenue per Free User (Monthly):**
- 50 messages/month
- Ad every 5 messages = 10 ad views
- 10 views × $3 CPM / 1000 = **$0.03/user/month**

**Reality Check:** Ad revenue is LOW. Need 1000 free users to offset $30 costs.

**Strategy:** Ads are primarily a *friction point* to drive upgrades, not a revenue source (initially).

---

## Optimization Strategy 9: Infrastructure Efficiency

### Vercel (Free → Pro Transition)

**Stay on Free tier as long as possible:**
- 100GB bandwidth/month (enough for 1-2K users)
- Unlimited serverless function invocations
- 100GB-hours of compute

**Upgrade to Pro ($20) when:**
- Bandwidth exceeds 80GB/month
- Need preview deployments for team
- Want analytics & monitoring

### Supabase (Free → Pro Transition)

**Free tier limits:**
- 500MB database (enough for ~10K users with our schema)
- 50GB bandwidth
- 1GB file storage

**Upgrade to Pro ($25) when:**
- Database > 400MB
- Need daily backups
- Want better performance

### Cost-Per-User Targets

| Metric | Target | How to Achieve |
|--------|--------|---------------|
| **AI cost per user** | < $0.20/month | Smart routing + caching |
| **Infrastructure per user** | < $0.05/month | Serverless + free tiers |
| **Total COGS** | < $0.25/month | All optimizations combined |

**With $10/month Pro plan:**
- Gross margin: **97.5%** 🎉

---

## Monitoring & Alerts

### Cost Tracking Dashboard

Track these metrics daily:

```typescript
{
  date: '2025-12-13',
  metrics: {
    totalUsers: 150,
    activeUsers: 75,
    messagesProcessed: 750,
    tokensConsumed: {
      input: 375000,
      output: 225000
    },
    costs: {
      openai: 15.50,
      vercel: 0,
      supabase: 0,
      total: 15.50
    },
    costPerActiveUser: 0.21,
    revenue: 80.00, // 8 Pro users × $10
    grossMargin: 64.50,
    marginPercent: 81.25
  }
}
```

### Cost Alerts

Set up alerts when:
- Daily AI cost > $50
- Cost per user > $0.50
- Gross margin < 70%
- Any service approaching free tier limits

**Tool:** Custom script + Slack webhook

---

## Emergency Cost Controls

### If Costs Spike Unexpectedly

**Immediate Actions:**
1. **Pause free signups** temporarily
2. **Increase rate limits** (reduce to 3 msgs/min for free)
3. **Increase ad frequency** (every 3 messages instead of 5)
4. **Disable GPT-4o** (use only mini)
5. **Enable aggressive caching** (increase TTL to 24h)

**Nuclear Option:**
- Switch to "maintenance mode"
- Only paid users get access
- Fix cost leaks before re-enabling free tier

---

## Long-Term Cost Reduction

### Phase 2 Optimizations (Months 4-6)

1. **Fine-tune custom model** on conversation data
   - 10x cheaper than GPT-4o
   - Personalized to our use case

2. **Self-host smaller models** for simple queries
   - Llama 3 8B on Modal/Replicate
   - $0.0001 per token vs $0.00015 (50% savings)

3. **Negotiate enterprise pricing** with OpenAI
   - After $5K spend, ask for discount
   - Typically 20-40% off at scale

4. **Direct ad partnerships**
   - Wellness brands pay $5-10 CPM
   - 3-5x more than AdSense

---

## Cost Projection Models

### Scenario 1: Slow Growth

| Month | Users | Active % | Messages | AI Cost | Infra | Revenue | Profit |
|-------|-------|----------|----------|---------|-------|---------|--------|
| 1 | 100 | 50% | 1.5K | $15 | $1 | $0 | **-$16** |
| 2 | 200 | 50% | 3K | $30 | $1 | $20 | **-$11** |
| 3 | 400 | 40% | 4.8K | $45 | $1 | $60 | **+$14** |
| 6 | 1K | 35% | 10.5K | $120 | $46 | $300 | **+$134** |
| 12 | 5K | 25% | 37.5K | $500 | $100 | $2K | **+$1.4K** |

**Break-even:** Month 3

### Scenario 2: Viral Growth

| Month | Users | Active % | Messages | AI Cost | Infra | Revenue | Profit |
|-------|-------|----------|----------|---------|-------|---------|--------|
| 1 | 500 | 60% | 9K | $90 | $46 | $50 | **-$86** |
| 2 | 2K | 50% | 30K | $300 | $100 | $200 | **-$200** |
| 3 | 10K | 40% | 120K | $1.2K | $200 | $1K | **-$400** |
| 6 | 50K | 30% | 450K | $5K | $800 | $10K | **+$4.2K** |

**Break-even:** Month 4-5  
**Challenge:** Need $500-1000 runway for months 2-4

---

## Funding Requirements

### Bootstrap Scenario (Recommended)
- **Initial investment:** $100-200
- **Monthly burn:** $25-100
- **Runway needed:** 3-6 months = **$600-900 total**
- **Break-even:** Month 3-4

### Funded Scenario
- Raise $10K seed
- Hire contractor for design/frontend
- Pay for ads to acquire users faster
- Break-even: Month 2-3

---

## Summary: Cost Optimization Checklist

- [x] Use GPT-4o-mini for 90% of requests
- [x] Implement smart model routing
- [x] Cache common responses (Redis)
- [x] Limit context window to 2K tokens
- [x] Cap response length at 300 tokens
- [x] Rate limit free users aggressively
- [x] Batch memory extraction hourly
- [x] Stay on free tiers until necessary
- [x] Monitor costs daily
- [x] Set up cost spike alerts
- [ ] Fine-tune custom model (Phase 2)
- [ ] Negotiate enterprise pricing (Phase 2)
- [ ] Direct ad partnerships (Phase 2)

**Target Achieved:** < $100/month for first 100 users ✅

Next: Review post-MVP roadmap to see future enhancements and revenue opportunities.
