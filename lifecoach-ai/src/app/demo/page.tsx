'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function DemoPage() {
  const [response, setResponse] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedExample, setSelectedExample] = useState<number | null>(null)

  const examples = [
    {
      title: "Breakup - Complex Emotional Issue",
      message: "My girlfriend just broke up with me after 3 years. I still care about her and don't know if I should try to be friends or give her space. I'm feeling lost and don't know how to move forward.",
      userName: "Leo"
    },
    {
      title: "Stress & Anxiety",
      message: "I've been feeling overwhelmed with work stress lately. I can't sleep well, I'm constantly anxious, and I feel like I'm barely keeping it together. I don't know where to start.",
      userName: "Sarah"
    },
    {
      title: "Self-Doubt",
      message: "I keep doubting myself and my decisions. Every time something goes wrong, I feel like it's my fault. I'm tired of feeling this way but don't know how to change my mindset.",
      userName: "Chris"
    }
  ]

  const handleTest = async (exampleIndex: number) => {
    const example = examples[exampleIndex]
    setSelectedExample(exampleIndex)
    setResponse('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: example.message,
          userName: example.userName
        })
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.details || 'Request failed')
      }

      // Read streaming response
      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let accumulatedContent = ''

      if (!reader) throw new Error('No response body')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.content) {
                accumulatedContent += data.content
                setResponse(accumulatedContent)
              }
              if (data.done) {
                console.log(`✅ Complete! Model: ${data.model}, Tokens: ~${data.tokenCount}`)
              }
            } catch (e) {
              console.error('Parse error:', e)
            }
          }
        }
      }
    } catch (error) {
      console.error('Test failed:', error)
      setResponse(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">AI Emotional Support Demo</h1>
          <p className="text-gray-600">
            Testing premium emotional support responses with GPT-4o
          </p>
        </div>

        <Card className="p-6 space-y-4">
          <h2 className="text-2xl font-semibold">Test Examples</h2>
          <p className="text-sm text-gray-600">
            Click a scenario to see how the AI responds with depth, structure, and empathy
          </p>
          
          <div className="grid gap-4 md:grid-cols-3">
            {examples.map((example, index) => (
              <Card 
                key={index}
                className={`p-4 cursor-pointer hover:shadow-lg transition-shadow ${
                  selectedExample === index ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => !isLoading && handleTest(index)}
              >
                <h3 className="font-semibold mb-2">{example.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-3">{example.message}</p>
                <p className="text-xs text-gray-500 mt-2">User: {example.userName}</p>
              </Card>
            ))}
          </div>

          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-gray-600">Generating response...</span>
            </div>
          )}
        </Card>

        {response && (
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">AI Response</h2>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>Model: GPT-4o</span>
                <span>Words: ~{response.split(' ').length}</span>
              </div>
            </div>
            
            <div className="prose prose-blue max-w-none whitespace-pre-wrap">
              {response}
            </div>
          </Card>
        )}

        <Card className="p-6 space-y-4 bg-blue-50">
          <h2 className="text-xl font-semibold">What Makes This "Premium"?</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-blue-900">✅ Depth</h3>
              <p className="text-sm text-gray-700">800-1500 words for complex issues, multiple layers of insight</p>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900">✅ Structure</h3>
              <p className="text-sm text-gray-700">Headers, lists, blockquotes make it easy to digest</p>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900">✅ Empathy</h3>
              <p className="text-sm text-gray-700">Validates emotions before offering solutions</p>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900">✅ Actionability</h3>
              <p className="text-sm text-gray-700">Specific steps, checklists, and concrete guidance</p>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900">✅ Expertise</h3>
              <p className="text-sm text-gray-700">References psychological concepts naturally</p>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900">✅ Polish</h3>
              <p className="text-sm text-gray-700">Professional formatting and writing quality</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-2">
          <h3 className="font-semibold">Cost Analysis</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• GPT-4o: ~$0.02 per response (1500 tokens)</li>
            <li>• 10 conversations/day = $0.20/day per user</li>
            <li>• At $10/mo subscription = break-even at 50 conversations</li>
            <li>• With smart routing (80% GPT-4o-mini): ~$0.005/response average</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
