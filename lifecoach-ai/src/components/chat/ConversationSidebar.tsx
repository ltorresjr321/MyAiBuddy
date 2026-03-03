'use client'

import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

interface Conversation {
  id: string
  title: string
  lastMessage: string
  timestamp: string
}

interface ConversationSidebarProps {
  conversations: Conversation[]
  selectedConversationId?: string
  onSelectConversation: (id: string) => void
  onCreateNewConversation: () => void
}

export function ConversationSidebar({
  conversations,
  selectedConversationId,
  onSelectConversation,
  onCreateNewConversation
}: ConversationSidebarProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Conversations</h2>
          <Button
            size="sm"
            variant="outline"
            onClick={onCreateNewConversation}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
              selectedConversationId === conversation.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
            }`}
            onClick={() => onSelectConversation(conversation.id)}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 truncate">
                  {conversation.title}
                </h3>
                <p className="text-sm text-gray-500 truncate mt-1">
                  {conversation.lastMessage}
                </p>
              </div>
              <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                {conversation.timestamp}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}