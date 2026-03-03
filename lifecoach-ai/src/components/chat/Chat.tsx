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
}

interface Conversation {
  id: string
  title: string
  lastMessage: string
  timestamp: string
}

export function Chat() {
  const [selectedConversationId, setSelectedConversationId] = useState<string>('1')
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: '1',
      title: 'Goal Setting Discussion',
      lastMessage: 'Let\'s set some achievable goals...',
      timestamp: '2 hours ago'
    },
    {
      id: '2',
      title: 'Stress Management',
      lastMessage: 'Here are some techniques...',
      timestamp: '1 day ago'
    },
    {
      id: '3',
      title: 'Productivity Tips',
      lastMessage: 'Try the Pomodoro technique...',
      timestamp: '3 days ago'
    }
  ])
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! I\'m your AI life coach. How can I help you today?',
      sender: 'ai',
      timestamp: new Date()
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
          ]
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
              
              if (data.content) {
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
    // In a real app, you'd load messages for this conversation
  }

  const handleCreateNewConversation = () => {
    const newId = (Date.now()).toString()
    const newConversation: Conversation = {
      id: newId,
      title: 'New Conversation',
      lastMessage: 'Start a new conversation...',
      timestamp: 'Just now'
    }
    setConversations(prev => [newConversation, ...prev])
    setSelectedConversationId(newId)
    // Clear messages for new conversation
    setMessages([
      {
        id: '1',
        content: 'Hello! I\'m your AI life coach. How can I help you today?',
        sender: 'ai',
        timestamp: new Date()
      }
    ])
  }

  return (
    <ChatLayout
      sidebar={
        <ConversationSidebar
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
          onCreateNewConversation={handleCreateNewConversation}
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