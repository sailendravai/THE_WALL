'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'wall-owner-token'

function createToken() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

/**
 * Returns a stable per-browser token used to identify the "owner" of notes.
 * Persisted in localStorage so the same browser can manage its own notes
 * across reloads. Empty string until hydrated on the client.
 */
export function useOwnerToken() {
  const [token, setToken] = useState('')

  useEffect(() => {
    try {
      let stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) {
        stored = createToken()
        localStorage.setItem(STORAGE_KEY, stored)
      }
      setToken(stored)
    } catch {
      // localStorage unavailable (private mode) — fall back to a session token
      setToken((prev) => prev || createToken())
    }
  }, [])

  return token
}
