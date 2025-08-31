import { useState } from 'react'
import { useToast } from '@/components/ui/use-toast'
import { ToastAction } from '@/components/ui/toast'
import { genGPTUrl } from './util'
import { MessagesType } from './hooks/useGenMessages'
import { AI_REQUEST_DELAY } from '@/constants'
import { useEditorStore } from '@/stores/editor-store'
import { useTranslations } from 'next-intl'

interface IParams {
  loading: boolean
  setAIResult: React.Dispatch<React.SetStateAction<string>>
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
  setInstruction: React.Dispatch<React.SetStateAction<string>>
  delay: number
  setDelay: React.Dispatch<React.SetStateAction<number>>
}

export default function useRequestAI(params: IParams) {
  const { loading, setAIResult, setLoading, setInstruction, delay, setDelay } = params

  const [prevMessages, setPrevMessages] = useState<MessagesType>([])
  const [eventSource, setEventSource] = useState<EventSource | null>(null)
  const { toast } = useToast()
  const AITokenLimit = useEditorStore((s) => s.AITokenLimit)
  const setAITokenLimit = useEditorStore((s) => s.setAITokenLimit)

  const t = useTranslations('AIInput')

  function onSuccess() {
    setLoading(false)
    setDelay(AI_REQUEST_DELAY)
  }

  function onError(msg: string) {
    setLoading(false)
    toast({
      variant: 'destructive',
      title: t('somethingWrong'),
      description: msg,
      action: <ToastAction altText="OK">OK</ToastAction>,
    })
  }

  function requestAI(messages: MessagesType) {
    // console.log('messages ', messages)
    if (!messages || messages.length === 0) return
    if (loading) return
    if (delay > 0) {
      toast({
        title: 'Alert',
        description: t('waitSeconds', { seconds: delay }),
        action: <ToastAction altText="OK">OK</ToastAction>,
      })
      return
    }

    if (AITokenLimit != null && AITokenLimit <= 0) {
      onError(t('exceedLimit'))
      return
    }

    setPrevMessages(messages) // 记录当前 messages

    setLoading(true)
    setAIResult('')
    // inputRef.current?.blur()

    setEventSource(null) // 重置
    const url = genGPTUrl(messages)
    const es = new EventSource(url)
    es.onopen = () => {
      setEventSource(es) // 保存
    }
    es.onerror = (event) => {
      console.error('event-source error ', event)
      onError(t('APIfailed'))
      es.close() // 关闭连接
    }
    es.onmessage = (event) => {
      const data = event.data
      if (data == null || data === '[DONE]') {
        // console.log('data is null or [DONE]...', data)
        onSuccess()
        es.close()
        return
      }
      if (data.startsWith('[ERROR]')) {
        // console.log('event-source error: ', content)
        onError(t('APIerror', { data }))
        es.close()
        return
      }
      try {
        const dataObj = JSON.parse(data) // data 格式 { c: 'xx' } 或 { usage: {"prompt_tokens":81,"completion_tokens":23,"total_tokens":104} }
        // console.log('dataObj', dataObj)
        const { c: content = '', usage } = dataObj as any
        if (content) {
          // console.log('content', content)
          setAIResult((r: string) => r + content)
        }
        if (usage) {
          const { prompt_tokens = 0, completion_tokens = 0, total_tokens = 0 } = usage
          // console.log('usage', prompt_tokens, completion_tokens, total_tokens)

          // 更新客户端
          if (AITokenLimit != null) {
            if (AITokenLimit <= total_tokens) setAITokenLimit(0)
            else setAITokenLimit(AITokenLimit - total_tokens)
          }
        }
      } catch (err) {
        console.error('parse data obj error: ', err)
        onError(t('dataParseError'))
        es.close()
      }
    }
  }

  function abortRequestAI() {
    // console.log('abortRequestAI...', eventSource)
    if (eventSource) {
      eventSource.close()
      setEventSource(null)
      setLoading(false)
      // console.log('abort done~ ')
    }
  }

  function reRequestAI() {
    // console.log('reRequestAI...', prevMessages)
    requestAI(prevMessages)
  }

  return { requestAI, abortRequestAI, reRequestAI }
}
