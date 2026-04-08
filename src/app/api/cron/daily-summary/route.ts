import { NextRequest, NextResponse } from 'next/server'
import { generateDailySummary } from '@/services/daily-summary.service'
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

    const result = await generateDailySummary(account)
    
    return NextResponse.json({
      success: true,
      summary: result,
    })
  } catch (error) {
    console.error('Cron daily summary error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
