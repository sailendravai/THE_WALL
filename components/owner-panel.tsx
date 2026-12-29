'use client'

import { LogOut, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ownerLogout } from '@/app/actions/owner'

export function OwnerPanel({
  isOwner,
  onOwnerChange,
}: {
  isOwner: boolean
  onOwnerChange: (value: boolean) => void
}) {
  async function handleLogout() {
    await ownerLogout()
    onOwnerChange(false)
  }

  if (!isOwner) return null

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2">
      <span className="flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-2 text-xs font-semibold text-card-foreground shadow-lg backdrop-blur">
        <ShieldCheck className="size-4 text-note-green" />
        Owner mode
      </span>
      <Button
        variant="secondary"
        size="sm"
        onClick={handleLogout}
        className="gap-1.5 rounded-full shadow-lg"
      >
        <LogOut className="size-4" />
        Sign out
      </Button>
    </div>
  )
}
