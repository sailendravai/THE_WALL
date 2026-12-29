import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { isOwner } from '@/app/actions/owner'
import { OwnerLoginForm } from '@/components/owner-login-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Owner login — The Wall',
  robots: { index: false, follow: false },
}

export default async function OwnerPage() {
  if (await isOwner()) redirect('/')

  return (
    <main className="wall-surface flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <OwnerLoginForm />
      </div>
    </main>
  )
}
