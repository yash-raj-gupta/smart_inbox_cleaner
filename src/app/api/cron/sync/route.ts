import { NextRequest, NextResponse } from 'next/server'
import { performSync } from '@/services/gmail-sync.service'
import { getActiveGmailAccount } from '@/repositories/gmail-account.repository'
import { env } from '@/lib/env/server'

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  
  if (authHeader !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const account = await getActiveGmailAccount()
    
    if (!account) {
      return NextResponse.json(
        { error: 'No Gmail account connected' },
        { status: 200 }
      )
    }

    const result = await performSync('scheduled')
    
    return NextResponse.json({
      success: true,
      scanned: result.scanned,
      new: result.new,
      updated: result.updated,
      errors: result.errors,
    })
  } catch (error) {
    console.error('Cron sync error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
