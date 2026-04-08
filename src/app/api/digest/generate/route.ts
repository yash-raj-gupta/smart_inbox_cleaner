import { NextResponse } from 'next/server'
import { generateDailySummary } from '@/services/daily-summary.service'
import { getActiveGmailAccount } from '@/repositories/gmail-account.repository'

export async function POST() {
  try {
    const account = await getActiveGmailAccount()
    
    if (!account) {
      return NextResponse.json(
        { error: 'No Gmail account connected' },
        { status: 401 }
      )
    }

    const result = await generateDailySummary(account)
    
    return NextResponse.json({
      success: true,
      summary: result,
    })
  } catch (error) {
    console.error('Generate digest error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
