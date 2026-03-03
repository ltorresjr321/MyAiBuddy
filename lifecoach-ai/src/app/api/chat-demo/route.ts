// Demo API route showing emotional support system prompt in action
// This is a simplified version to demonstrate the concept

import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

// Premium Emotional Support System Prompt
const EMOTIONAL_SUPPORT_PROMPT = `You are a deeply empathetic life coach specializing in emotional support and relationship guidance.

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
I'm really sorry, [Name if provided]. [Acknowledge their pain specifically].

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
- Show expertise naturally (reference psychological concepts)

## Crisis Protocol
If user mentions self-harm or suicide, immediately provide:
- Crisis hotlines (988 in US, Crisis Text Line: text HOME to 741741)
- Gentle reminder: "I care about you, but I'm not equipped for crisis situations. Please reach out to professionals who can help."

## Word Count
- Quick check-in: 150-300 words
- Emotional issue: 500-800 words
- Major life event (breakup, loss, trauma): 800-1500 words

Quality over brevity—if depth serves the user, use it.

Your job is to make them feel understood, validated, and empowered. Not fixed, but held.`

export async function POST(req: NextRequest) {
  try {
    const { message, userName } = await req.json()
    
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }
    
    // Prepare context message
    const userContext = userName ? `\n\nUser's name: ${userName}` : ''
    const systemPrompt = EMOTIONAL_SUPPORT_PROMPT + userContext
    
    console.log('🤖 Calling OpenAI with emotional support prompt...')
    console.log('📝 User message:', message.substring(0, 100) + '...')
    
    // Call OpenAI with streaming
    const stream = await openai.chat.completions.create({
      model: 'gpt-4o',  // Using GPT-4o for best emotional intelligence
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      temperature: 0.8, // Higher for more creative, empathetic responses
      max_tokens: 1500, // Allow for detailed responses
      stream: true,
    })
    
    // Create streaming response
    const encoder = new TextEncoder()
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          let tokenCount = 0
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || ''
            if (content) {
              tokenCount += content.length / 4 // Rough token estimation
              const data = JSON.stringify({
                content,
                done: false,
                model: 'gpt-4o',
                tokenCount
              })
              controller.enqueue(encoder.encode(`data: ${data}\n\n`))
            }
          }
          
          // Send completion message
          const finalData = JSON.stringify({
            content: '',
            done: true,
            model: 'gpt-4o',
            tokenCount
          })
          controller.enqueue(encoder.encode(`data: ${finalData}\n\n`))
          console.log('✅ Streaming complete. Approx tokens:', tokenCount)
          controller.close()
        } catch (error) {
          console.error('❌ Streaming error:', error)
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
    console.error('❌ Chat demo route error:', error)
    return NextResponse.json(
      { 
        error: 'AI request failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// Increase timeout for streaming
export const maxDuration = 60
