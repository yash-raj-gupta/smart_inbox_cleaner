'use server'

import { google, gmail_v1, Auth } from 'googleapis'
import type { EmailCategory, EmailPriority } from '@/types'

export interface GmailMessage {
  id: string
  threadId: string
  internalDate: Date
  fromName: string | null
  fromEmail: string | null
  toEmails: string[]
  ccEmails: string[]
  subject: string | null
  snippet: string | null
  bodyText: string | null
  bodyHtml: string | null
  labelIds: string[]
  isUnread: boolean
  isStarred: boolean
}

export async function listMessages(
  auth: Auth.OAuth2Client,
  query: string,
  maxResults: number = 100
): Promise<{ messages: { id: string; threadId: string }[]; nextPageToken?: string }> {
  const gmail = google.gmail({ version: 'v1', auth })
  
  const response = await gmail.users.messages.list({
    userId: 'me',
    q: query,
    maxResults,
  })

  return {
    messages: response.data.messages || [],
    nextPageToken: response.data.nextPageToken || undefined,
  }
}

export async function getMessage(
  auth: Auth.OAuth2Client,
  messageId: string
): Promise<GmailMessage> {
  const gmail = google.gmail({ version: 'v1', auth })
  
  const response = await gmail.users.messages.get({
    userId: 'me',
    id: messageId,
    format: 'full',
  })

  const payload = response.data.payload
  if (!payload) {
    throw new Error(`Message ${messageId} has no payload`)
  }

  const headers = parseHeaders(payload.headers || [])
  const bodyParts = extractBodyParts(payload)

  return {
    id: response.data.id!,
    threadId: response.data.threadId!,
    internalDate: new Date(parseInt(response.data.internalDate || '0')),
    fromName: headers.from?.name || null,
    fromEmail: headers.from?.email || null,
    toEmails: headers.to.map(a => a.email),
    ccEmails: headers.cc.map(a => a.email),
    subject: headers.subject,
    snippet: response.data.snippet || null,
    bodyText: bodyParts.text,
    bodyHtml: bodyParts.html,
    labelIds: response.data.labelIds || [],
    isUnread: response.data.labelIds?.includes('UNREAD') ?? false,
    isStarred: response.data.labelIds?.includes('STARRED') ?? false,
  }
}

export async function getUserProfile(auth: Auth.OAuth2Client) {
  const gmail = google.gmail({ version: 'v1', auth })
  
  const response = await gmail.users.getProfile({
    userId: 'me',
  })

  return {
    emailAddress: response.data.emailAddress,
    messagesTotal: response.data.messagesTotal,
    threadsTotal: response.data.threadsTotal,
    historyId: response.data.historyId,
  }
}

export async function listLabels(auth: Auth.OAuth2Client) {
  const gmail = google.gmail({ version: 'v1', auth })
  
  const response = await gmail.users.labels.list({
    userId: 'me',
  })

  return response.data.labels || []
}

interface ParsedHeaders {
  from: { name: string | null; email: string | null }
  to: { name: string | null; email: string }[]
  cc: { name: string | null; email: string }[]
  subject: string | null
}

function parseHeaders(headers: gmail_v1.Schema$MessagePartHeader[]): ParsedHeaders {
  const result: ParsedHeaders = {
    from: { name: null, email: null },
    to: [],
    cc: [],
    subject: null,
  }

  for (const header of headers) {
    const value = header.value || ''
    
    switch (header.name?.toLowerCase()) {
      case 'from':
        result.from = parseAddress(value)
        break
      case 'to':
        result.to = parseAddressList(value)
        break
      case 'cc':
        result.cc = parseAddressList(value)
        break
      case 'subject':
        result.subject = value || null
        break
    }
  }

  return result
}

function parseAddress(addressStr: string): { name: string | null; email: string | null } {
  const match = addressStr.match(/^(?:"?([^"]*)"?\s*)?<([^>]+)>$/)
  if (match) {
    return {
      name: match[1]?.trim() || null,
      email: match[2]?.trim() || null,
    }
  }
  
  if (addressStr.includes('@')) {
    return { name: null, email: addressStr.trim() }
  }
  
  return { name: addressStr.trim() || null, email: null }
}

function parseAddressList(addressStr: string): { name: string | null; email: string }[] {
  const addresses = addressStr.split(',').map(s => s.trim()).filter(Boolean)
  return addresses.map(addr => {
    const parsed = parseAddress(addr)
    return {
      name: parsed.name,
      email: parsed.email || addr,
    }
  }).filter(a => a.email)
}

interface BodyParts {
  text: string | null
  html: string | null
}

function extractBodyParts(payload: gmail_v1.Schema$MessagePart): BodyParts {
  const result: BodyParts = { text: null, html: null }

  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    result.text = decodeBase64(payload.body.data)
  } else if (payload.mimeType === 'text/html' && payload.body?.data) {
    result.html = decodeBase64(payload.body.data)
  } else if (payload.parts) {
    for (const part of payload.parts) {
      const nested = extractBodyParts(part)
      if (nested.text && !result.text) result.text = nested.text
      if (nested.html && !result.html) result.html = nested.html
    }
  }

  return result
}

function decodeBase64(encoded: string): string {
  return Buffer.from(encoded, 'base64').toString('utf-8')
}
