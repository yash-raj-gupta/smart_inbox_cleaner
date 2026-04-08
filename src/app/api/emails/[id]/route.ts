import { NextResponse } from 'next/server'
import { getEmailById } from '@/repositories/email.repository'
import { getActiveGmailAccount } from '@/repositories/gmail-account.repository'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const account = await getActiveGmailAccount()
    
    if (!account) {
      return NextResponse.json(
        { error: 'No Gmail account connected' },
        { status: 401 }
      )
    }

    const { id } = params
    const email = await getEmailById(id)
    
    if (!email || email.gmailAccountId !== account.id) {
      return NextResponse.json(
        { error: 'Email not found' },
        { status: 404 }
      )
    }

    const gmailUrl = `https://mail.google.com/mail/u/0/#all/${email.gmailMessageId}`

    return NextResponse.json({
      email: {
        id: email.id,
        gmailMessageId: email.gmailMessageId,
        fromName: email.fromName,
        fromEmail: email.fromEmail,
        toEmails: email.toEmails,
        ccEmails: email.ccEmails,
        subject: email.subject,
        snippet: email.snippet,
        bodyText: email.bodyText,
        labelIds: email.labelIds,
        isUnread: email.isUnread,
        isStarred: email.isStarred,
        category: email.category,
        aiSummary: email.aiSummary,
        aiPriority: email.aiPriority,
        aiRequiresAction: email.aiRequiresAction,
        aiActionItems: email.aiActionItems,
        aiConfidence: email.aiConfidence,
        internalDate: email.internalDate,
        processingStatus: email.processingStatus,
        gmailUrl,
      },
    })
  } catch (error) {
    console.error('Get email error:', error)
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
