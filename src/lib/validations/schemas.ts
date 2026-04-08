import { z } from 'zod'
import type { EmailCategory, EmailPriority } from '@/types'

export const EmailAIResultSchema = z.object({
  category: z.enum([
    'important_work',
    'finance',
    'receipt',
    'newsletter',
    'promotion',
    'personal',
    'social',
    'informational',
    'unknown',
  ]),
  priority: z.enum(['high', 'medium', 'low']),
  requiresAction: z.boolean(),
  summary: z.string().min(1),
  actionItems: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1),
})

export const DailySummaryResultSchema = z.object({
  summaryText: z.string().min(1),
  importantCount: z.number().int().nonnegative(),
  actionRequiredCount: z.number().int().nonnegative(),
  newsletterCount: z.number().int().nonnegative(),
  actions: z.array(
    z.object({
      title: z.string(),
      source: z.string(),
      priority: z.enum(['high', 'medium', 'low']),
    })
  ).default([]),
})

export const SyncRequestSchema = z.object({
  force: z.boolean().optional(),
})

export const EmailFilterSchema = z.object({
  category: z.enum([
    'important_work',
    'finance',
    'receipt',
    'newsletter',
    'promotion',
    'personal',
    'social',
    'informational',
    'unknown',
  ]).optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  requiresAction: z.boolean().optional(),
})

export type EmailAIResult = z.infer<typeof EmailAIResultSchema>
export type DailySummaryResult = z.infer<typeof DailySummaryResultSchema>
export type SyncRequest = z.infer<typeof SyncRequestSchema>
export type EmailFilter = z.infer<typeof EmailFilterSchema>
