'use server'

import { supabase } from '@/lib/db/client'
import type { DailySummary, ActionItem } from '@/types'
import { formatISO } from 'date-fns'

export async function createDailySummary(
  data: Omit<DailySummary, 'id' | 'createdAt' | 'updatedAt'>
): Promise<DailySummary> {
  const { data: summary, error } = await supabase
    .from('daily_summaries')
    .insert({
      gmail_account_id: data.gmailAccountId,
      summary_date: formatISO(data.summaryDate),
      total_emails: data.totalEmails,
      important_count: data.importantCount,
      action_required_count: data.actionRequiredCount,
      newsletter_count: data.newsletterCount,
      summary_text: data.summaryText,
      action_digest_json: data.actionDigestJson,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create daily summary: ${error.message}`)
  }

  return mapDailySummary(summary)
}

export async function upsertDailySummary(
  data: Omit<DailySummary, 'id' | 'createdAt' | 'updatedAt'>
): Promise<DailySummary> {
  const { data: summary, error } = await supabase
    .from('daily_summaries')
    .upsert(
      {
        gmail_account_id: data.gmailAccountId,
        summary_date: formatISO(data.summaryDate),
        total_emails: data.totalEmails,
        important_count: data.importantCount,
        action_required_count: data.actionRequiredCount,
        newsletter_count: data.newsletterCount,
        summary_text: data.summaryText,
        action_digest_json: data.actionDigestJson,
      },
      { onConflict: 'gmail_account_id,summary_date' }
    )
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to upsert daily summary: ${error.message}`)
  }

  return mapDailySummary(summary)
}

export async function getDailySummaryById(id: string): Promise<DailySummary | null> {
  const { data: summary, error } = await supabase
    .from('daily_summaries')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !summary) {
    return null
  }

  return mapDailySummary(summary)
}

export async function getDailySummaryByDate(
  gmailAccountId: string,
  date: Date
): Promise<DailySummary | null> {
  const { data: summary, error } = await supabase
    .from('daily_summaries')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .eq('summary_date', formatISO(date))
    .single()

  if (error || !summary) {
    return null
  }

  return mapDailySummary(summary)
}

export async function getDailySummaries(
  gmailAccountId: string,
  limit: number = 30
): Promise<DailySummary[]> {
  const { data: summaries, error } = await supabase
    .from('daily_summaries')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .order('summary_date', { ascending: false })
    .limit(limit)

  if (error) {
    throw new Error(`Failed to get daily summaries: ${error.message}`)
  }

  return (summaries || []).map(mapDailySummary)
}

function mapDailySummary(row: any): DailySummary {
  return {
    id: row.id,
    gmailAccountId: row.gmail_account_id,
    summaryDate: new Date(row.summary_date),
    totalEmails: row.total_emails,
    importantCount: row.important_count,
    actionRequiredCount: row.action_required_count,
    newsletterCount: row.newsletter_count,
    summaryText: row.summary_text,
    actionDigestJson: row.action_digest_json as ActionItem[] | null,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}
