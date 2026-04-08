export type EmailCategory = 
  | 'important_work'
  | 'finance'
  | 'receipt'
  | 'newsletter'
  | 'promotion'
  | 'personal'
  | 'social'
  | 'informational'
  | 'unknown'

export type EmailPriority = 'high' | 'medium' | 'low'

export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed'

export type SyncType = 'manual' | 'scheduled'

export type SyncStatus = 'running' | 'success' | 'failure'

export type AIEntityType = 'email' | 'daily_summary'

export type AIStatus = 'success' | 'failure'

export interface GmailAccount {
  id: string
  googleEmail: string
  accessToken: string
  refreshToken: string
  tokenExpiry: Date | null
  scopes: string[]
  lastHistoryId: string | null
  syncStatus: string
  lastSyncedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface GmailLabel {
  id: string
  gmailAccountId: string
  gmailLabelId: string
  name: string
  type: string | null
  createdAt: Date
  updatedAt: Date
}

export interface EmailThread {
  id: string
  gmailAccountId: string
  gmailThreadId: string
  subject: string | null
  participants: Record<string, any>[] | null
  snippet: string | null
  lastMessageAt: Date | null
  threadSummary: string | null
  importanceScore: number | null
  actionRequired: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Email {
  id: string
  gmailAccountId: string
  gmailMessageId: string
  gmailThreadId: string
  internalDate: Date | null
  fromName: string | null
  fromEmail: string | null
  toEmails: string[] | null
  ccEmails: string[] | null
  subject: string | null
  snippet: string | null
  bodyText: string | null
  bodyHtmlSanitized: string | null
  labelIds: string[] | null
  isUnread: boolean
  isStarred: boolean
  category: EmailCategory | null
  aiSummary: string | null
  aiPriority: EmailPriority | null
  aiRequiresAction: boolean
  aiActionItems: string[] | null
  aiConfidence: number | null
  processingStatus: ProcessingStatus
  processedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface DailySummary {
  id: string
  gmailAccountId: string
  summaryDate: Date
  totalEmails: number
  importantCount: number
  actionRequiredCount: number
  newsletterCount: number
  summaryText: string
  actionDigestJson: ActionItem[] | null
  createdAt: Date
  updatedAt: Date
}

export interface ActionItem {
  title: string
  source: string
  priority: EmailPriority
}

export interface AIRun {
  id: string
  gmailAccountId: string
  entityType: AIEntityType
  entityId: string
  promptVersion: string
  modelName: string
  inputPayload: Record<string, any>
  outputPayload: Record<string, any> | null
  status: AIStatus
  latencyMs: number | null
  errorText: string | null
  createdAt: Date
}

export interface SyncRun {
  id: string
  gmailAccountId: string
  syncType: SyncType
  startedAt: Date
  finishedAt: Date | null
  status: SyncStatus
  emailsScanned: number
  emailsNew: number
  emailsUpdated: number
  errorText: string | null
  createdAt: Date
}

export interface EmailAIResult {
  category: EmailCategory
  priority: EmailPriority
  requiresAction: boolean
  summary: string
  actionItems: string[]
  confidence: number
}

export interface DailySummaryResult {
  summaryText: string
  importantCount: number
  actionRequiredCount: number
  newsletterCount: number
  actions: ActionItem[]
}
