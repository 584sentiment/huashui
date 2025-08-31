import { db } from '@/db/db'
import { getUserInfo } from '@/lib/session'
import { genSuccessData, genUnAuthData, genErrorData } from '@/app/api/utils/gen-res-data'

export async function GET(request: Request, { params }: { params: { publishId: string } }) {
  const user = await getUserInfo()
  if (user == null) return Response.json(genUnAuthData())

  const { publishId } = params // `publishId` is publish url suffix
  const p = await db.pubDoc.findFirst({
    where: {
      publishId,
    },
    orderBy: {
      updatedAt: 'desc',
    },
  })

  return Response.json(genSuccessData(p))
}

// 更新发布内容
export async function PATCH(request: Request, { params }: { params: { publishId: string } }) {
  const user = await getUserInfo()
  if (user == null) return Response.json(genUnAuthData())

  const { publishId } = params // `publishId` is publish url suffix
  const body = await request.json()
  const { docId, title, htmlContent } = body
  try {
    const p = await db.pubDoc.update({
      where: {
        publishId,
      },
      data: {
        title,
        htmlContent,
        docId,
      },
    })
    return Response.json(genSuccessData(p))
  } catch (ex: any) {
    return Response.json(genErrorData(ex.message))
  }
}

// 删除发布内容
export async function DELETE(request: Request, { params }: { params: { publishId: string } }) {
  const user = await getUserInfo()
  if (user == null) return Response.json(genUnAuthData())

  const { publishId } = params
  try {
    await db.pubDoc.delete({
      where: {
        publishId,
      },
    })
    return Response.json(genSuccessData())
  } catch (ex: any) {
    return Response.json(genErrorData(ex.message))
  }
}
