'use client'

import { useState, useEffect } from 'react'
import { X, QrCodeIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getHourStamp } from '@/lib/dt'

export default function QrCode() {
  const [hide, setHide] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => {
      setHide(false)
    }, 1500)
    return () => clearTimeout(t)
  }, [])

  if (hide)
    return (
      <div className="fixed bottom-4 right-4">
        <Button variant="outline" size="icon" onClick={() => setHide(false)}>
          <QrCodeIcon className="h-4 w-4" />
        </Button>
      </div>
    )

  return (
    <div className="w-32 md:w-48 fixed bottom-2 right-2">
      <div>
        <img
          src={`https://file-dev.huashuiai.com/static-home/qr.JPG?r=${getHourStamp()}`}
          className="w-full"
          alt="群二维码"
        />
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        失败可vx: <code>fe-wfp</code> ,备注: 划水群
      </p>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-0 right-0 text-muted-foreground hover:bg-transparent hover:text-gray-100"
        onClick={() => setHide(true)}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}
