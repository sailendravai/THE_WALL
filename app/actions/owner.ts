'use server'

import { cookies } from 'next/headers'
import { createHash } from 'crypto'

const OWNER_USERNAME = 'owner'
const OWNER_PASSWORD = 'sailendravai'
const COOKIE_NAME = 'wall-owner'

// A deterministic session value so we can validate the cookie server-side
// without storing the raw password anywhere in the client bundle.
function ownerSecret() {
  return createHash('sha256')
    .update(`${OWNER_USERNAME}:${OWNER_PASSWORD}:wall-secret-v1`)
    .digest('hex')
}

export async function ownerLogin(username: string, password: string): Promise<{ ok: boolean }> {
  if (username.trim() !== OWNER_USERNAME || password !== OWNER_PASSWORD) {
    return { ok: false }
  }
  const jar = await cookies()
  jar.set(COOKIE_NAME, ownerSecret(), {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  })
  return { ok: true }
}

export async function ownerLogout() {
  const jar = await cookies()
  jar.delete(COOKIE_NAME)
}

export async function isOwner(): Promise<boolean> {
  const jar = await cookies()
  return jar.get(COOKIE_NAME)?.value === ownerSecret()
}

/** Throws unless the current request carries a valid owner session. */
export async function assertOwner() {
  if (!(await isOwner())) throw new Error('Owner authentication required')
}
