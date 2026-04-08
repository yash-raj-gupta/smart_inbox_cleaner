import { NextResponse } from 'next/server'
import { getDailySummaryByDate } from '@/repositories/daily-summary.repository'
import { getActiveGmailAccount } from '@/repositories/gmail-account.repository'

export async function GET() {
  try {
    const account = await getActiveGmailAccount()
    
    if (!account) {
      return NextResponse.json(
        { error: 'No Gmail account connected' },
        { status: 401 }
      )
    }

    const summary = await getDailySummaryByDate(account.id, new Date())
    
    if (!summary) {
      return NextResponse.json({
        summary: null,
        message: 'No daily summary generated yet for today',
      })
    }

    return NextResponse.json({
      summary: {
        id: summary.id,
        summaryDate: summary.summaryDate,
        totalEmails: summary.totalEmails,
        importantCount: summary.importantCount,
        actionRequiredCount: summary.actionRequiredCount,
        newsletterCount: summary.newsletterCount,
        summaryText: summary.summaryText,
        actions: summary.actionDigestJson,
      },
    })
  } catch (error) {
    console.error('Get today digest error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
