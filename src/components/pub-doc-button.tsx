'use client'

import { useState, useEffect, useTransition, useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { useTranslations } from 'next-intl'
import copy from 'copy-to-clipboard'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'
import { useDocsStore } from '@/stores/docs-store'
import { useEditorStore } from '@/stores/editor-store'
import { usePubDocsStore } from '@/stores/pub-store'
import { get, patch, post } from '@/lib/ajax'

interface IProps {
  id: string
  disabled?: boolean
  className?: string
}

export default function PubDocButton(props: IProps) {
  const t = useTranslations('pubDoc')
  const { toast } = useToast()

  const { id, className = '', disabled = false } = props
  const curDoc = useDocsStore((s) => s.docs.find((d) => d.id === id))
  const htmlContent = useEditorStore((s) => s.htmlContent)

  // url suffix
  const [urlSuffix, setUrlSuffix] = useState('')
  useEffect(() => {
    setUrlSuffix(id)
  }, [id])
  const isUrlSuffixValid = useMemo(() => /^[a-zA-Z0-9_-]{8,}$/.test(urlSuffix), [urlSuffix]) // 字母 数字 下划线 横线 8+字符
  const url = useMemo(() => `huashuiai.com/pub/${urlSuffix}`, [urlSuffix])

  // copy
  const [copied, setCopied] = useState(false)
  function handleCopy() {
    if (!isUrlSuffixValid) return
    copy(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1000)
  }

  // get pubDoc by docId
  const pubDocs = usePubDocsStore((s) => s.pubDocs)
  const addPubDoc = usePubDocsStore((s) => s.addPubDoc)
  const updatePubDoc = usePubDocsStore((s) => s.updatePubDoc)
  const curPubDoc = useMemo(() => pubDocs.find((d) => d.docId === id), [pubDocs, id])
  useEffect(() => {
    if (curPubDoc) {
      setUrlSuffix(curPubDoc.publishId)
    }
  }, [curPubDoc, id])

  // publish handler
  const [publishLoading, setPublishTransition] = useTransition()
  function handlePublish() {
    setPublishTransition(async () => {
      if (!isUrlSuffixValid) return
      if (confirm(t('confirmPublish')) === false) return

      // check if urlSuffix is existed
      const checkExistedUrl = `/api/pub/${urlSuffix}`
      const checkExistedRes = await get(checkExistedUrl)
      const { data } = checkExistedRes
      if (data != null && data.docId != id) {
        // 已经存在了
        return alert(t('urlExist'))
      }

      if (!curPubDoc) {
        await newPublish()
      } else {
        await republish()
      }
    })
  }

  // new publish
  async function newPublish() {
    const publishUrl = '/api/pub'
    try {
      const res = await post(publishUrl, {
        publishId: urlSuffix,
        docId: id,
        title: curDoc?.title,
        htmlContent,
      })
      if (res.errno === 0) {
        addPubDoc({ publishId: urlSuffix, docId: id, title: curDoc?.title || '' })
        toast({
          description: t('pubSuccess'),
        })
      }
    } catch (err) {
      toast({
        variant: 'destructive',
        description: t('pubFailed'),
      })
    }
  }

  // republish
  async function republish() {
    if (curPubDoc == null) return
    const publishUrl = `/api/pub/${curPubDoc.publishId}`
    try {
      const res = await patch(publishUrl, {
        docId: id,
        title: curDoc?.title,
        htmlContent,
      })
      if (res.errno === 0) {
        updatePubDoc({ publishId: urlSuffix, docId: id, title: curDoc?.title || '' })
        toast({
          description: t('pubSuccess'),
        })
      }
    } catch (err) {
      toast({
        variant: 'destructive',
        description: t('pubFailed'),
      })
    }
  }

  if (curDoc == null) return null

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          role="pub-button"
          variant={curPubDoc ? 'secondary' : 'ghost'}
          size="sm"
          className={cn('focus-visible:ring-transparent', className)}
          disabled={disabled}
        >
          <ExternalLink className="h-4 w-4 mr-1" />
          {curPubDoc ? t('published') : t('publish')}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96" role="share-content">
        <div className="px-1">
          <h3 className="font-bold mb-2">{t('pubDesc')}</h3>
          <div className="mt-4">
            <p className="text-sm font-bold text-gray-600 my-2">{t('customUrlSuffix')}</p>
            <Input
              value={urlSuffix}
              onChange={(e) => setUrlSuffix(e.target.value)}
              className="w-full"
              disabled={!!curPubDoc}
            />
            {!isUrlSuffixValid && <p className="text-sm text-red-500 my-1">{t('InvalidTip')}</p>}
          </div>
          <div className="mt-4">
            <p className="text-sm font-bold text-gray-600 my-2">{t('URL')}</p>
            <div>
              <code>huashuiai.com/pub/{urlSuffix}</code>
              <Button variant="link" className="inline underline" onClick={handleCopy}>
                {copied ? t('copied') : t('copy')}
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <Button className="w-full" disabled={!isUrlSuffixValid || publishLoading} onClick={handlePublish}>
              {curPubDoc ? t('republish') : t('publish')}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
