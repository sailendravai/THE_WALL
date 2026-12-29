'use client'

import useSWR from 'swr'
import Image from 'next/image'
import { useRef, useState } from 'react'
import {
  getMessages,
  createMessage,
  deleteMessage,
  moveMessage,
  resizeMessage,
  setMessageHidden,
  type PublicMessage,
} from '@/app/actions/messages'
import { StickyNote } from '@/components/sticky-note'
import { ComposeForm } from '@/components/compose-form'
import { OwnerPanel } from '@/components/owner-panel'
import { useOwnerToken } from '@/lib/use-owner-token'

export function MessageWall({
  initialMessages,
  initialIsOwner,
}: {
  initialMessages: PublicMessage[]
  initialIsOwner: boolean
}) {
  const ownerToken = useOwnerToken()
  const [isOwnerMode, setIsOwnerMode] = useState(initialIsOwner)
  const newIdsRef = useRef<Set<number>>(new Set())
  const containerRef = useRef<HTMLDivElement>(null)

  const { data: messages = [], mutate } = useSWR<PublicMessage[]>(
    ['messages', ownerToken, isOwnerMode],
    () => getMessages(ownerToken),
    {
      fallbackData: initialMessages,
      refreshInterval: 8000,
      revalidateOnFocus: true,
    },
  )

  const ownedCount = messages.filter((m) => m.isOwner).length
  const visibleCount = messages.filter((m) => !m.hidden).length

  async function handleSubmit(data: { author: string; content: string; color: string }) {
    await createMessage({ ...data, ownerToken })
    const fresh = await mutate()
    if (fresh && fresh.length) {
      const newest = fresh.reduce((a, b) => (a.id > b.id ? a : b))
      newIdsRef.current.add(newest.id)
    }
  }

  async function handleDelete(id: number) {
    await mutate(
      async () => {
        await deleteMessage(id, ownerToken)
        return getMessages(ownerToken)
      },
      {
        optimisticData: messages.filter((m) => m.id !== id),
        rollbackOnError: true,
        revalidate: false,
      },
    )
  }

  async function handleMove(id: number, x: number, y: number) {
    await mutate(
      async () => {
        await moveMessage(id, ownerToken, x, y)
        return getMessages(ownerToken)
      },
      {
        optimisticData: messages.map((m) => (m.id === id ? { ...m, x, y } : m)),
        rollbackOnError: true,
        revalidate: false,
      },
    )
  }

  async function handleResize(id: number, scale: number) {
    await mutate(
      async () => {
        await resizeMessage(id, scale)
        return getMessages(ownerToken)
      },
      {
        optimisticData: messages.map((m) => (m.id === id ? { ...m, scale } : m)),
        rollbackOnError: true,
        revalidate: false,
      },
    )
  }

  async function handleToggleHidden(id: number, hidden: boolean) {
    await mutate(
      async () => {
        await setMessageHidden(id, hidden)
        return getMessages(ownerToken)
      },
      {
        optimisticData: messages.map((m) => (m.id === id ? { ...m, hidden } : m)),
        rollbackOnError: true,
        revalidate: false,
      },
    )
  }

  function handleOwnerChange(value: boolean) {
    setIsOwnerMode(value)
    mutate()
  }

  return (
    <main className="wall-surface relative min-h-dvh w-full overflow-hidden">
      <header className="absolute inset-x-0 top-0 z-[90] flex flex-col items-center gap-2 px-4 pt-6 text-center">
        <div className="flex items-center gap-3 rounded-full border border-border/60 bg-card/70 px-5 py-2 shadow-lg backdrop-blur">
          <Image
            src="/wall-avatar.png"
            alt="The Wall logo"
            width={40}
            height={40}
            className="size-9 rounded-full object-cover drop-shadow"
            priority
          />
          <h1 className="font-handwriting text-4xl leading-none text-card-foreground sm:text-5xl">
            The Wall
          </h1>
        </div>
        <p className="text-sm text-foreground/70">
          {visibleCount} {visibleCount === 1 ? 'note' : 'notes'} pinned by people everywhere
        </p>
        {isOwnerMode ? (
          <p className="text-xs font-medium text-note-green">
            Owner mode — hover any note to move, resize, hide, or delete it
          </p>
        ) : (
          ownedCount > 0 && (
            <p className="text-xs text-foreground/50">
              {ownedCount} yours — hover a note to move or delete it
            </p>
          )
        )}
      </header>

      <div ref={containerRef} className="absolute inset-0">
        {messages.map((message, i) => (
          <StickyNote
            key={message.id}
            message={message}
            index={i + 1}
            isNew={newIdsRef.current.has(message.id)}
            isOwnerMode={isOwnerMode}
            containerRef={containerRef}
            onDelete={handleDelete}
            onMove={handleMove}
            onResize={handleResize}
            onToggleHidden={handleToggleHidden}
          />
        ))}
      </div>

      {messages.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
          <p className="font-handwriting text-3xl text-foreground/60 text-balance">
            The wall is empty. Be the first to leave a note.
          </p>
        </div>
      )}

      <ComposeForm onSubmit={handleSubmit} />
      <OwnerPanel isOwner={isOwnerMode} onOwnerChange={handleOwnerChange} />
    </main>
  )
}
