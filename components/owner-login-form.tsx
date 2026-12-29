'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ownerLogin } from '@/app/actions/owner'

export function OwnerLoginForm() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      const res = await ownerLogin(username, password)
      if (res.ok) {
        router.push('/')
        router.refresh()
      } else {
        setError('Incorrect username or password.')
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl shadow-black/40"
    >
      <h1 className="mb-1 flex items-center gap-2 font-handwriting text-3xl text-card-foreground">
        <KeyRound className="size-5" />
        Owner login
      </h1>
      <p className="mb-5 text-sm text-muted-foreground">
        Sign in to manage every note on the wall.
      </p>

      <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor="owner-username">
        Username
      </label>
      <input
        id="owner-username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        autoFocus
        autoComplete="username"
        className="mb-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      <label className="mb-1 block text-xs font-medium text-muted-foreground" htmlFor="owner-password">
        Password
      </label>
      <input
        id="owner-password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        className="mb-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      {error && (
        <p className="mb-3 text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  )
}
