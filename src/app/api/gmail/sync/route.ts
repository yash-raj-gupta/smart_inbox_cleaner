import { NextRequest, NextResponse } from 'next/server'
import { performSync } from '@/services/gmail-sync.service'
import { getActiveGmailAccount } from '@/repositories/gmail-account.repository'

export async function POST(request: NextRequest) {
  try {
    const account = await getActiveGmailAccount()
    
    if (!account) {
      return NextResponse.json(
        { error: 'No Gmail account connected' },
        { status: 401 }
      )
    }

    const result = await performSync('manual')
    
    return NextResponse.json({
      success: true,
      scanned: result.scanned,
      new: result.new,
      updated: result.updated,
      errors: result.errors,
    })
  } catch (error) {
    console.error('Sync error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
