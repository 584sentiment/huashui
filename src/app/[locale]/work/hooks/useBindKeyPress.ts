import { useKeyPress } from 'ahooks'
import { useState } from 'react'
import { IDoc } from '@/stores/docs-store'

interface IParams {
  list: IDoc[]
  setKeyword: React.Dispatch<React.SetStateAction<string>>
  handleClick: (doc: IDoc) => void
}

export default function useBindKeyPress(params: IParams) {
  const { list = [], setKeyword, handleClick } = params
  // 当前元素的索引（用于高亮元素）
  const [currentIndex, setCurrentIndex] = useState(-1)
  // 下一个索引
  let nextIndex = -1
  // 下一个关键字（用于搜索框中显示的文案）
  let nextKeyword = ''

  // 列表的长度
  const listLength = list.length

  // 当前索引的文章
  const currentDoc = list[currentIndex]

  // 处理键盘上键的回调
  useKeyPress('uparrow', (e: KeyboardEvent) => {
    e.preventDefault()

    if (currentIndex > 0) {
      nextIndex = currentIndex - 1

      setCurrentIndex(nextIndex)

      const nextDoc = list[nextIndex]
      if (!nextDoc) return
      nextKeyword = nextDoc.title
      setKeyword(nextKeyword)
    } else {
      nextIndex = listLength - 1
      setCurrentIndex(nextIndex)

      const nextDoc = list[nextIndex]
      if (!nextDoc) return
      nextKeyword = nextDoc.title
      setKeyword(nextKeyword)
    }
  })

  // 处理键盘下键的回调
  useKeyPress('downarrow', (e: KeyboardEvent) => {
    e.preventDefault()

    if (currentIndex >= listLength - 1) {
      nextIndex = 0

      setCurrentIndex(nextIndex)

      const nextDoc = list[nextIndex]
      if (!nextDoc) return
      nextKeyword = nextDoc.title
      setKeyword(nextKeyword)
    } else {
      nextIndex = currentIndex + 1
      setCurrentIndex(currentIndex + 1)

      const nextDoc = list[nextIndex]
      nextKeyword = nextDoc.title
      setKeyword(nextKeyword)
    }
  })

  // 处理回车确定选择文章的回调
  useKeyPress('Enter', (e: KeyboardEvent) => {
    e.preventDefault()
    if (!currentDoc) return
    handleClick(currentDoc)
  })

  return { currentIndex, setCurrentIndex }
}
