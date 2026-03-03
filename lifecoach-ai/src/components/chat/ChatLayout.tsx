'use client'

import { ReactNode } from 'react'

interface ChatLayoutProps {
  sidebar: ReactNode
  main: ReactNode
}

export function ChatLayout({ sidebar, main }: ChatLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {sidebar}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {main}
      </div>
    </div>
  )
}