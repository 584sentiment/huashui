'use client'

import { useLocale } from 'next-intl'
import { CircleHelp, QrCode } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import BackToTop from './back-to-top'

export default function RightBottomBar() {
  const locale = useLocale()

  return (
    <div className="absolute flex flex-col space-y-2 bottom-16 right-8">
      <BackToTop />
      {locale === 'zh-cn' && (
        <>
          <QRCodeButton />
          <HelpButton />
        </>
      )}
    </div>
  )
}

function HelpButton() {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href="/join" target="_blank">
            <Button variant="outline" size="icon" className="rounded-full">
              <CircleHelp className="w-4 h-4" />
            </Button>
          </Link>
        </TooltipTrigger>
        <TooltipContent align="center">
          <p>咨询问题</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

function QRCodeButton() {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href="/join" target="_blank">
            <Button variant="outline" size="icon" className="rounded-full text-green-700 border-green-400">
              <QrCode className="w-4 h-4" />
            </Button>
          </Link>
        </TooltipTrigger>
        <TooltipContent align="center">
          <p>免费加群</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
