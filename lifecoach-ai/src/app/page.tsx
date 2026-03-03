'use client'

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import { Chat } from "@/components/chat/Chat"

export default function Home() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (user) {
    return <Chat />
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <h1 className="text-4xl font-bold mb-4">LifeCoach AI</h1>
      <p className="text-lg mb-8 text-center max-w-md">
        Your personal AI life coach for productivity, emotional support, and goal achievement.
      </p>
      <div className="space-x-4">
        <Link href="/auth/signup">
          <Button>Sign Up</Button>
        </Link>
        <Link href="/auth/login">
          <Button variant="outline">Log In</Button>
        </Link>
      </div>
    </div>
  )
}
