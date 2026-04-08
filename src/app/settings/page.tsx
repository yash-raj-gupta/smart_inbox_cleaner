'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Loader2, Mail, RefreshCw, Settings as SettingsIcon } from 'lucide-react'

interface AccountInfo {
  connected: boolean
  email: string | null
  lastSyncedAt: string | null
}

export default function SettingsPage() {
  const [account, setAccount] = useState<AccountInfo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAccount()
  }, [])

  async function loadAccount() {
    try {
      const response = await fetch('/api/gmail/account')
      const data = await response.json()
      setAccount(data)
    } catch (error) {
      console.error('Failed to load account:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-semibold">Settings</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="space-y-6">
          {/* Connected Account */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Connected Gmail Account
              </CardTitle>
              <CardDescription>
                Manage your connected Gmail account
              </CardDescription>
            </CardHeader>
            <CardContent>
              {account?.connected ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{account.email}</p>
                      {account.lastSyncedAt && (
                        <p className="text-sm text-gray-500">
                          Last synced: {new Date(account.lastSyncedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="text-sm text-green-600">Connected</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => window.location.href = '/api/auth/google/start'}>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reconnect
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No Gmail account connected</p>
                  <Button onClick={() => window.location.href = '/api/auth/google/start'}>
                    Connect Gmail
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* About */}
          <Card>
            <CardHeader>
              <CardTitle>About Smart Inbox Cleaner</CardTitle>
              <CardDescription>
                Version 1.0 - Personal use Gmail assistant
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Smart Inbox Cleaner helps you manage your Gmail inbox with AI-powered summaries 
                and classifications. Your data is stored securely and never shared with third parties.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
