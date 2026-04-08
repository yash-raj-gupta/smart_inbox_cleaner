'use server'

import { supabase } from '@/lib/db/client'
import type { AIRun, AIEntityType, AIStatus } from '@/types'

export async function createAIRun(
  data: Omit<AIRun, 'id' | 'createdAt'>
): Promise<AIRun> {
  const { data: aiRun, error } = await supabase
    .from('ai_runs')
    .insert({
      gmail_account_id: data.gmailAccountId,
      entity_type: data.entityType,
      entity_id: data.entityId,
      prompt_version: data.promptVersion,
      model_name: data.modelName,
      input_payload: data.inputPayload,
      output_payload: data.outputPayload,
      status: data.status,
      latency_ms: data.latencyMs,
      error_text: data.errorText,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create AI run: ${error.message}`)
  }

  return mapAIRun(aiRun)
}

export async function getAIRunsByEntity(
  entityType: AIEntityType,
  entityId: string
): Promise<AIRun[]> {
  const { data: aiRuns, error } = await supabase
    .from('ai_runs')
    .select('*')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to get AI runs: ${error.message}`)
  }

  return (aiRuns || []).map(mapAIRun)
}

export async function getLatestAIRunByEntity(
  entityType: AIEntityType,
  entityId: string
): Promise<AIRun | null> {
  const { data: aiRuns, error } = await supabase
    .from('ai_runs')
    .select('*')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .order('created_at', { ascending: false })
    .limit(1)

  if (error || !aiRuns || aiRuns.length === 0) {
    return null
  }

  return mapAIRun(aiRuns[0])
}

function mapAIRun(row: any): AIRun {
  return {
    id: row.id,
    gmailAccountId: row.gmail_account_id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    promptVersion: row.prompt_version,
    modelName: row.model_name,
    inputPayload: row.input_payload || {},
    outputPayload: row.output_payload || {},
    status: row.status,
    latencyMs: row.latency_ms,
    errorText: row.error_text,
    createdAt: new Date(row.created_at),
  }
}
