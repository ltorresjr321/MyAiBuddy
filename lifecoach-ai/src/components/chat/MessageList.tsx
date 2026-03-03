'use client'

import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'

interface Message {
  id: string
  content: string
  sender: 'user' | 'ai'
  timestamp: Date
}

const mockMessages: Message[] = [
  {
    id: '1',
    content: 'Hello! I\'m your AI life coach. How can I help you today?',
    sender: 'ai',
    timestamp: new Date(Date.now() - 1000 * 60 * 5) // 5 minutes ago
  },
  {
    id: '2',
    content: 'I\'ve been feeling stressed lately and need some advice on managing it.',
    sender: 'user',
    timestamp: new Date(Date.now() - 1000 * 60 * 4) // 4 minutes ago
  },
  {
    id: '3',
    content: 'I understand that stress can be challenging. Let me share some effective techniques with you.\n\n1. First, try deep breathing exercises - inhale for 4 counts, hold for 4, exhale for 4. This activates your parasympathetic nervous system.\n\n2. Consider mindfulness meditation, even for just 5 minutes a day.\n\n3. Regular physical activity, even a short walk, can significantly reduce stress levels.',
    sender: 'ai',
    timestamp: new Date(Date.now() - 1000 * 60 * 3) // 3 minutes ago
  },
  {
    id: '4',
    content: 'That sounds helpful. What else can I do?',
    sender: 'user',
    timestamp: new Date(Date.now() - 1000 * 60 * 2) // 2 minutes ago
  },
  {
    id: '5',
    content: '## Additional Strategies\n\nHere are some more techniques you can try:\n\n### Physical Approaches\n- **Progressive Muscle Relaxation**: Tense and then relax each muscle group\n- **Regular Exercise**: Even 15 minutes of walking can help\n\n### Mental Approaches\n- **Cognitive Restructuring**: Challenge negative thought patterns\n- **Journaling**: Write down your thoughts and feelings\n\n> Remember: Small changes can lead to big improvements over time.',
    sender: 'ai',
    timestamp: new Date(Date.now() - 1000 * 60 * 1) // 1 minute ago
  }
]

interface MessageListProps {
  messages?: Message[]
}

export function MessageList({ messages = mockMessages }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex animate-fade-in ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl px-4 py-3 rounded-lg ${
              message.sender === 'user'
                ? 'bg-blue-500 text-white'
                : 'bg-white border border-gray-200 text-gray-900'
            }`}
          >
            <div className={`markdown-content ${message.sender === 'user' ? 'text-white' : 'text-gray-900'}`}>
              <ReactMarkdown
                components={{
                  p: ({children}) => <p className="text-base leading-relaxed mb-3 last:mb-0">{children}</p>,
                  ul: ({children}) => <ul className="list-disc pl-6 mb-3 space-y-1.5">{children}</ul>,
                  ol: ({children}) => <ol className="list-decimal pl-6 mb-3 space-y-1.5">{children}</ol>,
                  li: ({children}) => <li className="text-base leading-relaxed">{children}</li>,
                  h1: ({children}) => <h1 className="text-xl font-bold mb-4 mt-6 first:mt-0">{children}</h1>,
                  h2: ({children}) => <h2 className="text-lg font-semibold mb-3 mt-5 first:mt-0">{children}</h2>,
                  h3: ({children}) => <h3 className="text-base font-semibold mb-2 mt-4 first:mt-0">{children}</h3>,
                  blockquote: ({children}) => (
                    <blockquote className="border-l-4 border-blue-300 bg-blue-50 pl-4 py-2 italic my-4 rounded-r-md">
                      {children}
                    </blockquote>
                  ),
                  hr: () => <hr className="border-t border-gray-200 my-6" />,
                  strong: ({children}) => <strong className="font-semibold text-gray-900">{children}</strong>,
                  em: ({children}) => <em className="italic text-gray-800">{children}</em>,
                  code: ({children}) => (
                    <code className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">
                      {children}
                    </code>
                  ),
                  pre: ({children}) => (
                    <pre className="bg-gray-900 text-gray-100 p-3 rounded-md overflow-x-auto my-3 text-sm">
                      {children}
                    </pre>
                  ),
                  a: ({children, href}) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline hover:text-blue-800 transition-colors"
                    >
                      {children}
                    </a>
                  ),
                  table: ({children}) => (
                    <div className="overflow-x-auto my-4">
                      <table className="min-w-full border border-gray-200 rounded-md">{children}</table>
                    </div>
                  ),
                  thead: ({children}) => <thead className="bg-gray-50">{children}</thead>,
                  tbody: ({children}) => <tbody className="divide-y divide-gray-200">{children}</tbody>,
                  tr: ({children}) => <tr className="hover:bg-gray-50">{children}</tr>,
                  th: ({children}) => <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{children}</th>,
                  td: ({children}) => <td className="px-4 py-2 text-sm text-gray-900">{children}</td>,
                }}
              >
                {message.content}
              </ReactMarkdown>
              <p className={`text-xs mt-2 ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  )
}