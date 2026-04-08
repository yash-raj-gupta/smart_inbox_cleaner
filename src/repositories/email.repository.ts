'use server'

import { supabase } from '@/lib/db/client'
import type { Email, EmailCategory, EmailPriority, ProcessingStatus } from '@/types'
import { startOfDay, endOfDay, formatISO } from 'date-fns'

interface EmailFilter {
  category?: EmailCategory
  priority?: EmailPriority
  requiresAction?: boolean
}

export async function createEmail(
  data: Omit<Email, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Email> {
  const { data: email, error } = await supabase
    .from('emails')
    .insert({
      gmail_account_id: data.gmailAccountId,
      gmail_message_id: data.gmailMessageId,
      gmail_thread_id: data.gmailThreadId,
      internal_date: data.internalDate,
      from_name: data.fromName,
      from_email: data.fromEmail,
      to_emails: data.toEmails,
      cc_emails: data.ccEmails,
      subject: data.subject,
      snippet: data.snippet,
      body_text: data.bodyText,
      body_html_sanitized: data.bodyHtmlSanitized,
      label_ids: data.labelIds,
      is_unread: data.isUnread,
      is_starred: data.isStarred,
      category: data.category,
      ai_summary: data.aiSummary,
      ai_priority: data.aiPriority,
      ai_requires_action: data.aiRequiresAction,
      ai_action_items: data.aiActionItems,
      ai_confidence: data.aiConfidence,
      processing_status: data.processingStatus,
      processed_at: data.processedAt,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create email: ${error.message}`)
  }

  return mapEmail(email)
}

export async function upsertEmail(
  data: Omit<Email, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Email> {
  const { data: email, error } = await supabase
    .from('emails')
    .upsert(
      {
        gmail_account_id: data.gmailAccountId,
        gmail_message_id: data.gmailMessageId,
        gmail_thread_id: data.gmailThreadId,
        internal_date: data.internalDate,
        from_name: data.fromName,
        from_email: data.fromEmail,
        to_emails: data.toEmails,
        cc_emails: data.ccEmails,
        subject: data.subject,
        snippet: data.snippet,
        body_text: data.bodyText,
        body_html_sanitized: data.bodyHtmlSanitized,
        label_ids: data.labelIds,
        is_unread: data.isUnread,
        is_starred: data.isStarred,
        category: data.category,
        ai_summary: data.aiSummary,
        ai_priority: data.aiPriority,
        ai_requires_action: data.aiRequiresAction,
        ai_action_items: data.aiActionItems,
        ai_confidence: data.aiConfidence,
        processing_status: data.processingStatus,
        processed_at: data.processedAt,
      },
      { onConflict: 'gmail_account_id,gmail_message_id' }
    )
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to upsert email: ${error.message}`)
  }

  return mapEmail(email)
}

export async function getEmailById(id: string): Promise<Email | null> {
  const { data: email, error } = await supabase
    .from('emails')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !email) {
    return null
  }

  return mapEmail(email)
}

export async function getEmailByGmailId(
  gmailAccountId: string,
  gmailMessageId: string
): Promise<Email | null> {
  const { data: email, error } = await supabase
    .from('emails')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .eq('gmail_message_id', gmailMessageId)
    .single()

  if (error || !email) {
    return null
  }

  return mapEmail(email)
}

export async function getEmailsByGmailAccountId(
  gmailAccountId: string,
  date?: Date,
  filter?: EmailFilter
): Promise<Email[]> {
  let query = supabase
    .from('emails')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .order('internal_date', { ascending: false })

  if (date) {
    const start = startOfDay(date)
    const end = endOfDay(date)
    query = query
      .gte('internal_date', formatISO(start))
      .lte('internal_date', formatISO(end))
  }

  if (filter?.category) {
    query = query.eq('category', filter.category)
  }

  if (filter?.priority) {
    query = query.eq('ai_priority', filter.priority)
  }

  if (filter?.requiresAction !== undefined) {
    query = query.eq('ai_requires_action', filter.requiresAction)
  }

  const { data: emails, error } = await query

  if (error) {
    throw new Error(`Failed to get emails: ${error.message}`)
  }

  return (emails || []).map(mapEmail)
}

export async function getPendingEmails(gmailAccountId: string): Promise<Email[]> {
  const { data: emails, error } = await supabase
    .from('emails')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .eq('processing_status', 'pending')
    .order('internal_date', { ascending: false })

  if (error) {
    throw new Error(`Failed to get pending emails: ${error.message}`)
  }

  return (emails || []).map(mapEmail)
}

export async function updateEmail(
  id: string,
  updates: Partial<Email>
): Promise<Email> {
  const updateData: Record<string, any> = {}
  
  if (updates.fromName !== undefined) updateData.from_name = updates.fromName
  if (updates.fromEmail !== undefined) updateData.from_email = updates.fromEmail
  if (updates.toEmails !== undefined) updateData.to_emails = updates.toEmails
  if (updates.ccEmails !== undefined) updateData.cc_emails = updates.ccEmails
  if (updates.subject !== undefined) updateData.subject = updates.subject
  if (updates.snippet !== undefined) updateData.snippet = updates.snippet
  if (updates.bodyText !== undefined) updateData.body_text = updates.bodyText
  if (updates.bodyHtmlSanitized !== undefined) updateData.body_html_sanitized = updates.bodyHtmlSanitized
  if (updates.labelIds !== undefined) updateData.label_ids = updates.labelIds
  if (updates.isUnread !== undefined) updateData.is_unread = updates.isUnread
  if (updates.isStarred !== undefined) updateData.is_starred = updates.isStarred
  if (updates.category !== undefined) updateData.category = updates.category
  if (updates.aiSummary !== undefined) updateData.ai_summary = updates.aiSummary
  if (updates.aiPriority !== undefined) updateData.ai_priority = updates.aiPriority
  if (updates.aiRequiresAction !== undefined) updateData.ai_requires_action = updates.aiRequiresAction
  if (updates.aiActionItems !== undefined) updateData.ai_action_items = updates.aiActionItems
  if (updates.aiConfidence !== undefined) updateData.ai_confidence = updates.aiConfidence
  if (updates.processingStatus !== undefined) updateData.processing_status = updates.processingStatus
  if (updates.processedAt !== undefined) updateData.processed_at = updates.processedAt

  const { data: email, error } = await supabase
    .from('emails')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update email: ${error.message}`)
  }

  return mapEmail(email)
}

export async function getEmailCounts(
  gmailAccountId: string,
  date?: Date
): Promise<{
  total: number
  unread: number
  important: number
  actionRequired: number
  newsletters: number
}> {
  let query = supabase
    .from('emails')
    .select('*', { count: 'exact' })
    .eq('gmail_account_id', gmailAccountId)

  if (date) {
    const start = startOfDay(date)
    const end = endOfDay(date)
    query = query
      .gte('internal_date', formatISO(start))
      .lte('internal_date', formatISO(end))
  }

  const { count: total, error: totalError } = await query

  const { count: actionRequired, error: actionError } = await supabase
    .from('emails')
    .select('*', { count: 'exact' })
    .eq('gmail_account_id', gmailAccountId)
    .eq('ai_requires_action', true)

  const { count: newsletters, error: newsletterError } = await supabase
    .from('emails')
    .select('*', { count: 'exact' })
    .eq('gmail_account_id', gmailAccountId)
    .eq('category', 'newsletter')

  if (totalError) throw new Error(`Failed to count emails: ${totalError.message}`)

  return {
    total: total || 0,
    unread: 0,
    important: 0,
    actionRequired: actionRequired || 0,
    newsletters: newsletters || 0,
  }
}

function mapEmail(row: any): Email {
  return {
    id: row.id,
    gmailAccountId: row.gmail_account_id,
    gmailMessageId: row.gmail_message_id,
    gmailThreadId: row.gmail_thread_id,
    internalDate: row.internal_date ? new Date(row.internal_date) : null,
    fromName: row.from_name,
    fromEmail: row.from_email,
    toEmails: row.to_emails,
    ccEmails: row.cc_emails,
    subject: row.subject,
    snippet: row.snippet,
    bodyText: row.body_text,
    bodyHtmlSanitized: row.body_html_sanitized,
    labelIds: row.label_ids,
    isUnread: row.is_unread,
    isStarred: row.is_starred,
    category: row.category,
    aiSummary: row.ai_summary,
    aiPriority: row.ai_priority,
    aiRequiresAction: row.ai_requires_action,
    aiActionItems: row.ai_action_items,
    aiConfidence: row.ai_confidence,
    processingStatus: row.processing_status,
    processedAt: row.processed_at ? new Date(row.processed_at) : null,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}
