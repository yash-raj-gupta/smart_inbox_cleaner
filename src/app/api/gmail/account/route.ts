import { NextResponse } from 'next/server'
import { getActiveGmailAccount } from '@/repositories/gmail-account.repository'

export async function GET() {
  try {
    const account = await getActiveGmailAccount()
    
    if (!account) {
      return NextResponse.json(
        { connected: false },
        { status: 200 }
      )
    }

    return NextResponse.json({
      connected: true,
      email: account.googleEmail,
      lastSyncedAt: account.lastSyncedAt,
    })
  } catch (error) {
    console.error('Get account error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
