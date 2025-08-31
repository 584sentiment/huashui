import { DOC_TITLE_INPUT_ID, AI_RES_MAX_TOKENS } from '@/constants'
import { MessagesType } from './hooks/useGenMessages'

export function genGPTUrl(messages: MessagesType) {
  let url = '/api/gpt/chat?a=1'

  const option = {
    messages,
    max_tokens: AI_RES_MAX_TOKENS,
  }
  const optionStr = JSON.stringify(option)

  url = url + `&option=${encodeURIComponent(optionStr)}`

  return url
}

export function getTitle(): string {
  const titleInput = document.getElementById(DOC_TITLE_INPUT_ID) as HTMLInputElement
  return titleInput?.value || ''
}
