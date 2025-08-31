import { useState, useEffect, useCallback } from 'react'
import { v4 as uuid } from 'uuid'
import { useToast } from '@/components/ui/use-toast'
import { nav, getDescendantsIds } from '../@directory/util'
import { post, patch, IAjaxRes } from '@/lib/ajax'
import { useDocsStore } from '@/stores/docs-store'
import { useUserStore } from '@/stores/user-store'

export default function useDocs() {
  const { toast } = useToast()
  const docs = useDocsStore((s) => s.docs)
  const setCreating = useDocsStore((s) => s.setCreating)
  const addDoc = useDocsStore((s) => s.addDoc)
  const removeDoc = useDocsStore((s) => s.removeDoc)
  const curDocId = useDocsStore((s) => s.curDocId)
  const userInfo = useUserStore((s) => s.userInfo)

  // 创建文档
  const createDoc = useCallback(
    (opt?: { parentId: string | null }) => {
      const { parentId = null } = opt || {}
      const newId = uuid()

      if (userInfo == null) {
        throw new Error('User info is required')
      }

      // add doc, update docs
      addDoc({
        id: newId,
        icon: null,
        title: '',
        parentId,
        userId: userInfo.id,
      })

      // 跳转
      nav(newId)

      // 异步创建
      setCreating(true)
      post('/api/doc', { id: newId, parentId }).then((resData: IAjaxRes) => {
        if (resData.errno === 0) {
          setCreating(false)
          return
        }

        // 提示错误
        toast({
          variant: 'destructive',
          description: resData.msg || '创建失败',
        })
        setTimeout(() => {
          location.href = '/work/0'
        }, 1500)
      })
    },
    [addDoc, toast, userInfo, setCreating]
  )

  // 删除文档
  const deleteDoc = useCallback(
    (id: string) => {
      // 找到所有下级节点 ids
      const descendantsIds = getDescendantsIds(id, docs)
      // 要删除的所有 ids ，包括当前节点
      const ids = [...descendantsIds, id]

      // 异步执行软删除
      patch('/api/doc', { ids, data: { isDeleted: true } }).then((resData: IAjaxRes) => {
        if (resData.errno !== 0) {
          toast({
            variant: 'destructive',
            description: resData.msg || '删除失败',
          })
          return
        }
        toast({
          description: `已删除 ${ids.length} 个文档，放在回收站`,
        })
      })

      // remove doc, update docs
      removeDoc(id)

      // 跳转到首页
      if (id === curDocId) nav('0')
    },
    [docs, removeDoc, toast, curDocId]
  )

  return { createDoc, deleteDoc }
}
