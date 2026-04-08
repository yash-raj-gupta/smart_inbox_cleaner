'use server'

import type { GmailMessage } from './gmail-message.service'

export function parseEmail(gmailMessage: GmailMessage) {
  const cleanedBodyText = gmailMessage.bodyText 
    ? cleanEmailBody(gmailMessage.bodyText) 
    : null

  const sanitizedHtml = gmailMessage.bodyHtml
    ? sanitizeHtml(gmailMessage.bodyHtml)
    : null

  return {
    gmailMessageId: gmailMessage.id,
    gmailThreadId: gmailMessage.threadId,
    internalDate: gmailMessage.internalDate,
    fromName: gmailMessage.fromName,
    fromEmail: gmailMessage.fromEmail,
    toEmails: gmailMessage.toEmails,
    ccEmails: gmailMessage.ccEmails,
    subject: gmailMessage.subject,
    snippet: gmailMessage.snippet,
    bodyText: cleanedBodyText,
    bodyHtmlSanitized: sanitizedHtml,
    labelIds: gmailMessage.labelIds,
    isUnread: gmailMessage.isUnread,
    isStarred: gmailMessage.isStarred,
  }
}

export function cleanEmailBody(body: string): string {
  let cleaned = body

  cleaned = cleaned.replace(/^\s*[>-]+\s*/gm, '')

  cleaned = cleaned.replace(/On .* wrote:/g, '')
  cleaned = cleaned.replace(/From:.*$/gm, '')
  cleaned = cleaned.replace(/Sent:.*$/gm, '')
  cleaned = cleaned.replace(/To:.*$/gm, '')
  cleaned = cleaned.replace(/Cc:.*$/gm, '')
  cleaned = cleaned.replace(/Subject:.*$/gm, '')

  const signaturePatterns = [
    /^\s*--\s*$/m,
    /^\s*Best,?$/m,
    /^\s*Regards,?$/m,
    /^\s*Thanks,?$/m,
  ]

  for (const pattern of signaturePatterns) {
    const match = cleaned.match(pattern)
    if (match && match.index) {
      cleaned = cleaned.substring(0, match.index).trim()
    }
  }

  cleaned = cleaned.replace(/\n{3,}/g, '\n\n')
  cleaned = cleaned.trim()

  return cleaned
}

export function sanitizeHtml(html: string): string {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/javascript:/gi, '')
}

export function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
