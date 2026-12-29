'use client'

import { useState } from 'react'
import { Plus, X, Send } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const COLORS = [
  { name: 'yellow', className: 'bg-note-yellow' },
  { name: 'pink', className: 'bg-note-pink' },
  { name: 'blue', className: 'bg-note-blue' },
  { name: 'green', className: 'bg-note-green' },
  { name: 'orange', className: 'bg-note-orange' },
]

const MAX = 280

export function ComposeForm({
  onSubmit,
}: {
  onSubmit: (data: { author: string; content: string; color: string }) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [color, setColor] = useState('yellow')
  const [pending, setPending] = useState(false)

  const canSubmit = !!content.trim() && !!author.trim() && !pending

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setPending(true)
    try {
      await onSubmit({ author: author.trim(), content, color })
      setContent('')
      setAuthor((a) => a)
      setOpen(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2">
      {open ? (
        <form
          onSubmit={handleSubmit}
          className="bg-card text-card-foreground w-[min(92vw,26rem)] rounded-2xl border border-border p-4 shadow-2xl shadow-black/40"
        >
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-handwriting text-2xl">Leave a note</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground rounded-full p-1 transition-colors"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, MAX))}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' &&
                (e.metaKey || e.ctrlKey) &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                handleSubmit(e)
              }
            }}
            placeholder="Write something for the wall..."
            rows={3}
            autoFocus
            className="bg-background text-foreground placeholder:text-muted-foreground w-full resize-none rounded-lg border border-border p-3 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          <div className="mt-2 flex items-center justify-between gap-3">
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value.slice(0, 40))}
              placeholder="Your name (required)"
              required
              aria-label="Your name (required)"
              className="bg-background text-foreground placeholder:text-muted-foreground min-w-0 flex-1 rounded-lg border border-border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
              {content.length}/{MAX}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2" role="radiogroup" aria-label="Note color">
              {COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c.name)}
                  aria-label={c.name}
                  aria-checked={color === c.name}
                  role="radio"
                  className={cn(
                    c.className,
                    'size-7 rounded-full ring-2 ring-offset-2 ring-offset-card transition-all',
                    color === c.name ? 'ring-foreground scale-110' : 'ring-transparent',
                  )}
                />
              ))}
            </div>
            <Button type="submit" disabled={!canSubmit} className="gap-2">
              <Send className="size-4" />
              {pending ? 'Pinning...' : 'Pin it'}
            </Button>
          </div>
        </form>
      ) : (
        <Button
          size="lg"
          onClick={() => setOpen(true)}
          className="gap-2 rounded-full px-6 shadow-2xl shadow-black/40"
        >
          <Plus className="size-5" />
          Add a note
        </Button>
      )}
    </div>
  )
}
