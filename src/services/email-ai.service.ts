'use server'

import { env } from '@/lib/env/server'
import { createAIRun } from '@/repositories/ai-run.repository'
import { updateEmail } from '@/repositories/email.repository'
import { EmailAIResultSchema } from '@/lib/validations/schemas'
import type { Email, EmailAIResult } from '@/types'

export async function processEmailWithAI(email: Email): Promise<EmailAIResult> {
  const startTime = Date.now()
  
  try {
    const content = email.bodyText || email.snippet || ''
    
    if (content.length < 20) {
      throw new Error('Email content too short for processing')
    }

    const prompt = buildEmailAnalysisPrompt(email)
    
    const aiResult = await callExternalAI(prompt)
    
    const latencyMs = Date.now() - startTime
    
    const validated = EmailAIResultSchema.parse(aiResult)
    
    await createAIRun({
      gmailAccountId: email.gmailAccountId,
      entityType: 'email',
      entityId: email.id,
      promptVersion: 'v1',
      modelName: env.AI_MODEL_NAME,
      inputPayload: { emailId: email.id, subject: email.subject, contentLength: content.length },
      outputPayload: validated,
      status: 'success',
      latencyMs,
      errorText: null,
    })
    
    await updateEmail(email.id, {
      category: validated.category,
      aiPriority: validated.priority,
      aiRequiresAction: validated.requiresAction,
      aiSummary: validated.summary,
      aiActionItems: validated.actionItems,
      aiConfidence: validated.confidence,
      processingStatus: 'completed',
      processedAt: new Date(),
    })
    
    return validated
  } catch (error) {
    const latencyMs = Date.now() - startTime
    const errorText = error instanceof Error ? error.message : String(error)
    
    await createAIRun({
      gmailAccountId: email.gmailAccountId,
      entityType: 'email',
      entityId: email.id,
      promptVersion: 'v1',
      modelName: env.AI_MODEL_NAME,
      inputPayload: { emailId: email.id, subject: email.subject },
      outputPayload: {},
      status: 'failure',
      latencyMs,
      errorText,
    })
    
    await updateEmail(email.id, {
      processingStatus: 'failed',
      processedAt: new Date(),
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
          content: 'You are an email analysis assistant. Respond ONLY with valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 1000,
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

function buildEmailAnalysisPrompt(email: Email): string {
  const content = email.bodyText || email.snippet || ''
  
  return `Analyze this email and return a JSON object with the following fields:

Email Subject: ${email.subject || '(No subject)'}
From: ${email.fromEmail} (${email.fromName || 'Unknown'})
Body: ${content.substring(0, 3000)}

Return ONLY this JSON structure (no other text):
{
  "category": "important_work|finance|receipt|newsletter|promotion|personal|social|informational|unknown",
  "priority": "high|medium|low",
  "requiresAction": true|false,
  "summary": "brief 1-2 sentence summary",
  "actionItems": ["specific action item 1", "specific action item 2"],
  "confidence": 0.0-1.0
}

Categories:
- important_work: Business-critical communications requiring attention
- finance: Banking, investment, payment emails
- receipt: Purchase confirmations, invoices
- newsletter: Subscribed content, digests
- promotion: Marketing, sales, ads
- personal: Family, friends, non-work
- social: Notifications from social platforms
- informational: Updates, announcements without action needed
- unknown: Cannot determine category`
}
