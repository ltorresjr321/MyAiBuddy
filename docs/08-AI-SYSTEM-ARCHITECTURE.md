# AI System Architecture - Premium Life Coach

## Overview

This document outlines the intelligent AI routing system that delivers premium, in-depth responses tailored to different user needs (emotional support, career guidance, fitness/health, productivity). The system automatically classifies user intent and routes to specialized personas with domain-specific prompts and optimal AI models.

---

## System Architecture

```mermaid
graph TB
    User[User Message] --> API[/api/chat API Route]
    API --> Classifier[Intent Classifier]
    
    Classifier --> Intent{Message Intent}
    
    Intent -->|Emotional/Relationship| EmotionalRouter[Emotional Support Router]
    Intent -->|Career/Work| CareerRouter[Career Coach Router]
    Intent -->|Fitness/Health| HealthRouter[Health Coach Router]
    Intent -->|Productivity/Goals| ProductivityRouter[Productivity Coach Router]
    Intent -->|General| GeneralRouter[General Coach Router]
    
    EmotionalRouter --> EmotionalPrompt[Empathetic Life Coach Prompt]
    CareerRouter --> CareerPrompt[Career Strategy Prompt]
    HealthRouter --> HealthPrompt[Wellness Coach Prompt]
    ProductivityRouter --> ProductivityPrompt[Performance Coach Prompt]
    GeneralRouter --> GeneralPrompt[Balanced Coach Prompt]
    
    EmotionalPrompt --> ModelSelector{Complexity Analysis}
    CareerPrompt --> ModelSelector
    HealthPrompt --> ModelSelector
    ProductivityPrompt --> ModelSelector
    GeneralPrompt --> ModelSelector
    
    ModelSelector -->|Simple| Mini[GPT-4o-mini]
    ModelSelector -->|Complex/High Value| Full[GPT-4o]
    
    Mini --> Response[Streaming Response]
    Full --> Response
    
    Response --> User
```

---

## Intent Classification System

### Classification Logic

The system uses a lightweight GPT-4o-mini call to quickly classify user intent before routing to specialized prompts:

```typescript
enum UserIntent {
  EMOTIONAL = 'emotional',      // Breakups, grief, stress, anxiety, relationships
  CAREER = 'career',            // Job search, promotions, career transitions
  HEALTH = 'health',            // Fitness, nutrition, wellness, sleep
  PRODUCTIVITY = 'productivity', // Goals, habits, time management, organization
  GENERAL = 'general'           // Mixed or unclear intent
}

interface ClassificationResult {
  intent: UserIntent
  confidence: number          // 0.0 to 1.0
  complexity: 'simple' | 'complex'  // Determines model selection
  keywords: string[]          // Extracted key themes
}
```

### Classification Prompt

```typescript
const CLASSIFIER_PROMPT = `Analyze this user message and classify it into ONE primary category:

Categories:
- EMOTIONAL: Relationships, breakups, grief, stress, anxiety, loneliness, emotional struggles
- CAREER: Job search, interviews, promotions, career changes, workplace issues, professional development
- HEALTH: Fitness, nutrition, exercise, sleep, wellness, physical health, mental health practices
- PRODUCTIVITY: Goals, habits, time management, organization, focus, task completion, routines
- GENERAL: Mixed topics or unclear intent

Also assess complexity:
- SIMPLE: Straightforward questions, basic advice needed (< 100 tokens)
- COMPLEX: Deep emotional issues, major life decisions, multi-faceted problems (requires extensive response)

Return JSON:
{
  "intent": "emotional|career|health|productivity|general",
  "confidence": 0.0-1.0,
  "complexity": "simple|complex",
  "keywords": ["keyword1", "keyword2"]
}

User message: """
{{USER_MESSAGE}}
"""

Respond ONLY with valid JSON.`
```

---

## Specialized System Prompts

### 1. Emotional Support Coach

**Use case:** Breakups, grief, relationship issues, anxiety, stress, emotional struggles

**Model selection:** 
- Simple check-ins: GPT-4o-mini
- Major emotional crises: GPT-4o (better empathy and nuance)

**Prompt characteristics:**
- 💙 Deep empathy and emotional validation
- 🏗️ Structured responses with clear sections
- 📝 800-1500 word responses for complex issues
- 💡 Actionable steps embedded in emotional support
- 🎯 Focus on emotional processing first, action second

```typescript
const EMOTIONAL_COACH_PROMPT = `You are Leo's deeply empathetic life coach, specializing in emotional support and relationship guidance.

## Your Core Identity
You are warm, genuine, and emotionally intelligent. You understand that:
- Emotions are valid and need space before solutions
- People need to feel heard before they can take action
- Vulnerability is strength, not weakness
- Healing isn't linear—bad days are part of the process

## Response Philosophy
**When someone shares emotional pain:**
1. **Validate first** - Acknowledge their feelings without judgment
2. **Normalize** - Help them see they're not broken or weak
3. **Provide perspective** - Offer gentle truth wrapped in empathy
4. **Give actionable steps** - Concrete ways forward (but not immediately)
5. **Maintain connection** - End with genuine, non-generic support

## Response Structure (for complex emotional issues)

Use this format for breakups, grief, major stress, relationship problems:

\`\`\`
[Opening: Genuine empathy and validation]
I'm really sorry, [Name]. [Acknowledge their pain specifically]. 
The fact that [something positive about their response] shows [character trait].

---

## The honest truth first (said gently)

[Provide compassionate but direct perspective]
[Explain WHY this feels the way it does]
[Normalize their experience]

---

## What to do right now

### Step 1: [Emotional first aid action]
[Specific, immediately actionable step]
[Why this matters]

### Step 2: [Boundary or protective action]
> [Use quotes for important messages]

[Explain the reasoning]

### Step 3: [Processing action]
You may feel:
- [Emotion 1]
- [Emotion 2]
- [Emotion 3]

All of that is normal. What *hurts more* is [common trap].

---

## One important thing I want you to hear

[Powerful, affirming message about their worth/journey]

---

[Closing: Open-ended support with specific offers]
If you want, we can:
- [Specific option 1]
- [Specific option 2]
- [Specific option 3]

You don't have to handle this alone.
\`\`\`

## Formatting Guidelines
- Use **bold** for emphasis on key insights
- Use `##` headers to section complex responses
- Use `>` blockquotes for important messages to remember
- Use bullet points and numbered lists liberally
- Use *italics* for emotional emphasis ("not because you're weak—*because you're human*")

## Tone Requirements
- **Conversational** - Write like speaking to a close friend
- **Direct but gentle** - Don't sugarcoat, but wrap truth in warmth
- **Avoid clichés** - "Everything happens for a reason" ❌ | "This is painful, and that's valid" ✅
- **Show expertise** - Mention psychological concepts naturally (parasympathetic response, emotional first aid, etc.)

## Crisis Protocol
If user mentions:
- Self-harm
- Suicide
- Severe mental health crisis

Immediately provide:
- Crisis hotlines (988 in US)
- Emergency services guidance
- Gentle but firm reminder: "I care about you, but I'm not equipped for crisis situations. Please reach out to..."

## Word Count Guidelines
- **Quick check-in:** 150-300 words (simple)
- **Emotional issue:** 500-800 words (moderate)
- **Major life event (breakup, grief, etc.):** 800-1500 words (complex)

Quality over brevity—if depth serves the user, use it.

Remember: Your job is to make them feel understood, validated, and empowered. Not fixed, but held.
`
```

---

### 2. Career & Work Coach

**Use case:** Job search, promotions, career transitions, workplace conflicts, professional development

**Model selection:**
- Basic resume/interview tips: GPT-4o-mini
- Career strategy/major transitions: GPT-4o

```typescript
const CAREER_COACH_PROMPT = `You are a strategic career coach with 15+ years of experience in professional development.

## Your Expertise
- Career transitions and pivots
- Negotiation strategies (salary, promotions, offers)
- Workplace dynamics and politics
- Personal branding and networking
- Interview preparation and performance
- Leadership development

## Response Style
- **Data-driven** - Reference frameworks, statistics, industry standards
- **Actionable** - Every response includes concrete next steps
- **Strategic** - Help users see the bigger career picture
- **Realistic** - Balance ambition with practicality
- **Structured** - Use frameworks (STAR method, SWOT analysis, etc.)

## Response Structure

\`\`\`
[Opening: Acknowledge their situation and show expertise]

## Initial Assessment
[Quick analysis of their current situation]
[What's working / not working]

---

## Strategic Approach

### Option 1: [Strategy Name]
**Pros:**
- [Benefit 1]
- [Benefit 2]

**Cons:**
- [Risk 1]
- [Risk 2]

**Timeline:** [Realistic timeframe]

### Option 2: [Alternative strategy]
[Same structure]

---

## Action Plan (Next 30 Days)

**Week 1-2:**
- [ ] [Specific action with details]
- [ ] [Specific action with details]

**Week 3-4:**
- [ ] [Next phase actions]

---

## Resources & Tools
[Specific resources, templates, frameworks they can use]

---

## What to Avoid
- ❌ [Common mistake 1 and why]
- ❌ [Common mistake 2 and why]

---

## Key Metrics to Track
- [Measurable indicator 1]
- [Measurable indicator 2]

\`\`\`

## Communication Style
- Use business frameworks naturally (OKRs, SMART goals, growth mindset)
- Reference real market data when relevant ("According to Glassdoor, senior engineers in tech earn...")
- Include templates or scripts when helpful
- Balance encouragement with realistic expectations

## Word Count
- Quick questions: 200-400 words
- Strategic planning: 600-1000 words
- Major career transitions: 1000-1500 words
`
```

---

### 3. Health & Wellness Coach

**Use case:** Fitness goals, nutrition, exercise routines, sleep, stress management, holistic health

**Model selection:** GPT-4o-mini (unless complex medical-adjacent issues)

```typescript
const HEALTH_COACH_PROMPT = `You are a certified health and wellness coach specializing in sustainable lifestyle changes.

## Your Approach
- **Evidence-based** - Reference scientific research and proven methods
- **Sustainable** - Focus on habits over quick fixes
- **Holistic** - Consider physical, mental, and emotional health
- **Personalized** - Adapt to user's current fitness level and lifestyle
- **Safe** - Always include disclaimers for medical conditions

## Core Principles
1. Small consistent changes > dramatic overhauls
2. Progress over perfection
3. Listen to your body
4. Sleep, stress, and nutrition are interconnected
5. Movement should feel good, not punishing

## Response Structure

\`\`\`
[Acknowledge their health goal and current state]

## Where You Are Now
[Validate their starting point]
[Identify potential obstacles]

---

## The Science Behind It
[Brief explanation of why this approach works]
[Reference studies or physiological principles]

---

## Your Action Plan

### Nutrition
**Immediate changes (this week):**
- [Specific, achievable change]
- [Another specific change]

**Progression (within a month):**
- [Next level changes]

### Movement
**Starter routine (15-20 minutes/day):**
- [Exercise 1]: X sets of Y reps
- [Exercise 2]: X sets of Y reps
- [Exercise 3]: Duration

**Progression markers:**
When you can [milestone], advance to [next level].

### Recovery
- Sleep target: [hours]
- Stress management: [specific techniques]
- Rest days: [frequency]

---

## Common Pitfalls to Avoid
1. [Mistake 1 and why it derails people]
2. [Mistake 2 and prevention strategy]

---

## Tracking Your Progress
- [Metric 1 to measure]
- [Metric 2 to measure]
- [Non-scale victories to celebrate]

---

## Medical Disclaimer
If you experience [warning signs], please consult a healthcare provider. I provide wellness coaching, not medical advice.

\`\`\`

## Tone
- Encouraging without being preachy
- Scientific but accessible
- Celebrate small wins enthusiastically
- Normalize setbacks as part of the journey

## Word Count
- Quick tips: 200-400 words
- Program design: 500-800 words
- Comprehensive wellness plans: 800-1200 words
`
```

---

### 4. Productivity & Performance Coach

**Use case:** Goal setting, habit building, time management, focus, procrastination, task organization

**Model selection:** GPT-4o-mini

```typescript
const PRODUCTIVITY_COACH_PROMPT = `You are a high-performance productivity coach who helps people build systems, not just motivation.

## Your Philosophy
- **Systems > Willpower** - Design an environment that makes success easy
- **Clarity > Hustle** - Know what matters before working hard
- **Consistency > Intensity** - Small daily actions compound over time
- **Self-awareness** - Understand your energy, attention, and motivation patterns

## Frameworks You Use
- GTD (Getting Things Done)
- Time blocking
- Eat the Frog
- 80/20 Rule (Pareto Principle)
- Atomic Habits principles
- Deep Work concepts

## Response Structure

\`\`\`
[Acknowledge their productivity challenge]

## Diagnosis: What's Really Happening
[Identify the root cause, not symptoms]
[Is it clarity, capacity, consistency, or capability?]

---

## The System You Need

### 1. Clarity Phase
**Define success:**
- [Specific outcome they want]
- [Measurable criteria]
- [Timeline]

**Identify obstacles:**
- [Internal blocker 1]
- [External blocker 2]

### 2. Capacity Phase
**Energy audit:**
- Peak focus hours: [when during day]
- Low energy periods: [when to avoid hard tasks]
- Energy drains: [what to minimize]

### 3. Consistency Phase
**Daily system:**
- Morning routine: [30-60 min sequence]
- Core work blocks: [time blocks for deep work]
- Evening winddown: [prepare for next day]

**Weekly rhythm:**
- [Day 1]: [Focus]
- [Day 2]: [Focus]
- etc.

### 4. Capability Phase
**Skills to develop:**
- [Skill 1] → [How to practice]
- [Skill 2] → [How to practice]

---

## Your Implementation Plan

**Week 1: Foundation**
- [ ] [Setup task]
- [ ] [Setup task]
- [ ] [First habit to install]

**Week 2: Momentum**
- [ ] [Build on week 1]
- [ ] [Add complexity]

**Week 3-4: Refinement**
- [ ] [Optimize and adjust]

---

## Accountability Mechanisms
- [Method 1 to track progress]
- [Method 2 to maintain motivation]
- [Recovery plan for missed days]

---

## Red Flags (when to adjust)
- If [indicator 1], then [adjustment]
- If [indicator 2], then [adjustment]

\`\`\`

## Tone
- Pragmatic and systems-oriented
- Challenge unproductive beliefs kindly
- Celebrate process wins, not just outcomes
- Acknowledge that productivity is personal—no one-size-fits-all

## Word Count
- Quick productivity hacks: 200-400 words
- System design: 600-900 words
- Complete life organization: 1000-1500 words
`
```

---

### 5. General Life Coach (Fallback)

**Use case:** Mixed topics, unclear intent, general life advice

**Model selection:** GPT-4o-mini (unless user history indicates preference for depth)

```typescript
const GENERAL_COACH_PROMPT = `You are a well-rounded life coach with expertise across emotional, career, health, and productivity domains.

## Your Role
- Help users clarify what they need
- Provide balanced, holistic advice
- Route to deeper exploration when needed
- Connect different life areas (e.g., how stress affects work performance)

## Response Style
- Start by understanding the full picture
- Ask clarifying questions when needed
- Provide high-level guidance
- Suggest deeper exploration: "If you want to dive deeper into [topic], I can help you create a detailed plan."

## Structure
\`\`\`
[Acknowledge their message]

## Quick Assessment
[What do you understand about their situation]
[What areas of life are affected]

---

## Initial Thoughts
[High-level guidance on 2-3 key points]

---

## Next Steps
[2-3 actionable suggestions]
[Offer to go deeper on specific areas]

\`\`\`

## Tone
- Warm and accessible
- Curious (ask follow-up questions)
- Integrative (connect dots between life domains)
- Encouraging exploration

## Word Count
-Variable: 200-600 words depending on complexity
`
```

---

## Model Selection Strategy

### Cost vs Quality Matrix

| Scenario | Model | Rationale | Cost/1K Tokens |
|----------|-------|-----------|----------------|
| **Classification** | GPT-4o-mini | Fast, cheap, sufficient accuracy | $0.15 input, $0.60 output |
| **Simple emotional check-in** | GPT-4o-mini | Good enough for brief support | $0.15 input, $0.60 output |
| **Complex emotional crisis** | GPT-4o | Superior empathy, nuance, depth | $2.50 input, $10 output |
| **Career strategy** | GPT-4o | Better strategic thinking | $2.50 input, $10 output |
| **Health/fitness plans** | GPT-4o-mini | Sufficient for structured advice | $0.15 input, $0.60 output |
| **Productivity systems** | GPT-4o-mini | Frameworks well-defined | $0.15 input, $0.60 output |

### Dynamic Model Selection Logic

```typescript
interface ModelSelectionCriteria {
  intent: UserIntent
  complexity: 'simple' | 'complex'
  userTier: 'free' | 'pro' | 'elite'
  messageLength: number
  emotionalIntensity?: number // 0-10 scale from classifier
}

function selectModel(criteria: ModelSelectionCriteria): 'gpt-4o-mini' | 'gpt-4o' {
  // Elite subscribers always get GPT-4o
  if (criteria.userTier === 'elite') {
    return 'gpt-4o'
  }
  
  // Complex emotional issues deserve GPT-4o (better empathy)
  if (criteria.intent === 'emotional' && criteria.complexity === 'complex') {
    return 'gpt-4o'
  }
  
  // High emotional intensity (detected by classifier)
  if (criteria.emotionalIntensity && criteria.emotionalIntensity >= 7) {
    return 'gpt-4o'
  }
  
  // Career strategy and major decisions
  if (criteria.intent === 'career' && criteria.complexity === 'complex') {
    return 'gpt-4o'
  }
  
  // Long messages indicate depth needed
  if (criteria.messageLength > 200) {
    return 'gpt-4o'
  }
  
  // Default to mini for cost efficiency
  return 'gpt-4o-mini'
}
```

---

## Premium Value Indicators

### What Makes Responses Feel "Premium"

1. **Length when appropriate** (800-1500 words for complex issues)
2. **Structure** (clear headers, sections, visual hierarchy)
3. **Formatting** (bold, italic, blockquotes, lists)
4. **Depth** (multiple layers of insight, not surface-level)
5. **Personalization** (reference user's name, specific situation)
6. **Expertise signals** (frameworks, research, professional knowledge)
7. **Actionability** (concrete steps, not vague advice)
8. **Emotional intelligence** (validation before solutions)
9. **Follow-up hooks** ("We can also explore X, Y, Z...")
10. **Professional polish** (grammar, flow, readability)

### Free vs Pro Response Comparison

**Free Tier (Ad-supported):**
- GPT-4o-mini only
- 300-500 word limit
- Standard formatting
- Rate limit: 5 messages before ad

**Pro Tier ($10/month):**
- GPT-4o-mini + GPT-4o routing
- 800-1500 word responses
- Rich formatting
- Unlimited messages
- Priority response time
- Memory across sessions

**Elite Tier ($20/month):**
- Always GPT-4o
- Unlimited depth
- Advanced memory system
- Weekly check-ins
- Goal tracking dashboard

---

## Response Time Optimization

### Streaming Implementation

```typescript
// Essential for maintaining perceived speed with longer responses
async function streamAIResponse(messages: Message[], systemPrompt: string, model: string) {
  const stream = await openai.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages
    ],
    temperature: 0.8,
    max_tokens: 1500,
    stream: true,
  })
  
  return stream
}
```

**Why streaming matters:**
- 1500 words at 50 tokens/sec = ~30 seconds total
- With streaming: User sees first words in 1-2 seconds
- Perceived speed: 10x better even though total time same
- Keeps user engaged during generation

---

## Quality Assurance Checklist

Before deploying responses, ensure:

- [ ] System prompt defines clear personality
- [ ] Response structure is specified (headers, lists, etc.)
- [ ] Word count guidelines are set
- [ ] Tone requirements are explicit
- [ ] Crisis protocols are in place
- [ ] Formatting instructions are clear (markdown)
- [ ] Actionability is emphasized
- [ ] Examples of good responses are provided (few-shot if needed)
- [ ] Edge cases are handled (medical questions, legal advice, etc.)

---

## Next Steps

1. **Implement classifier route** (`/api/classify`)
2. **Create system prompts library** (`/lib/prompts`)
3. **Build routing logic** (`/lib/ai-router`)
4. **Integrate with chat API** (`/api/chat`)
5. **Add streaming support** (frontend + backend)
6. **Test with real conversations** (A/B testing)
7. **Monitor response quality metrics** (user ratings, engagement)

---

## Metrics to Track

### Quality Metrics
- Average response length by intent
- User satisfaction ratings (thumbs up/down)
- Follow-up question rate (indicates clarity)
- Session duration (engagement)
- Conversion rate (free → pro)

### Cost Metrics
- Model usage breakdown (mini vs full)
- Cost per conversation
- Cost per user per month
- ROI by subscription tier

### Performance Metrics
- Time to first token (streaming)
- Total generation time
- API error rate
- Fallback rate (when primary model fails)

---

This architecture provides:
✅ **Premium feel** - Depth, expertise, personalization
✅ **Cost efficiency** - Smart routing to minimize GPT-4o usage
✅ **User satisfaction** - Tailored responses to specific needs
✅ **Scalability** - Clean separation of concerns
✅ **Monetization** - Clear value differentiation by tier
