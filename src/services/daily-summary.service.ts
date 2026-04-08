'use server'

import { env } from '@/lib/env/server'
import { createAIRun } from '@/repositories/ai-run.repository'
import { upsertDailySummary } from '@/repositories/daily-summary.repository'
import { getEmailsByGmailAccountId } from '@/repositories/email.repository'
import { DailySummaryResultSchema } from '@/lib/validations/schemas'
import type { GmailAccount, DailySummaryResult } from '@/types'
import { startOfDay, endOfDay, formatISO } from 'date-fns'

export async function generateDailySummary(
  account: GmailAccount,
  date?: Date
): Promise<DailySummaryResult> {
  const targetDate = date || new Date()
  const startTime = Date.now()
  
  try {
    const emails = await getEmailsByGmailAccountId(
      account.id,
      targetDate,
      undefined
    )
    
    const processedEmails = emails.filter(e => e.processingStatus === 'completed')
    
    if (processedEmails.length === 0) {
      return {
        summaryText: `No emails processed for ${targetDate.toDateString()}`,
        importantCount: 0,
        actionRequiredCount: 0,
        newsletterCount: 0,
        actions: [],
      }
    }
    
    const prompt = buildDailySummaryPrompt(processedEmails, targetDate)
    
    const aiResult = await callExternalAI(prompt)
    
    const latencyMs = Date.now() - startTime
    
    const validated = DailySummaryResultSchema.parse(aiResult)
    
    const summary = await upsertDailySummary({
      gmailAccountId: account.id,
      summaryDate: targetDate,
      totalEmails: processedEmails.length,
      importantCount: validated.importantCount,
      actionRequiredCount: validated.actionRequiredCount,
      newsletterCount: validated.newsletterCount,
      summaryText: validated.summaryText,
      actionDigestJson: validated.actions,
    })
    
    await createAIRun({
      gmailAccountId: account.id,
      entityType: 'daily_summary',
      entityId: summary.id,
      promptVersion: 'v1',
      modelName: env.AI_MODEL_NAME,
      inputPayload: { emailCount: processedEmails.length, date: targetDate.toISOString() },
      outputPayload: validated,
      status: 'success',
      latencyMs,
      errorText: null,
    })
    
    return validated
  } catch (error) {
    const latencyMs = Date.now() - startTime
    const errorText = error instanceof Error ? error.message : String(error)
    
    await createAIRun({
      gmailAccountId: account.id,
      entityType: 'daily_summary',
      entityId: '',
      promptVersion: 'v1',
      modelName: env.AI_MODEL_NAME,
      inputPayload: { date: targetDate.toISOString() },
      outputPayload: {},
      status: 'failure',
      latencyMs,
      errorText,
    })
    
    throw error
  }
}

async function callExternalAI(prompt: string): Promise<Record<string, any>> {
  const response = await fetch(env.AI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${env.AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.AI_MODEL_NAME,
      messages: [
        {
          role: 'system',
          content: 'You are an inbox summary assistant. Respond ONLY with valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 1500,
    }),
  })

  if (!response.ok) {
    throw new Error(`AI API error: ${response.status} ${await response.text()}`)
  }

  const data = await response.json()
  
  const content = data.choices?.[0]?.message?.content
  if (!content) {
    throw new Error('Invalid AI response: no content')
  }

  const jsonMatch = content.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Invalid AI response: no JSON found')
  }

  return JSON.parse(jsonMatch[0])
}

function buildDailySummaryPrompt(emails: any[], date: Date): string {
  const emailSummaries = emails.map(e => ({
    from: e.fromEmail,
    subject: e.subject,
    category: e.category,
    priority: e.aiPriority,
    requiresAction: e.aiRequiresAction,
    summary: e.aiSummary,
    actionItems: e.aiActionItems,
  }))

  return `Generate a daily inbox summary for ${date.toDateString()}.

Today's Emails (${emails.length} total):
${JSON.stringify(emailSummaries.slice(0, 30), null, 2)}

Return ONLY this JSON structure (no other text):
{
  "summaryText": "2-3 sentence overview of the day",
  "importantCount": number of high priority emails,
  "actionRequiredCount": number of emails needing action,
  "newsletterCount": number of newsletters,
  "actions": [
    { "title": "Action description", "source": "sender@email.com", "priority": "high|medium|low" }
  ]
}`
}
