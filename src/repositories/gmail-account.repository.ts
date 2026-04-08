'use server'

import { supabase } from '@/lib/db/client'
import type { GmailAccount } from '@/types'

export async function createGmailAccount(
  data: Omit<GmailAccount, 'id' | 'createdAt' | 'updatedAt'>
): Promise<GmailAccount> {
  const { data: account, error } = await supabase
    .from('gmail_accounts')
    .insert({
      google_email: data.googleEmail,
      access_token: data.accessToken,
      refresh_token: data.refreshToken,
      token_expiry: data.tokenExpiry,
      scopes: data.scopes,
      last_history_id: data.lastHistoryId,
      sync_status: data.syncStatus,
      last_synced_at: data.lastSyncedAt,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create Gmail account: ${error.message}`)
  }

  return mapGmailAccount(account)
}

export async function getGmailAccountById(id: string): Promise<GmailAccount | null> {
  const { data: account, error } = await supabase
    .from('gmail_accounts')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !account) {
    return null
  }

  return mapGmailAccount(account)
}

export async function getGmailAccountByEmail(email: string): Promise<GmailAccount | null> {
  const { data: account, error } = await supabase
    .from('gmail_accounts')
    .select('*')
    .eq('google_email', email)
    .single()

  if (error || !account) {
    return null
  }

  return mapGmailAccount(account)
}

export async function getActiveGmailAccount(): Promise<GmailAccount | null> {
  const { data: accounts, error } = await supabase
    .from('gmail_accounts')
    .select('*')
    .eq('sync_status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)

  if (error || !accounts || accounts.length === 0) {
    return null
  }

  return mapGmailAccount(accounts[0])
}

export async function updateGmailAccount(
  id: string,
  updates: Partial<GmailAccount>
): Promise<GmailAccount> {
  const updateData: Record<string, any> = {}
  
  if (updates.googleEmail !== undefined) updateData.google_email = updates.googleEmail
  if (updates.accessToken !== undefined) updateData.access_token = updates.accessToken
  if (updates.refreshToken !== undefined) updateData.refresh_token = updates.refreshToken
  if (updates.tokenExpiry !== undefined) updateData.token_expiry = updates.tokenExpiry
  if (updates.scopes !== undefined) updateData.scopes = updates.scopes
  if (updates.lastHistoryId !== undefined) updateData.last_history_id = updates.lastHistoryId
  if (updates.syncStatus !== undefined) updateData.sync_status = updates.syncStatus
  if (updates.lastSyncedAt !== undefined) updateData.last_synced_at = updates.lastSyncedAt

  const { data: account, error } = await supabase
    .from('gmail_accounts')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update Gmail account: ${error.message}`)
  }

  return mapGmailAccount(account)
}

export async function deleteGmailAccount(id: string): Promise<void> {
  const { error } = await supabase
    .from('gmail_accounts')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(`Failed to delete Gmail account: ${error.message}`)
  }
}

function mapGmailAccount(row: any): GmailAccount {
  return {
    id: row.id,
    googleEmail: row.google_email,
    accessToken: row.access_token,
    refreshToken: row.refresh_token,
    tokenExpiry: row.token_expiry ? new Date(row.token_expiry) : null,
    scopes: row.scopes || [],
    lastHistoryId: row.last_history_id,
    syncStatus: row.sync_status,
    lastSyncedAt: row.last_synced_at ? new Date(row.last_synced_at) : null,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}
