import { NextRequest, NextResponse } from 'next/server'
import { generateAuthUrl } from '@/services/gmail-account.service'
import crypto from 'crypto'

export async function GET(request: NextRequest) {
  try {
    const state = crypto.randomUUID()
    
    const authUrl = await generateAuthUrl(state)
    
    const response = NextResponse.redirect(authUrl)
    response.cookies.set('oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600,
    })
    
    return response
  } catch (error) {
    console.error('OAuth start error:', error)
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/?error=oauth_start_failed`
    )
  }
}
