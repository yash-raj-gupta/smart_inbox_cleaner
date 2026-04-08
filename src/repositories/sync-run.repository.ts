'use server'

import { supabase } from '@/lib/db/client'
import type { SyncRun, SyncType, SyncStatus } from '@/types'

export async function createSyncRun(
  data: Omit<SyncRun, 'id' | 'startedAt' | 'finishedAt' | 'createdAt'>
): Promise<SyncRun> {
  const { data: syncRun, error } = await supabase
    .from('sync_runs')
    .insert({
      gmail_account_id: data.gmailAccountId,
      sync_type: data.syncType,
      status: data.status,
      emails_scanned: data.emailsScanned,
      emails_new: data.emailsNew,
      emails_updated: data.emailsUpdated,
      error_text: data.errorText,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create sync run: ${error.message}`)
  }

  return mapSyncRun(syncRun)
}

export async function updateSyncRun(
  id: string,
  updates: Partial<SyncRun>
): Promise<SyncRun> {
  const updateData: Record<string, any> = {}
  
  if (updates.finishedAt !== undefined) updateData.finished_at = updates.finishedAt
  if (updates.status !== undefined) updateData.status = updates.status
  if (updates.emailsScanned !== undefined) updateData.emails_scanned = updates.emailsScanned
  if (updates.emailsNew !== undefined) updateData.emails_new = updates.emailsNew
  if (updates.emailsUpdated !== undefined) updateData.emails_updated = updates.emailsUpdated
  if (updates.errorText !== undefined) updateData.error_text = updates.errorText

  const { data: syncRun, error } = await supabase
    .from('sync_runs')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update sync run: ${error.message}`)
  }

  return mapSyncRun(syncRun)
}

export async function getSyncRunById(id: string): Promise<SyncRun | null> {
  const { data: syncRun, error } = await supabase
    .from('sync_runs')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !syncRun) {
    return null
  }

  return mapSyncRun(syncRun)
}

export async function getLatestSyncRun(
  gmailAccountId: string
): Promise<SyncRun | null> {
  const { data: syncRuns, error } = await supabase
    .from('sync_runs')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .order('started_at', { ascending: false })
    .limit(1)

  if (error || !syncRuns || syncRuns.length === 0) {
    return null
  }

  return mapSyncRun(syncRuns[0])
}

export async function getRunningSyncRun(
  gmailAccountId: string
): Promise<SyncRun | null> {
  const { data: syncRuns, error } = await supabase
    .from('sync_runs')
    .select('*')
    .eq('gmail_account_id', gmailAccountId)
    .eq('status', 'running')
    .order('started_at', { ascending: false })
    .limit(1)

  if (error || !syncRuns || syncRuns.length === 0) {
    return null
  }

  return mapSyncRun(syncRuns[0])
}

function mapSyncRun(row: any): SyncRun {
  return {
    id: row.id,
    gmailAccountId: row.gmail_account_id,
    syncType: row.sync_type,
    startedAt: new Date(row.started_at),
    finishedAt: row.finished_at ? new Date(row.finished_at) : null,
    status: row.status,
    emailsScanned: row.emails_scanned,
    emailsNew: row.emails_new,
    emailsUpdated: row.emails_updated,
    errorText: row.error_text,
    createdAt: new Date(row.created_at),
  }
}
