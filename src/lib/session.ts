"use client"

import { useSyncExternalStore } from "react"
import {
  authenticate,
  emptyAuth,
  register,
  restoreSessionUser,
  saltFor,
  sanitizeAuth,
  type AuthDb,
  type PublicUser,
} from "@/lib/accounts"
import { googleSignIn, googleSignOut, watchFirebaseUser } from "@/lib/firebase-browser"

const ACCOUNTS_KEY = "mokjikimi.accounts.v1"
const SESSION_KEY = "mokjikimi.session.v1"
const LEGACY_KEY = "mokjikimi.v1"
const CLAIM_KEY = "mokjikimi.legacyClaimed"

export type SessionSnapshot = {
  ready: boolean
  user: PublicUser | null
}

const SERVER_SNAPSHOT: SessionSnapshot = { ready: false, user: null }

let snapshot: SessionSnapshot = SERVER_SNAPSHOT
let accounts: AuthDb = emptyAuth()
let loaded = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function readJson(key: string) {
  const raw = localStorage.getItem(key)
  if (!raw) return null
  return JSON.parse(raw) as unknown
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return
  loaded = true
  try {
    accounts = sanitizeAuth(readJson(ACCOUNTS_KEY) ?? emptyAuth())
  } catch {
    accounts = emptyAuth()
  }
  try {
    snapshot = { ready: true, user: restoreSessionUser(readJson(SESSION_KEY), accounts) }
  } catch {
    snapshot = { ready: true, user: null }
  }
}

function persistAccounts() {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

function persistSession(user: PublicUser | null) {
  if (!user) localStorage.removeItem(SESSION_KEY)
  else localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  snapshot = { ready: true, user }
  emit()
}

function claimLegacy(userId: string) {
  const ownKey = `${LEGACY_KEY}:${userId}`
  if (localStorage.getItem(ownKey) || localStorage.getItem(CLAIM_KEY)) return
  const legacy = localStorage.getItem(LEGACY_KEY)
  if (legacy) localStorage.setItem(ownKey, legacy)
  localStorage.removeItem(LEGACY_KEY)
  localStorage.setItem(CLAIM_KEY, userId)
}

async function digest(password: string, salt: string) {
  const bytes = new TextEncoder().encode(`${salt}:${password}`)
  const buf = await crypto.subtle.digest("SHA-256", bytes)
  return Array.from(new Uint8Array(buf), (byte) => byte.toString(16).padStart(2, "0")).join("")
}

export function currentUserId() {
  ensureLoaded()
  return snapshot.user?.id ?? null
}

export function currentProvider() {
  ensureLoaded()
  return snapshot.user?.provider ?? null
}

export async function signUp(input: { email: string; name: string; password: string }) {
  ensureLoaded()
  const salt = crypto.randomUUID()
  const passwordHash = await digest(input.password, salt)
  const result = register(accounts, {
    id: crypto.randomUUID(),
    email: input.email,
    name: input.name,
    salt,
    passwordHash,
  })
  if (!result.ok) return result
  accounts = result.db
  persistAccounts()
  claimLegacy(result.user.id)
  persistSession(result.user)
  return result
}

export async function signIn(input: { email: string; password: string }) {
  ensureLoaded()
  const salt = saltFor(accounts, input.email) ?? "missing"
  const passwordHash = await digest(input.password, salt)
  const result = authenticate(accounts, input.email, passwordHash)
  if (!result.ok) return result
  claimLegacy(result.user.id)
  persistSession(result.user)
  return result
}

export async function signInWithGoogle() {
  ensureLoaded()
  const result = await googleSignIn()
  if (!result.ok) return result
  claimLegacy(result.user.id)
  persistSession(result.user)
  const { hydrateCloud } = await import("@/lib/cloud-sync")
  await hydrateCloud(result.user.id)
  return result
}

export function watchGoogleSession() {
  return watchFirebaseUser((user) => {
    if (user) {
      const same = snapshot.user?.id === user.id && snapshot.user.provider === "google"
      if (!same) {
        claimLegacy(user.id)
        persistSession(user)
      }
      void import("@/lib/cloud-sync").then(({ hydrateCloud }) => hydrateCloud(user.id))
      return
    }
    if (snapshot.user?.provider === "google") persistSession(null)
  })
}

export async function signOut() {
  ensureLoaded()
  const user = snapshot.user
  persistSession(null)
  if (user?.provider !== "google") return
  const { clearCloudUser } = await import("@/lib/cloud-sync")
  clearCloudUser(user.id)
  await googleSignOut()
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  ensureLoaded()
  return snapshot
}

export function useSession() {
  return useSyncExternalStore(subscribeSession, getSnapshot, () => SERVER_SNAPSHOT)
}
