'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft, Loader2, Mail } from 'lucide-react'

interface Email {
  id: string
  gmailMessageId: string
  fromName: string | null
  fromEmail: string | null
  subject: string | null
  snippet: string | null
  category: string | null
  aiPriority: string | null
  aiRequiresAction: boolean
  internalDate: string
  processingStatus: string
}

type EmailCategory = 'important_work' | 'finance' | 'receipt' | 'newsletter' | 'promotion' | 'personal' | 'social' | 'informational' | 'unknown'
type EmailPriority = 'high' | 'medium' | 'low'

export default function EmailsPage() {
  const [emails, setEmails] = useState<Email[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState<EmailCategory | ''>('')
  const [priorityFilter, setPriorityFilter] = useState<EmailPriority | ''>('')
  const [actionFilter, setActionFilter] = useState<boolean | ''>('')

  useEffect(() => {
    loadEmails()
  }, [categoryFilter, priorityFilter, actionFilter])

  async function loadEmails() {
    try {
      const params = new URLSearchParams()
      if (categoryFilter) params.append('category', categoryFilter)
      if (priorityFilter) params.append('priority', priorityFilter)
      if (actionFilter !== '') params.append('requiresAction', String(actionFilter))

      const response = await fetch(`/api/emails?${params}`)
      const data = await response.json()
      
      if (data.emails) {
        setEmails(data.emails)
      }
    } catch (error) {
      console.error('Failed to load emails:', error)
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

  function getPriorityColor(priority: string | null): string {
    const colors: Record<string, string> = {
      high: 'destructive',
      medium: 'default',
      low: 'secondary',
    }
    return colors[priority || ''] || 'secondary'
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
            <Mail className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-semibold">Today's Emails</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-wrap gap-4">
              <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as EmailCategory | '')}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  <SelectItem value="important_work">Important Work</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="receipt">Receipt</SelectItem>
                  <SelectItem value="newsletter">Newsletter</SelectItem>
                  <SelectItem value="promotion">Promotion</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                  <SelectItem value="informational">Informational</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as EmailPriority | '')}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Priorities</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={actionFilter === '' ? '' : String(actionFilter)} onValueChange={(v) => setActionFilter(v === '' ? '' : v === 'true')}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Action Required" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Emails</SelectItem>
                  <SelectItem value="true">Action Required</SelectItem>
                  <SelectItem value="false">No Action</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {emails.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    No emails found for today
                  </TableCell>
                </TableRow>
              ) : (
                emails.map((email) => (
                  <TableRow key={email.id} className="cursor-pointer hover:bg-gray-50">
                    <TableCell>
                      <Link href={`/emails/${email.id}`} className="block">
                        <div className="font-medium">{email.fromName || email.fromEmail}</div>
                        <div className="text-sm text-gray-500">{email.fromEmail}</div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/emails/${email.id}`} className="block">
                        <div className="font-medium truncate max-w-md">{email.subject || '(No subject)'}</div>
                        <div className="text-sm text-gray-500 truncate max-w-md">{email.snippet}</div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      {email.category && (
                        <Badge className={getCategoryColor(email.category)}>
                          {email.category.replace('_', ' ')}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {email.aiPriority && (
                        <Badge variant={getPriorityColor(email.aiPriority) as any}>
                          {email.aiPriority}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {email.aiRequiresAction && (
                        <Badge variant="destructive">Yes</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {email.internalDate ? new Date(email.internalDate).toLocaleTimeString() : '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </main>
    </div>
  )
}
