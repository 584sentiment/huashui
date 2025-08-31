import NextAuth from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { type Adapter } from 'next-auth/adapters'
import { db } from '@/db/db'

import GitHub from 'next-auth/providers/github'
import Email from 'next-auth/providers/nodemailer'
import Resend from 'next-auth/providers/resend'
// 其他 provider 看这里 https://github.com/nextauthjs/next-auth/blob/main/apps/examples/nextjs/auth.ts

import type { NextAuthConfig } from 'next-auth'

// 拼接 SMTP 服务器地址
function genEmailSmtpPServer() {
  const from = process.env.EMAIL_FROM || ''
  const host = process.env.EMAIL_HOST || ''
  const port = process.env.EMAIL_PORT || ''
  const password = process.env.EMAIL_PASSWORD || ''

  const username = from.split('@')[0]

  const server = `smtp://${username}:${password}@${host}:${port}`
  // 格式如 smtp://huashuiai_noreply:xxxxxxxx@smtp.163.com:25

  // console.log('Email Server:', server)
  return server
}

function genProviders() {
  const env = process.env.NODE_ENV || 'development'
  const providers = []

  providers.push(GitHub)

  if (env === 'production') {
    // 线上环境使用 resend 发送邮件
    providers.push(
      Resend({
        apiKey: process.env.RESEND_API_KEY || '',
        from: 'no-reply@huashuiai.com',
      })
    )
  } else {
    // 开发环境使用 nodemailer 发送邮件
    providers.push(
      Email({
        server: genEmailSmtpPServer(),
        from: process.env.EMAIL_FROM,
      })
    )
  }

  return providers
}

export const config = {
  trustHost: true,
  theme: {
    logo: 'https://file-prod.huashuiai.com/files/u-clxbinbuc0000bmcgfl38u2jh/imgs/97037885-4b65-4acf-9eca-91cd8180e7f3.png',
  },
  adapter: PrismaAdapter(db) as Adapter,
  providers: genProviders(),
  pages: {
    signIn: '/signin',
    verifyRequest: '/signin/verify-request',
  },
  basePath: '/api/auth',
  session: {
    strategy: 'jwt',
  },
  secret: process.env.AUTH_SECRET,
  callbacks: {
    authorized({ request, auth }) {
      // const { pathname } = request.nextUrl
      // if (pathname.startsWith('/work/')) return !!auth // 因为 NextAuth Adapter 默认不支持 middleware，所以这里暂时不用了
      return true
    },
    jwt({ token, trigger, user }) {
      if (trigger === 'signIn') {
        token.id = user.id
      }
      return token
    },
    session({ session, token }) {
      // @ts-ignore
      session.user.id = token.id
      return session
    },
  },
} satisfies NextAuthConfig

export const { handlers, auth, signIn, signOut } = NextAuth(config)
