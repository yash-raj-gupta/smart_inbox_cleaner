'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, ExternalLink, Loader2, Mail } from 'lucide-react'

interface EmailDetail {
  id: string
  gmailMessageId: string
  fromName: string | null
  fromEmail: string | null
  toEmails: string[]
  ccEmails: string[]
  subject: string | null
  snippet: string | null
  bodyText: string | null
  labelIds: string[]
  isUnread: boolean
  isStarred: boolean
  category: string | null
  aiSummary: string | null
  aiPriority: string | null
  aiRequiresAction: boolean
  aiActionItems: string[]
  aiConfidence: number | null
  internalDate: string
  processingStatus: string
  gmailUrl: string
}

export default function EmailDetailPage() {
  const params = useParams()
  const [email, setEmail] = useState<EmailDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEmail()
  }, [params.id])

  async function loadEmail() {
    try {
      const response = await fetch(`/api/emails/${params.id}`)
      const data = await response.json()
      
      if (data.email) {
        setEmail(data.email)
      }
    } catch (error) {
      console.error('Failed to load email:', error)
    } finally {
      setLoading(false)
    }
  }

  function getCategoryColor(category: string | null): string {
    const colors: Record<string, string> = {
      important_work: 'bg-red-100 text-red-800',
      finance: 'bg-green-100 text-green-800',
      receipt: 'bg-blue-100 text-blue-800',
      newsletter: 'bg-purple-100 text-purple-800',
      promotion: 'bg-yellow-100 text-yellow-800',
      personal: 'bg-pink-100 text-pink-800',
      social: 'bg-indigo-100 text-indigo-800',
      informational: 'bg-gray-100 text-gray-800',
    }
    return colors[category || ''] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Email not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/emails">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-semibold">Email Details</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          {/* AI Summary Card */}
          {email.aiSummary && (
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader>
                <CardTitle className="text-lg">AI Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{email.aiSummary}</p>
                <div className="flex gap-2 mt-4">
                  {email.category && (
                    <Badge className={getCategoryColor(email.category)}>
                      {email.category.replace('_', ' ')}
                    </Badge>
                  )}
                  {email.aiPriority && (
                    <Badge variant={email.aiPriority === 'high' ? 'destructive' : email.aiPriority === 'medium' ? 'default' : 'secondary'}>
                      {email.aiPriority} priority
                    </Badge>
                  )}
                  {email.aiRequiresAction && (
                    <Badge variant="destructive">Action Required</Badge>
                  )}
                </div>
                {email.aiActionItems && email.aiActionItems.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-semibold mb-2">Action Items:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {email.aiActionItems.map((item, i) => (
                        <li key={i} className="text-sm text-gray-600">{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {email.aiConfidence && (
                  <p className="text-xs text-gray-400 mt-4">
                    Confidence: {(email.aiConfidence * 100).toFixed(0)}%
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Email Content Card */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl mb-2">{email.subject || '(No subject)'}</CardTitle>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>From:</strong> {email.fromName || ''} &lt;{email.fromEmail}&gt;</p>
                    <p><strong>To:</strong> {email.toEmails?.join(', ') || '-'}</p>
                    {email.ccEmails?.length > 0 && (
                      <p><strong>Cc:</strong> {email.ccEmails.join(', ')}</p>
                    )}
                    <p><strong>Date:</strong> {email.internalDate ? new Date(email.internalDate).toLocaleString() : '-'}</p>
                  </div>
                </div>
                <a href={email.gmailUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open in Gmail
                  </Button>
                </a>
              </div>
            </CardHeader>
            <CardContent>
              {email.bodyText ? (
                <pre className="whitespace-pre-wrap font-sans text-gray-800">
                  {email.bodyText}
                </pre>
              ) : (
                <p className="text-gray-500 italic">No body content available</p>
              )}
            </CardContent>
          </Card>

          {/* Labels Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Gmail Labels</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {email.labelIds?.map((label) => (
                  <Badge key={label} variant="outline">
                    {label}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
