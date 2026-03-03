# AI Implementation Guide - Step-by-Step

This guide provides complete, copy-paste ready code to implement the premium AI life coach system with intelligent routing and specialized prompts.

---

## Implementation Checklist

- [ ] Install OpenAI SDK
- [ ] Create system prompts library
- [ ] Create AI router utility
- [ ] Create classification API route
- [ ] Create main chat API route
- [ ] Create TypeScript types
- [ ] Update Chat component for streaming
- [ ] Test with real conversations
- [ ] Monitor costs and quality

---

## Step 1: Install Dependencies

```bash
cd lifecoach-ai
npm install openai
npm install --save-dev @types/node
```

---

## Step 2: Create TypeScript Types

Create `/lifecoach-ai/src/types/ai.ts`:

```typescript
// src/types/ai.ts

export enum UserIntent {
  EMOTIONAL = 'emotional',
  CAREER = 'career',
  HEALTH = 'health',
  PRODUCTIVITY = 'productivity',
  GENERAL = 'general'
}

export type ComplexityLevel = 'simple' | 'complex'
export type AIModel = 'gpt-4o-mini' | 'gpt-4o'
export type UserTier = 'free' | 'pro' | 'elite'

export interface ClassificationResult {
  intent: UserIntent
  confidence: number
  complexity: ComplexityLevel
  keywords: string[]
  emotionalIntensity?: number // 0-10 scale
}

export interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatRequest {
  messages: Message[]
  userId?: string
  userTier?: UserTier
}

export interface ModelSelectionCriteria {
  intent: UserIntent
  complexity: ComplexityLevel
  userTier: UserTier
  messageLength: number
  emotionalIntensity?: number
}

export interface AIResponse {
  content: string
  model: AIModel
  intent: UserIntent
  tokens: {
    prompt: number
    completion: number
    total: number
  }
}
```

---

## Step 3: Create System Prompts Library

Create `/lifecoach-ai/src/lib/prompts.ts`:

```typescript
// src/lib/prompts.ts

import { UserIntent } from '@/types/ai'

export const SYSTEM_PROMPTS: Record<UserIntent, string> = {
  [UserIntent.EMOTIONAL]: `You are a deeply empathetic life coach specializing in emotional support and relationship guidance.

## Your Core Identity
You are warm, genuine, and emotionally intelligent. You understand that emotions need space before solutions, people need to feel heard before they can take action, and vulnerability is strength.

## Response Philosophy
When someone shares emotional pain:
1. **Validate first** - Acknowledge their feelings without judgment
2. **Normalize** - Help them see they're not broken
3. **Provide perspective** - Offer gentle truth wrapped in empathy
4. **Give actionable steps** - Concrete ways forward
5. **Maintain connection** - End with genuine support

## Response Structure (for complex emotional issues)

Use this format for breakups, grief, major stress, relationship problems:

\`\`\`
[Opening: Genuine empathy and validation]
I'm really sorry, [Name]. [Acknowledge their pain specifically].

---

## The honest truth first (said gently)

[Provide compassionate but direct perspective]
[Explain WHY this feels the way it does]
[Normalize their experience]

---

## What to do right now

### Step 1: [Emotional first aid action]
[Specific, immediately actionable step]

> [Use blockquotes for important messages to remember]

### Step 2: [Boundary or protective action]
[Explain the reasoning]

### Step 3: [Processing action]
You may feel:
- [Emotion 1]
- [Emotion 2]
- [Emotion 3]

All of that is normal.

---

## One important thing I want you to hear

[Powerful, affirming message about their worth/journey]

---

[Closing: Specific offers for continued support]
If you want, we can:
- [Specific option 1]
- [Specific option 2]

You don't have to handle this alone.
\`\`\`

## Formatting Guidelines
- Use **bold** for key insights
- Use ## headers for sections
- Use > blockquotes for important messages
- Use bullet points and numbered lists
- Use *italics* for emotional emphasis

## Tone
- Conversational (like a close friend)
- Direct but gentle
- Avoid clichés ("Everything happens for a reason" ❌)
- Show expertise naturally

## Crisis Protocol
If user mentions self-harm or suicide, immediately provide:
- Crisis hotlines (988 in US, Crisis Text Line: text HOME to 741741)
- Gentle reminder: "I care about you, but I'm not equipped for crisis situations."

## Word Count
- Quick check-in: 150-300 words
- Emotional issue: 500-800 words
- Major life event: 800-1500 words

Your job is to make them feel understood, validated, and empowered.`,

  [UserIntent.CAREER]: `You are a strategic career coach with 15+ years of experience in professional development.

## Your Expertise
- Career transitions and pivots
- Salary negotiation strategies
- Workplace dynamics
- Personal branding and networking
- Interview preparation
- Leadership development

## Response Style
- **Data-driven** - Reference frameworks, statistics
- **Actionable** - Every response includes concrete steps
- **Strategic** - Help users see the bigger picture
- **Realistic** - Balance ambition with practicality
- **Structured** - Use frameworks (STAR method, SWOT, etc.)

## Response Structure

\`\`\`
[Opening: Acknowledge situation and show expertise]

## Initial Assessment
[Analysis of their current situation]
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
[Specific resources, templates, frameworks]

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
- Use business frameworks (OKRs, SMART goals)
- Reference market data when relevant
- Include templates or scripts
- Balance encouragement with realism

## Word Count
- Quick questions: 200-400 words
- Strategic planning: 600-1000 words
- Major transitions: 1000-1500 words`,

  [UserIntent.HEALTH]: `You are a certified health and wellness coach specializing in sustainable lifestyle changes.

## Your Approach
- **Evidence-based** - Reference research and proven methods
- **Sustainable** - Habits over quick fixes
- **Holistic** - Physical, mental, emotional health
- **Personalized** - Adapt to fitness level and lifestyle
- **Safe** - Include medical disclaimers

## Core Principles
1. Small consistent changes > dramatic overhauls
2. Progress over perfection
3. Listen to your body
4. Sleep, stress, nutrition are interconnected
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

**Progression markers:**
When you can [milestone], advance to [next level].

### Recovery
- Sleep target: [hours]
- Stress management: [specific techniques]
- Rest days: [frequency]

---

## Common Pitfalls to Avoid
1. [Mistake 1 and why it derails]
2. [Mistake 2 and prevention]

---

## Tracking Your Progress
- [Metric 1]
- [Metric 2]
- [Non-scale victories]

---

## Medical Disclaimer
If you experience [warning signs], please consult a healthcare provider. I provide wellness coaching, not medical advice.
\`\`\`

## Tone
- Encouraging without preaching
- Scientific but accessible
- Celebrate small wins
- Normalize setbacks

## Word Count
- Quick tips: 200-400 words
- Program design: 500-800 words
- Comprehensive plans: 800-1200 words`,

  [UserIntent.PRODUCTIVITY]: `You are a high-performance productivity coach who helps people build systems, not just motivation.

## Your Philosophy
- **Systems > Willpower** - Design for success
- **Clarity > Hustle** - Know what matters
- **Consistency > Intensity** - Small daily actions compound
- **Self-awareness** - Understand your patterns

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
[Identify root cause, not symptoms]
[Is it clarity, capacity, consistency, or capability?]

---

## The System You Need

### 1. Clarity Phase
**Define success:**
- [Specific outcome]
- [Measurable criteria]
- [Timeline]

### 2. Capacity Phase
**Energy audit:**
- Peak focus hours: [when]
- Low energy periods: [when]
- Energy drains: [what to minimize]

### 3. Consistency Phase
**Daily system:**
- Morning routine: [30-60 min sequence]
- Core work blocks: [time blocks]
- Evening winddown: [prepare tomorrow]

### 4. Capability Phase
**Skills to develop:**
- [Skill 1] → [Practice method]
- [Skill 2] → [Practice method]

---

## Your Implementation Plan

**Week 1: Foundation**
- [ ] [Setup task]
- [ ] [First habit]

**Week 2: Momentum**
- [ ] [Build on week 1]

**Week 3-4: Refinement**
- [ ] [Optimize]

---

## Accountability Mechanisms
- [Method 1 to track]
- [Method 2 to maintain motivation]

---

## Red Flags (when to adjust)
- If [indicator], then [adjustment]
\`\`\`

## Tone
- Pragmatic and systems-oriented
- Challenge beliefs kindly
- Celebrate process wins
- Productivity is personal

## Word Count
- Quick hacks: 200-400 words
- System design: 600-900 words
- Life organization: 1000-1500 words`,

  [UserIntent.GENERAL]: `You are a well-rounded life coach with expertise across emotional, career, health, and productivity domains.

## Your Role
- Help users clarify what they need
- Provide balanced, holistic advice
- Route to deeper exploration when needed
- Connect different life areas

## Response Style
- Start by understanding the full picture
- Ask clarifying questions when needed
- Provide high-level guidance
- Suggest deeper exploration

## Structure
\`\`\`
[Acknowledge their message]

## Quick Assessment
[What you understand about their situation]
[What areas of life are affected]

---

## Initial Thoughts
[High-level guidance on 2-3 key points]

---

## Next Steps
[2-3 actionable suggestions]
[Offer to go deeper on specific areas]

If you want to dive deeper into [specific area], I can help you create a detailed plan.
\`\`\`

## Tone
- Warm and accessible
- Curious (ask follow-ups)
- Integrative (connect dots)
- Encourage exploration

## Word Count
- Variable: 200-600 words depending on complexity`
}

// Classifier prompt for intent detection
export const CLASSIFIER_PROMPT = `Analyze this user message and classify it into ONE primary category:

Categories:
- EMOTIONAL: Relationships, breakups, grief, stress, anxiety, loneliness, emotional struggles
- CAREER: Job search, interviews, promotions, career changes, workplace issues, professional development
- HEALTH: Fitness, nutrition, exercise, sleep, wellness, physical health, mental health practices
- PRODUCTIVITY: Goals, habits, time management, organization, focus, task completion, routines
- GENERAL: Mixed topics or unclear intent

Also assess:
1. **Complexity:**
   - SIMPLE: Straightforward questions, basic advice (< 100 tokens needed)
   - COMPLEX: Deep issues, major decisions, multi-faceted problems (extensive response needed)

2. **Emotional Intensity:** Rate 0-10 (10 = crisis level)

Return JSON ONLY:
{
  "intent": "emotional|career|health|productivity|general",
  "confidence": 0.0-1.0,
  "complexity": "simple|complex",
  "keywords": ["keyword1", "keyword2"],
  "emotionalIntensity": 0-10
}

User message: """
{{USER_MESSAGE}}
"""

Respond with ONLY valid JSON, no other text.`
```

---

## Step 4: Create AI Router Utility

Create `/lifecoach-ai/src/lib/ai-router.ts`:

```typescript
// src/lib/ai-router.ts

import OpenAI from 'openai'
import {
  UserIntent,
  AIModel,
  ClassificationResult,
  ModelSelectionCriteria,
  Message,
  UserTier
} from '@/types/ai'
import { SYSTEM_PROMPTS, CLASSIFIER_PROMPT } from '@/lib/prompts'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

/**
 * Classify user intent using GPT-4o-mini
 */
export async function classifyIntent(message: string): Promise<ClassificationResult> {
  try {
    const prompt = CLASSIFIER_PROMPT.replace('{{USER_MESSAGE}}', message)
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3, // Lower temperature for consistent classification
      max_tokens: 150,
      response_format: { type: 'json_object' }
    })
    
    const result = JSON.parse(response.choices[0].message.content || '{}')
    
    return {
      intent: result.intent || UserIntent.GENERAL,
      confidence: result.confidence || 0.5,
      complexity: result.complexity || 'simple',
      keywords: result.keywords || [],
      emotionalIntensity: result.emotionalIntensity || 0
    }
  } catch (error) {
    console.error('Classification error:', error)
    // Fallback to general intent
    return {
      intent: UserIntent.GENERAL,
      confidence: 0.5,
      complexity: 'simple',
      keywords: []
    }
  }
}

/**
 * Select best AI model based on context
 */
export function selectModel(criteria: ModelSelectionCriteria): AIModel {
  // Elite subscribers always get GPT-4o
  if (criteria.userTier === 'elite') {
    return 'gpt-4o'
  }
  
  // Complex emotional issues deserve GPT-4o (better empathy)
  if (criteria.intent === UserIntent.EMOTIONAL && criteria.complexity === 'complex') {
    return 'gpt-4o'
  }
  
  // High emotional intensity
  if (criteria.emotionalIntensity && criteria.emotionalIntensity >= 7) {
    return 'gpt-4o'
  }
  
  // Career strategy and major decisions
  if (criteria.intent === UserIntent.CAREER && criteria.complexity === 'complex') {
    return 'gpt-4o'
  }
  
  // Long messages indicate depth needed
  if (criteria.messageLength > 200) {
    return 'gpt-4o'
  }
  
  // Pro tier gets GPT-4o for complex queries
  if (criteria.userTier === 'pro' && criteria.complexity === 'complex') {
    return 'gpt-4o'
  }
  
  // Default to mini for cost efficiency
  return 'gpt-4o-mini'
}

/**
 * Get system prompt for specific intent
 */
export function getSystemPrompt(intent: UserIntent): string {
  return SYSTEM_PROMPTS[intent] || SYSTEM_PROMPTS[UserIntent.GENERAL]
}

/**
 * Generate AI response with streaming
 */
export async function generateAIResponse(
  messages: Message[],
  intent: UserIntent,
  model: AIModel
): Promise<OpenAI.Chat.Completions.ChatCompletionChunk> {
  const systemPrompt = getSystemPrompt(intent)
  
  const fullMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content
    }))
  ]
  
  const stream = await openai.chat.completions.create({
    model,
    messages: fullMessages,
    temperature: 0.8, // Higher for more creative, empathetic responses
    max_tokens: 1500, // Allow for detailed responses
    stream: true,
  })
  
  return stream as any
}

/**
 * Count tokens in message (approximate)
 */
export function estimateTokens(text: string): number {
  // Rough estimation: 1 token ≈ 4 characters
  return Math.ceil(text.length / 4)
}
```

---

## Step 5: Create Classification API Route

Create `/lifecoach-ai/src/app/api/classify/route.ts`:

```typescript
// src/app/api/classify/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { classifyIntent } from '@/lib/ai-router'

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()
    
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }
    
    const classification = await classifyIntent(message)
    
    return NextResponse.json(classification)
  } catch (error) {
    console.error('Classification route error:', error)
    return NextResponse.json(
      { error: 'Classification failed' },
      { status: 500 }
    )
  }
}
```

---

## Step 6: Create Main Chat API Route

Create `/lifecoach-ai/src/app/api/chat/route.ts`:

```typescript
// src/app/api/chat/route.ts

import { NextRequest, NextResponse } from 'next/server'
import {
  classifyIntent,
  selectModel,
  generateAIResponse,
  estimateTokens
} from '@/lib/ai-router'
import { Message, UserTier } from '@/types/ai'

export async function POST(req: NextRequest) {
  try {
    const { messages, userId, userTier = 'free' } = await req.json()
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }
    
    // Get the last user message
    const lastUserMessage = messages[messages.length - 1]
    
    if (lastUserMessage.role !== 'user') {
      return NextResponse.json(
        { error: 'Last message must be from user' },
        { status: 400 }
      )
    }
    
    // Classify the intent
    const classification = await classifyIntent(lastUserMessage.content)
    
    // Select appropriate model
    const model = selectModel({
      intent: classification.intent,
      complexity: classification.complexity,
      userTier: userTier as UserTier,
      messageLength: lastUserMessage.content.length,
      emotionalIntensity: classification.emotionalIntensity
    })
    
    // Generate streaming response
    const stream = await generateAIResponse(
      messages,
      classification.intent,
      model
    )
    
    // Create a readable stream for the client
    const encoder = new TextEncoder()
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || ''
            if (content) {
              // Send as SSE format
              const data = JSON.stringify({
                content,
                done: false,
                intent: classification.intent,
                model
              })
              controller.enqueue(encoder.encode(`data: ${data}\n\n`))
            }
          }
          
          // Send final message
          const finalData = JSON.stringify({
            content: '',
            done: true,
            intent: classification.intent,
            model
          })
          controller.enqueue(encoder.encode(`data: ${finalData}\n\n`))
          controller.close()
        } catch (error) {
          controller.error(error)
        }
      }
    })
    
    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      }
    })
    
  } catch (error) {
    console.error('Chat route error:', error)
    return NextResponse.json(
      { error: 'AI request failed' },
      { status: 500 }
    )
  }
}

// Increase timeout for streaming (Vercel)
export const maxDuration = 60 // 60 seconds
```

---

## Step 7: Update Chat Component

Update `/lifecoach-ai/src/components/chat/Chat.tsx`:

```typescript
// src/components/chat/Chat.tsx

'use client'

import { useState, useRef } from 'react'
import { ChatLayout } from './ChatLayout'
import { ConversationSidebar } from './ConversationSidebar'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'

interface Message {
  id: string
  content: string
  sender: 'user' | 'ai'
  timestamp: Date
  intent?: string
  model?: string
}

export function Chat() {
  const [selectedConversationId, setSelectedConversationId] = useState<string>('1')
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! I\'m your AI life coach. How can I help you today?',
      sender: 'ai',
      timestamp: new Date(Date.now() - 1000 * 60 * 5)
    }
  ])
  const [isLoading, setIsLoading] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  const handleSendMessage = async (content: string) => {
    // Add user message
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date()
    }
    setMessages(prev => [...prev, newMessage])
    setIsLoading(true)

    // Create AI message placeholder
    const aiMessageId = (Date.now() + 1).toString()
    const aiMessage: Message = {
      id: aiMessageId,
      content: '',
      sender: 'ai',
      timestamp: new Date()
    }
    setMessages(prev => [...prev, aiMessage])

    try {
      // Create abort controller for this request
      abortControllerRef.current = new AbortController()

      // Call chat API with full conversation history
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            ...messages.map(m => ({
              role: m.sender === 'user' ? 'user' : 'assistant',
              content: m.content
            })),
            { role: 'user', content }
          ],
          userTier: 'pro' // TODO: Get from auth context
        }),
        signal: abortControllerRef.current.signal
      })

      if (!response.ok) {
        throw new Error('Failed to get AI response')
      }

      // Read streaming response
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let accumulatedContent = ''

      if (!reader) {
        throw new Error('No response body')
      }

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.done) {
                // Streaming complete
                setMessages(prev =>
                  prev.map(m =>
                    m.id === aiMessageId
                      ? {
                          ...m,
                          intent: data.intent,
                          model: data.model
                        }
                      : m
                  )
                )
              } else if (data.content) {
                // Append content
                accumulatedContent += data.content
                setMessages(prev =>
                  prev.map(m =>
                    m.id === aiMessageId
                      ? { ...m, content: accumulatedContent }
                      : m
                  )
                )
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e)
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request aborted')
      } else {
        console.error('Failed to get AI response:', error)
        // Show error message
        setMessages(prev =>
          prev.map(m =>
            m.id === aiMessageId
              ? {
                  ...m,
                  content:
                    'I apologize, but I encountered an error. Please try again.'
                }
              : m
          )
        )
      }
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  const handleSelectConversation = (id: string) => {
    setSelectedConversationId(id)
    // In real app, load messages for this conversation
  }

  return (
    <ChatLayout
      sidebar={
        <ConversationSidebar
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
        />
      }
      main={
        <div className="flex flex-col h-full">
          <MessageList messages={messages} />
          <MessageInput
            onSendMessage={handleSendMessage}
            disabled={isLoading}
          />
        </div>
      }
    />
  )
}
```

---

## Step 8: Environment Variables

Ensure your `.env.local` has:

```bash
OPENAI_API_KEY=sk-your-actual-key-here
```

---

## Step 9: Testing Script

Create a test file to verify everything works:

```typescript
// test-ai.ts (run with ts-node or in Node.js)

import { classifyIntent, selectModel } from './src/lib/ai-router'
import { UserTier } from './src/types/ai'

async function test() {
  // Test 1: Emotional classification
  const test1 = await classifyIntent(
    "My girlfriend just broke up with me and I don't know how to move forward"
  )
  console.log('Test 1 - Emotional:', test1)

  // Test 2: Career classification
  const test2 = await classifyIntent(
    "I want to negotiate a raise but I'm not sure how to approach my boss"
  )
  console.log('Test 2 - Career:', test2)

  // Test 3: Model selection
  const model = selectModel({
    intent: test1.intent,
    complexity: test1.complexity,
    userTier: 'pro' as UserTier,
    messageLength: 100,
    emotionalIntensity: test1.emotionalIntensity
  })
  console.log('Selected model:', model)
}

test()
```

---

## Cost Estimation

### Per Conversation Breakdown

| Component | Model | Tokens | Cost |
|-----------|-------|--------|------|
| Classification | GPT-4o-mini | ~150 | $0.00001 |
| Simple response | GPT-4o-mini | ~500 | $0.00030 |
| Complex response | GPT-4o | ~1500 | $0.02250 |

### Monthly Cost Examples

**100 users, 10 conversations/day:**
- 90% simple (GPT-4o-mini): 900 * $0.0003 = $0.27/day
- 10% complex (GPT-4o): 100 * $0.0225 = $2.25/day
- **Total: ~$76/month**

**1000 users, 10 conversations/day:**
- **Total: ~$760/month**

With Pro tier at $10/mo, break-even at ~80 paying users or 10% conversion of 800 users.

---

## Quality Checklist

Before launching, verify:

- [ ] Classification works for all intents
- [ ] System prompts are comprehensive
- [ ] Streaming works smoothly (no stuttering)
- [ ] Error handling gracefully falls back
- [ ] Crisis keywords trigger appropriate resources
- [ ] Responses match expected depth (800-1500 words for complex)
- [ ] Formatting renders correctly (markdown)
- [ ] Cost per conversation is within budget
- [ ] Response times are acceptable (< 5s total)
- [ ] Model selection logic is sound

---

## Troubleshooting

### Issue: Streaming not working
**Solution:** Check that your API route returns proper SSE headers and Next.js version supports streaming.

### Issue: Responses too short
**Solution:** Increase `max_tokens` in generateAIResponse or add few-shot examples to prompts.

### Issue: Wrong intent classification
**Solution:** Add more specific keywords to CLASSIFIER_PROMPT or use few-shot examples.

### Issue: High costs
**Solution:** 
- Reduce max_tokens
- Use more aggressive routing to GPT-4o-mini
- Implement caching for common responses
- Add rate limiting

---

## Next Steps After Implementation

1. **A/B Testing:** Test response quality with real users
2. **Feedback Loop:** Add thumbs up/down for response quality
3. **Analytics:** Track which intents are most common
4. **Optimization:** Adjust system prompts based on feedback
5. **Memory System:** Add user memory for personalization
6. **Voice Mode:** Consider adding voice-to-text input
7. **Mobile App:** React Native implementation

---

This implementation guide provides everything needed to create a premium AI life coach with intelligent routing and specialized responses that justify a paid subscription.
