import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForTokens, saveGmailAccount } from '@/services/gmail-account.service'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')
  
  const cookieState = request.cookies.get('oauth_state')?.value

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/?error=${encodeURIComponent(error)}`
    )
  }

  if (!code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/?error=no_code_received`
    )
  }

  if (state !== cookieState) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/?error=invalid_state`
    )
  }

  try {
    const tokens = await exchangeCodeForTokens(code)
    
    await saveGmailAccount(
      tokens.email,
      tokens.accessToken,
      tokens.refreshToken,
      tokens.expiryDate,
      tokens.scopes
    )

    const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`)
    response.cookies.delete('oauth_state')
    
    return response
  } catch (error) {
    console.error('OAuth callback error:', error)
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/?error=oauth_callback_failed`
    )
  }
}
