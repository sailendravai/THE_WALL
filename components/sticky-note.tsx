'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { Trash2, Move, Plus, Minus, Eye, EyeOff } from 'lucide-react'
import type { PublicMessage } from '@/app/actions/messages'
import { cn } from '@/lib/utils'

const COLOR_MAP: Record<string, string> = {
  yellow: 'bg-note-yellow',
  pink: 'bg-note-pink',
  blue: 'bg-note-blue',
  green: 'bg-note-green',
  orange: 'bg-note-orange',
}

// Drift bounds (percent of container). Keeps notes fully on-screen.
const MIN_X = 0
const MAX_X = 88
const MIN_Y = 4
const MAX_Y = 86

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function StickyNote({
  message,
  index,
  isNew,
  isOwnerMode,
  containerRef,
  onDelete,
  onMove,
  onResize,
  onToggleHidden,
}: {
  message: PublicMessage
  index: number
  isNew?: boolean
  isOwnerMode: boolean
  containerRef: RefObject<HTMLDivElement | null>
  onDelete: (id: number) => void
  onMove: (id: number, x: number, y: number) => void
  onResize: (id: number, scale: number) => void
  onToggleHidden: (id: number, hidden: boolean) => void
}) {
  const color = COLOR_MAP[message.color] ?? COLOR_MAP.yellow

  // A note is draggable/deletable if the visitor owns it OR the site owner is signed in.
  const canManage = message.isOwner || isOwnerMode

  const [dragging, setDragging] = useState(false)
  const outerRef = useRef<HTMLDivElement>(null)
  const offsetRef = useRef({ dx: 0, dy: 0 })
  const draggingRef = useRef(false)

  // Live drifting position (percent). Seeded from the stored position so React
  // re-renders (e.g. SWR polling) read the current spot instead of snapping back.
  const posRef = useRef({ x: message.x, y: message.y })
  const velRef = useRef({ vx: 0, vy: 0 })

  const scale = message.scale ?? 1

  // Bubble drift: give each note a slow, random velocity and bounce off edges.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const speed = 1.4 + Math.random() * 2.6 // percent per second
    const angle = Math.random() * Math.PI * 2
    velRef.current = { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed }

    let raf = 0
    let last = performance.now()

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (!draggingRef.current) {
        let { x, y } = posRef.current
        let { vx, vy } = velRef.current
        x += vx * dt
        y += vy * dt

        if (x <= MIN_X) {
          x = MIN_X
          vx = Math.abs(vx)
        } else if (x >= MAX_X) {
          x = MAX_X
          vx = -Math.abs(vx)
        }
        if (y <= MIN_Y) {
          y = MIN_Y
          vy = Math.abs(vy)
        } else if (y >= MAX_Y) {
          y = MAX_Y
          vy = -Math.abs(vy)
        }

        posRef.current = { x, y }
        velRef.current = { vx, vy }

        const el = outerRef.current
        if (el) {
          el.style.left = `${x}%`
          el.style.top = `${y}%`
        }
      }

      raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handlePointerDown(e: React.PointerEvent) {
    if (!canManage) return
    const container = containerRef.current
    const note = outerRef.current
    if (!container || !note) return
    e.preventDefault()
    const rect = container.getBoundingClientRect()
    const noteRect = note.getBoundingClientRect()
    offsetRef.current = {
      dx: ((e.clientX - noteRect.left) / rect.width) * 100,
      dy: ((e.clientY - noteRect.top) / rect.height) * 100,
    }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    draggingRef.current = true
    setDragging(true)
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!draggingRef.current) return
    const container = containerRef.current
    const note = outerRef.current
    if (!container || !note) return
    const rect = container.getBoundingClientRect()
    const x = Math.max(
      MIN_X,
      Math.min(MAX_X, ((e.clientX - rect.left) / rect.width) * 100 - offsetRef.current.dx),
    )
    const y = Math.max(
      MIN_Y,
      Math.min(MAX_Y, ((e.clientY - rect.top) / rect.height) * 100 - offsetRef.current.dy),
    )
    posRef.current = { x, y }
    note.style.left = `${x}%`
    note.style.top = `${y}%`
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (!draggingRef.current) return
    ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
    draggingRef.current = false
    setDragging(false)
    const { x, y } = posRef.current
    // Give the note a fresh drift direction so it floats away from where it was dropped.
    const speed = 1.4 + Math.random() * 2.6
    const angle = Math.random() * Math.PI * 2
    velRef.current = { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed }
    onMove(message.id, x, y)
  }

  return (
    <div
      ref={outerRef}
      className={cn('absolute w-[clamp(9rem,22vw,13rem)]', message.hidden && 'opacity-50')}
      style={{
        left: `${posRef.current.x}%`,
        top: `${posRef.current.y}%`,
        zIndex: dragging ? 999 : index,
      }}
    >
      <div
        className={cn(isNew && 'note-pop')}
        style={
          {
            '--note-rot': `${message.rotation}deg`,
          } as React.CSSProperties
        }
      >
        <div
          className={cn(
            color,
            'group text-note-ink relative rounded-sm p-4 shadow-xl shadow-black/30 transition-transform duration-200 hover:z-50 hover:scale-105',
            dragging && 'shadow-2xl ring-2 ring-foreground/40',
          )}
          style={{ scale: String(scale), rotate: `${message.rotation}deg` }}
        >
          {canManage && (
            <div className="pointer-events-none absolute -top-3 -right-3 flex gap-1.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
              <button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                aria-label="Drag to move note"
                className="pointer-events-auto grid size-7 cursor-grab touch-none place-items-center rounded-full bg-foreground text-background shadow-md active:cursor-grabbing"
              >
                <Move className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(message.id)}
                aria-label="Delete note"
                className="pointer-events-auto grid size-7 place-items-center rounded-full bg-destructive text-white shadow-md transition-transform hover:scale-110"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          )}

          {/* Owner-only toolbar: resize + hide/show */}
          {isOwnerMode && (
            <div className="pointer-events-none absolute -bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
              <button
                type="button"
                onClick={() => onResize(message.id, Math.max(0.6, scale - 0.15))}
                aria-label="Shrink note"
                className="pointer-events-auto grid size-7 place-items-center rounded-full bg-foreground text-background shadow-md transition-transform hover:scale-110"
              >
                <Minus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onResize(message.id, Math.min(2, scale + 0.15))}
                aria-label="Enlarge note"
                className="pointer-events-auto grid size-7 place-items-center rounded-full bg-foreground text-background shadow-md transition-transform hover:scale-110"
              >
                <Plus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToggleHidden(message.id, !message.hidden)}
                aria-label={message.hidden ? 'Show note' : 'Hide note'}
                className="pointer-events-auto grid size-7 place-items-center rounded-full bg-foreground text-background shadow-md transition-transform hover:scale-110"
              >
                {message.hidden ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
              </button>
            </div>
          )}

          <p className="font-handwriting text-xl leading-snug break-words text-pretty">
            {message.content}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2 text-[0.7rem] font-semibold tracking-wide opacity-70">
            <span className="truncate">
              {message.isOwner ? `You · ${message.author}` : `— ${message.author}`}
            </span>
            <span className="shrink-0">{timeAgo(message.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
