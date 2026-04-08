'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Mail, Sparkles, Shield, Zap } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkConnection()
  }, [])

  async function checkConnection() {
    try {
      const response = await fetch('/api/gmail/account')
      const data = await response.json()
      
      if (data.connected) {
        router.push('/dashboard')
      } else {
        setLoading(false)
      }
    } catch (error) {
      console.error('Failed to check connection:', error)
      setLoading(false)
    }
  }

  function handleConnect() {
    window.location.href = '/api/auth/google/start'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Smart Inbox Cleaner
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            AI-powered email assistant that summarizes, classifies, and helps you stay on top of your inbox.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <Sparkles className="w-10 h-10 text-purple-600 mb-4" />
              <CardTitle>AI Summaries</CardTitle>
              <CardDescription>
                Get instant summaries and classifications for every email
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Zap className="w-10 h-10 text-yellow-600 mb-4" />
              <CardTitle>Action Detection</CardTitle>
              <CardDescription>
                Automatically identifies emails that need your attention
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="w-10 h-10 text-green-600 mb-4" />
              <CardTitle>Privacy First</CardTitle>
              <CardDescription>
                Your data stays yours. Secure token encryption and local storage
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="text-center">
          <Button size="lg" onClick={handleConnect}>
            <Mail className="w-5 h-5 mr-2" />
            Connect Gmail Account
          </Button>
        </div>
      </div>
    </div>
  )
}
