'use server'

import { google, Auth } from 'googleapis'
import { env } from '@/lib/env/server'
import { encrypt, decrypt } from '@/lib/security/encryption'
import {
  createGmailAccount,
  getGmailAccountByEmail,
  getActiveGmailAccount,
  updateGmailAccount,
} from '@/repositories/gmail-account.repository'
import type { GmailAccount } from '@/types'

export async function initializeOAuth2Client(): Promise<Auth.OAuth2Client> {
  return new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_OAUTH_REDIRECT_URI
  )
}

export async function generateAuthUrl(state: string): Promise<string> {
  const oauth2Client = await initializeOAuth2Client()
  
  const scopes = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/userinfo.email',
  ]

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    include_granted_scopes: true,
    prompt: 'consent',
    state,
  })
}

export async function exchangeCodeForTokens(code: string) {
  const oauth2Client = await initializeOAuth2Client()
  const { tokens } = await oauth2Client.getToken(code)
  
  if (!tokens.access_token || !tokens.refresh_token) {
    throw new Error('Failed to obtain access and refresh tokens')
  }

  oauth2Client.setCredentials(tokens)
  
  const oauth2 = google.oauth2({ auth: oauth2Client, version: 'v2' })
  const { data: userInfo } = await oauth2.userinfo.get()
  
  if (!userInfo.email) {
    throw new Error('Failed to get user email from Google')
  }

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiryDate: tokens.expiry_date,
    scopes: tokens.scope?.split(' ') || [],
    email: userInfo.email,
  }
}

export async function saveGmailAccount(
  email: string,
  accessToken: string,
  refreshToken: string,
  expiryDate: number | null | undefined,
  scopes: string[]
): Promise<GmailAccount> {
  const encryptedAccessToken = encrypt(accessToken)
  const encryptedRefreshToken = encrypt(refreshToken)

  const existingAccount = await getGmailAccountByEmail(email)
  
  if (existingAccount) {
    return updateGmailAccount(existingAccount.id, {
      accessToken: encryptedAccessToken,
      refreshToken: encryptedRefreshToken,
      tokenExpiry: expiryDate ? new Date(expiryDate) : null,
      scopes,
      syncStatus: 'active',
    })
  }

  return createGmailAccount({
    googleEmail: email,
    accessToken: encryptedAccessToken,
    refreshToken: encryptedRefreshToken,
    tokenExpiry: expiryDate ? new Date(expiryDate) : null,
    scopes,
    lastHistoryId: null,
    syncStatus: 'active',
    lastSyncedAt: null,
  })
}

export async function getAuthenticatedGmailAccount(): Promise<{
  account: GmailAccount
  auth: Auth.OAuth2Client
} | null> {
  const account = await getActiveGmailAccount()
  
  if (!account) {
    return null
  }

  const oauth2Client = await initializeOAuth2Client()
  
  const accessToken = decrypt(account.accessToken)
  const refreshToken = decrypt(account.refreshToken)

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    expiry_date: account.tokenExpiry?.getTime(),
  })

  oauth2Client.on('tokens', async (tokens) => {
    if (tokens.access_token) {
      await updateGmailAccount(account.id, {
        accessToken: encrypt(tokens.access_token),
        tokenExpiry: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
      })
    }
  })

  return { account, auth: oauth2Client }
}

export async function refreshTokenIfNeeded(account: GmailAccount): Promise<GmailAccount> {
  if (!account.tokenExpiry || account.tokenExpiry > new Date()) {
    return account
  }

  const oauth2Client = await initializeOAuth2Client()
  oauth2Client.setCredentials({
    refresh_token: decrypt(account.refreshToken),
  })

  const { credentials } = await oauth2Client.refreshAccessToken()
  
  if (!credentials.access_token) {
    throw new Error('Failed to refresh access token')
  }

  return updateGmailAccount(account.id, {
    accessToken: encrypt(credentials.access_token),
    tokenExpiry: credentials.expiry_date ? new Date(credentials.expiry_date) : null,
  })
}
