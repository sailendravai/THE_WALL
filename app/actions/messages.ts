'use server'

import { db } from '@/lib/db'
import { messages, type Message } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { isOwner, assertOwner } from '@/app/actions/owner'

const COLORS = ['yellow', 'pink', 'blue', 'green', 'orange'] as const

export type PublicMessage = Omit<Message, 'ownerToken'> & { isOwner: boolean }

function toPublic(row: Message, ownerToken: string): PublicMessage {
  const { ownerToken: token, ...rest } = row
  return { ...rest, isOwner: !!token && token === ownerToken }
}

export async function getMessages(ownerToken = ''): Promise<PublicMessage[]> {
  const [rows, owner] = await Promise.all([
    db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200),
    isOwner(),
  ])
  // The site owner sees everything (including hidden notes). Everyone else
  // only sees notes that have not been hidden by the owner.
  return rows.filter((row) => owner || !row.hidden).map((row) => toPublic(row, ownerToken))
}

export async function createMessage(formData: {
  author: string
  content: string
  color: string
  ownerToken: string
}) {
  const content = formData.content.trim().slice(0, 280)
  if (!content) throw new Error('Message cannot be empty')

  const ownerToken = formData.ownerToken.trim().slice(0, 64)
  if (!ownerToken) throw new Error('Missing owner token')

  // The username/name is required — every message must be attributable.
  const author = formData.author.trim().slice(0, 40)
  if (!author) throw new Error('A name is required')

  const color = COLORS.includes(formData.color as (typeof COLORS)[number])
    ? formData.color
    : 'yellow'

  // Random position within the wall (percentages, kept away from the edges)
  const x = 8 + Math.random() * 78
  const y = 8 + Math.random() * 78
  const rotation = -8 + Math.random() * 16

  await db.insert(messages).values({ author, content, color, x, y, rotation, ownerToken })
  revalidatePath('/')
}

export async function deleteMessage(id: number, ownerToken: string) {
  // The site owner can delete any note; a regular visitor only their own.
  if (await isOwner()) {
    await db.delete(messages).where(eq(messages.id, id))
  } else {
    if (!ownerToken) throw new Error('Missing owner token')
    await db.delete(messages).where(and(eq(messages.id, id), eq(messages.ownerToken, ownerToken)))
  }
  revalidatePath('/')
}

export async function moveMessage(id: number, ownerToken: string, x: number, y: number) {
  const clampedX = Math.max(0, Math.min(92, x))
  const clampedY = Math.max(0, Math.min(92, y))
  const owner = await isOwner()
  if (owner) {
    // Owner can move any note freely.
    await db.update(messages).set({ x: clampedX, y: clampedY }).where(eq(messages.id, id))
  } else {
    if (!ownerToken) throw new Error('Missing owner token')
    await db
      .update(messages)
      .set({ x: clampedX, y: clampedY })
      .where(and(eq(messages.id, id), eq(messages.ownerToken, ownerToken)))
  }
  revalidatePath('/')
}

// --- Owner-only controls ---------------------------------------------------

export async function resizeMessage(id: number, scale: number) {
  await assertOwner()
  const clamped = Math.max(0.6, Math.min(2, scale))
  await db.update(messages).set({ scale: clamped }).where(eq(messages.id, id))
  revalidatePath('/')
}

export async function setMessageHidden(id: number, hidden: boolean) {
  await assertOwner()
  await db.update(messages).set({ hidden }).where(eq(messages.id, id))
  revalidatePath('/')
}
