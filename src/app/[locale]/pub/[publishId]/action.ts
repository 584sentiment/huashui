import { db } from '@/db/db'

export async function getPubDocTitle(publishId: string) {
  try {
    const p = await db.pubDoc.findUnique({
      where: { publishId },
      select: {
        title: true,
      },
    })
    return p?.title
  } catch (err: any) {
    console.error('getPubDocTitle error: ', err)
    return null
  }
}

export async function getPubDoc(publishId: string) {
  try {
    const p = await db.pubDoc.findUnique({
      where: { publishId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
      },
    })
    return p
  } catch (err: any) {
    console.error('getPubDoc error: ', err)
    return null
  }
}
