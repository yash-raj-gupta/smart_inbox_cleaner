import { createClient } from '@supabase/supabase-js'
import type { 
  GmailAccount, 
  GmailLabel, 
  EmailThread, 
  Email, 
  DailySummary, 
  AIRun, 
  SyncRun 
} from '@/types'

if (!process.env.DATABASE_URL) {
  throw new Error('Missing DATABASE_URL environment variable')
}

const supabaseUrl = process.env.DATABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey, {
  db: {
    schema: 'public'
  }
})

export type Tables = {
  gmail_accounts: GmailAccount
  gmail_labels: GmailLabel
  email_threads: EmailThread
  emails: Email
  daily_summaries: DailySummary
  ai_runs: AIRun
  sync_runs: SyncRun
}

export type { GmailAccount, GmailLabel, EmailThread, Email, DailySummary, AIRun, SyncRun }
