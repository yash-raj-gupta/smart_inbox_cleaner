import { NextRequest, NextResponse } from 'next/server'
import { getEmailsByGmailAccountId } from '@/repositories/email.repository'
import { getActiveGmailAccount } from '@/repositories/gmail-account.repository'
import { EmailFilterSchema } from '@/lib/validations/schemas'

export async function GET(request: NextRequest) {
  try {
    const account = await getActiveGmailAccount()
    
    if (!account) {
      return NextResponse.json(
        { error: 'No Gmail account connected' },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const filterData: Record<string, string> = {}
    
    if (searchParams.has('category')) filterData.category = searchParams.get('category')!
    if (searchParams.has('priority')) filterData.priority = searchParams.get('priority')!
    if (searchParams.has('requiresAction')) filterData.requiresAction = searchParams.get('requiresAction')!

    const filter = EmailFilterSchema.parse(filterData)
    const date = new Date()

    const emails = await getEmailsByGmailAccountId(
      account.id,
      date,
      filter
    )

    return NextResponse.json({
      emails: emails.map(e => ({
        id: e.id,
        gmailMessageId: e.gmailMessageId,
        fromName: e.fromName,
        fromEmail: e.fromEmail,
        subject: e.subject,
        snippet: e.snippet,
        category: e.category,
        aiPriority: e.aiPriority,
        aiRequiresAction: e.aiRequiresAction,
        internalDate: e.internalDate,
        processingStatus: e.processingStatus,
      })),
    })
  } catch (error) {
    console.error('Get emails error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
