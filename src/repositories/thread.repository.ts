'use server'

import { supabase } from '@/lib/db/client'
import type { EmailThread } from '@/types'

export async function createThread(
  data: Omit<EmailThread, 'id' | 'createdAt' | 'updatedAt'>
): Promise<EmailThread> {
  const { data: thread, error } = await supabase
    .from('email_threads')
    .insert({
      gmail_account_id: data.gmailAccountId,
      gmail_thread_id: data.gmailThreadId,
      subject: data.subject,
      participants: data.participants,
      snippet: data.snippet,
      last_message_at: data.lastMessageAt,
      thread_summary: data.threadSummary,
      importance_score: data.importanceScore,
      action_required: data.actionRequired,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create thread: ${error.message}`)
  }

  return mapThread(thread)
}

export async function upsertThread(
  data: Omit<EmailThread, 'id' | 'createdAt' | 'updatedAt'>
): Promise<EmailThread> {
  const { data: thread, error } = await supabase
    .from('email_threads')
    .upsert(
      {
        gmail_account_id: data.gmailAccountId,
        gmail_thread_id: data.gmailThreadId,
        subject: data.subject,
        participants: data.participants,
        snippet: data.snippet,
        last_message_at: data.lastMessageAt,
        thread_summary: data.threadSummary,
        importance_score: data.importanceScore,
        action_required: data.actionRequired,
      },
      { onConflict: 'gmail_account_id,gmail_thread_id' }
    )
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to upsert thread: ${error.message}`)
  }

  return mapThread(thread)
}

export async function getThreadById(id: string): Promise<EmailThread | null> {
  const { data: thread, error } = await supabase
    .from('email_threads')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !thread) {
    return null
  }

  return mapThread(thread)
}

export async function getThreadByGmailId(
  gmailAccountId: string,
  gmailThreadId: string
): Promise<EmailThread | null> {
  const { data: thread, error } = await supabase
    .from('email_threads')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .eq('gmail_thread_id', gmailThreadId)
    .single()

  if (error || !thread) {
    return null
  }

  return mapThread(thread)
}

export async function updateThread(
  id: string,
  updates: Partial<EmailThread>
): Promise<EmailThread> {
  const updateData: Record<string, any> = {}
  
  if (updates.subject !== undefined) updateData.subject = updates.subject
  if (updates.participants !== undefined) updateData.participants = updates.participants
  if (updates.snippet !== undefined) updateData.snippet = updates.snippet
  if (updates.lastMessageAt !== undefined) updateData.last_message_at = updates.lastMessageAt
  if (updates.threadSummary !== undefined) updateData.thread_summary = updates.threadSummary
  if (updates.importanceScore !== undefined) updateData.importance_score = updates.importanceScore
  if (updates.actionRequired !== undefined) updateData.action_required = updates.actionRequired

  const { data: thread, error } = await supabase
    .from('email_threads')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update thread: ${error.message}`)
  }

  return mapThread(thread)
}

function mapThread(row: any): EmailThread {
  return {
    id: row.id,
    gmailAccountId: row.gmail_account_id,
    gmailThreadId: row.gmail_thread_id,
    subject: row.subject,
    participants: row.participants,
    snippet: row.snippet,
    lastMessageAt: row.last_message_at ? new Date(row.last_message_at) : null,
    threadSummary: row.thread_summary,
    importanceScore: row.importance_score,
    actionRequired: row.action_required,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}
