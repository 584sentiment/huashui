import { type NextRequest } from 'next/server'
import { getUserInfo } from '@/lib/session'
import { genErrorData, genUnAuthData } from '../../utils/gen-res-data'
import CryptoJS from 'crypto-js'

const ORIGIN = process.env.GPT_API_PROXY_ORIGIN || ''
const AUTH_KEY = process.env.GPT_API_AUTH_KEY || ''

export async function GET(request: NextRequest) {
  const user = await getUserInfo()
  if (user == null) return Response.json(genUnAuthData())

  // ORIGIN is not set
  if (!ORIGIN) {
    return Response.json(genErrorData('GPT_API_PROXY_ORIGIN is not set'))
  }

  // join url and params
  const url = new URL('/api/gpt/chat', ORIGIN)
  const searchParams = request.nextUrl.searchParams
  for (const [key, value] of searchParams) {
    url.searchParams.set(key, value)
  }

  // join token
  const dt = Date.now()
  const content = { dt, userId: user.id }
  const token = CryptoJS.AES.encrypt(JSON.stringify(content), AUTH_KEY).toString()
  url.searchParams.set('x-auth-token', token) // Add auth token

  // 302 redirect
  return Response.redirect(url)
}
