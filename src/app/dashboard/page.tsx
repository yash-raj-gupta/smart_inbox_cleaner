'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Mail, 
  AlertCircle, 
  Newspaper, 
  RefreshCw, 
  Settings,
  FileText,
  Loader2
} from 'lucide-react'

interface DashboardStats {
  totalEmails: number
  actionRequired: number
  newsletters: number
  lastSyncedAt: string | null
  connected: boolean
  email: string | null
}

interface DailySummary {
  summaryText: string
  importantCount: number
  actionRequiredCount: number
  newsletterCount: number
  actions: { title: string; source: string; priority: string }[]
}

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [summary, setSummary] = useState<DailySummary | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      const [accountRes, summaryRes] = await Promise.all([
        fetch('/api/gmail/account'),
        fetch('/api/digest/today')
      ])
      
      const accountData = await accountRes.json()
      
      if (!accountData.connected) {
        router.push('/')
        return
      }

      setStats({
        totalEmails: 0,
        actionRequired: 0,
        newsletters: 0,
        lastSyncedAt: accountData.lastSyncedAt,
        connected: true,
        email: accountData.email,
      })

      const summaryData = await summaryRes.json()
      if (summaryData.summary) {
        setSummary(summaryData.summary)
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSync() {
    setSyncing(true)
    try {
      const response = await fetch('/api/gmail/sync', { method: 'POST' })
      const data = await response.json()
      
      if (data.success) {
        alert(`Synced ${data.new} new emails`)
        loadDashboard()
      }
    } catch (error) {
      console.error('Sync failed:', error)
      alert('Sync failed')
    } finally {
      setSyncing(false)
    }
  }

  async function handleGenerateSummary() {
    setGenerating(true)
    try {
      const response = await fetch('/api/digest/generate', { method: 'POST' })
      const data = await response.json()
      
      if (data.success) {
        setSummary(data.summary)
      }
    } catch (error) {
      console.error('Generate summary failed:', error)
      alert('Failed to generate summary')
    } finally {
      setGenerating(false)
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
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-semibold">Smart Inbox Cleaner</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/emails">
              <Button variant="ghost">Emails</Button>
            </Link>
            <Link href="/daily-summary">
              <Button variant="ghost">Daily Summary</Button>
            </Link>
            <Link href="/settings">
              <Settings className="w-5 h-5 text-gray-600" />
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
          <p className="text-gray-600">Connected as {stats?.email}</p>
          {stats?.lastSyncedAt && (
            <p className="text-sm text-gray-500 mt-1">
              Last synced: {new Date(stats.lastSyncedAt).toLocaleString()}
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-3xl">{stats?.totalEmails || 0}</CardTitle>
              <CardDescription>Today's Emails</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-3xl text-orange-600">{stats?.actionRequired || 0}</CardTitle>
              <CardDescription>Need Action</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-3xl text-blue-600">{stats?.newsletters || 0}</CardTitle>
              <CardDescription>Newsletters</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="flex gap-4 mb-8">
          <Button onClick={handleSync} disabled={syncing}>
            {syncing && <RefreshCw className="w-4 h-4 mr-2 animate-spin" />}
            Sync Now
          </Button>
          <Button onClick={handleGenerateSummary} disabled={generating} variant="outline">
            {generating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Generate Summary
          </Button>
          <Link href="/emails">
            <Button variant="outline">View All Emails</Button>
          </Link>
        </div>

        {summary ? (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Today's Summary
                </CardTitle>
                <Badge variant="secondary">
                  {summary.importantCount} important
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">{summary.summaryText}</p>
              
              {summary.actions.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Actions Required:</h4>
                  <ul className="space-y-2">
                    {summary.actions.slice(0, 3).map((action, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <AlertCircle className="w-4 h-4 text-orange-500" />
                        <span>{action.title}</span>
                        <Badge 
                          variant={action.priority === 'high' ? 'destructive' : 'secondary'}
                          className="text-xs"
                        >
                          {action.priority}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-8 bg-gray-50 border-dashed">
            <CardContent className="py-12 text-center">
              <Newspaper className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No daily summary yet. Click Generate Summary to create one.</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
