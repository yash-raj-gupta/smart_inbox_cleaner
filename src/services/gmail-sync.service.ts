'use server'

import { listMessages, getMessage } from './gmail-message.service'
import { parseEmail } from './email-parser.service'
import { processEmailWithAI } from './email-ai.service'
import { getAuthenticatedGmailAccount, refreshTokenIfNeeded } from './gmail-account.service'
import { createSyncRun, updateSyncRun, getRunningSyncRun } from '@/repositories/sync-run.repository'
import { upsertEmail, getEmailByGmailId } from '@/repositories/email.repository'
import { upsertThread } from '@/repositories/thread.repository'
import { startOfDay, formatISO } from 'date-fns'

export interface SyncResult {
  scanned: number
  new: number
  updated: number
  errors: string[]
}

export async function performSync(
  syncType: 'manual' | 'scheduled' = 'manual'
): Promise<SyncResult> {
  const authResult = await getAuthenticatedGmailAccount()
  
  if (!authResult) {
    throw new Error('No Gmail account connected')
  }

  let { account, auth } = authResult
  
  account = await refreshTokenIfNeeded(account)
  
  const runningSync = await getRunningSyncRun(account.id)
  if (runningSync) {
    throw new Error('Another sync is already running')
  }

  const syncRun = await createSyncRun({
    gmailAccountId: account.id,
    syncType,
    status: 'running',
    emailsScanned: 0,
    emailsNew: 0,
    emailsUpdated: 0,
    errorText: null,
  })

  const result: SyncResult = {
    scanned: 0,
    new: 0,
    updated: 0,
    errors: [],
  }

  try {
    const todayStart = startOfDay(new Date())
    const query = `in:inbox after:${formatISO(todayStart, { representation: 'date' })}`

    const { messages } = await listMessages(auth, query, 100)

    for (const msg of messages) {
      result.scanned++

      try {
        const existingEmail = await getEmailByGmailId(account.id, msg.id)
        
        if (existingEmail) {
          continue
        }

        const gmailMessage = await getMessage(auth, msg.id)
        const parsedEmail = parseEmail(gmailMessage)

        const email = await upsertEmail({
          ...parsedEmail,
          gmailAccountId: account.id,
          category: null,
          aiSummary: null,
          aiPriority: null,
          aiRequiresAction: false,
          aiActionItems: null,
          aiConfidence: null,
          processingStatus: 'pending',
          processedAt: null,
        })

        await upsertThread({
          gmailAccountId: account.id,
          gmailThreadId: gmailMessage.threadId,
          subject: gmailMessage.subject,
          participants: gmailMessage.fromEmail ? [{ email: gmailMessage.fromEmail, name: gmailMessage.fromName }] : [],
          snippet: gmailMessage.snippet,
          lastMessageAt: gmailMessage.internalDate,
          threadSummary: null,
          importanceScore: null,
          actionRequired: false,
        })

        result.new++

        try {
          await processEmailWithAI(email)
        } catch (aiError) {
          result.errors.push(`AI processing failed for ${msg.id}: ${(aiError as Error).message}`)
        }

        await updateSyncRun(syncRun.id, {
          emailsScanned: result.scanned,
          emailsNew: result.new,
          emailsUpdated: result.updated,
        })
      } catch (error) {
        const errorMsg = `Failed to process message ${msg.id}: ${(error as Error).message}`
        result.errors.push(errorMsg)
      }
    }

    await updateSyncRun(syncRun.id, {
      finishedAt: new Date(),
      status: 'success',
      emailsScanned: result.scanned,
      emailsNew: result.new,
      emailsUpdated: result.updated,
    })

    return result
  } catch (error) {
    await updateSyncRun(syncRun.id, {
      finishedAt: new Date(),
      status: 'failure',
      errorText: (error as Error).message,
    })

    throw error
  }
}
