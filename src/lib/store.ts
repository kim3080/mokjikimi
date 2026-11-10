"use client"

import { useSyncExternalStore } from "react"
import {
  initialState,
  reduce,
  sanitize,
  type Action,
  type State,
} from "@/lib/mokjikimi"
import { scheduleCloudPush } from "@/lib/cloud-sync"
import { currentUserId, subscribeSession } from "@/lib/session"

const KEY = "mokjikimi.v1"

export type Snapshot = {
  state: State
  warning: string | null
}

const SERVER_SNAPSHOT: Snapshot = { state: initialState(), warning: null }

let snapshot: Snapshot = SERVER_SNAPSHOT
let loadedFor: string | null | undefined
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function storageKey(userId: string) {
  return `${KEY}:${userId}`
}

function persist(state: State) {
  const userId = currentUserId()
  if (!userId) return "로그인한 뒤에 기록을 저장할 수 있습니다."
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(state))
    return null
  } catch {
    return "이 브라우저에 기록을 저장하지 못했습니다. 저장 공간이 가득 찼을 수 있습니다."
  }
}

function load(userId: string | null) {
  loadedFor = userId
  if (!userId || typeof window === "undefined") {
    snapshot = SERVER_SNAPSHOT
    return
  }
  try {
    const raw = localStorage.getItem(storageKey(userId))
    snapshot = {
      state: raw ? sanitize(JSON.parse(raw)) : initialState(),
      warning: null,
    }
  } catch {
    snapshot = {
      state: initialState(),
      warning: "저장된 기록을 읽지 못했습니다. 새로 시작합니다.",
    }
  }
}

function getSnapshot() {
  const userId = currentUserId()
  if (loadedFor !== userId) load(userId)
  return snapshot
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

subscribeSession(() => {
  loadedFor = undefined
  emit()
})

export function dispatch(action: Action) {
  const userId = currentUserId()
  if (loadedFor !== userId) load(userId)
  const next = reduce(snapshot.state, action)
  if (next === snapshot.state) return
  const warning = persist(next)
  snapshot = { state: next, warning }
  emit()
  scheduleCloudPush(next)
}

export function currentState() {
  const userId = currentUserId()
  if (loadedFor !== userId) load(userId)
  return snapshot.state
}

export function replaceSavedState(state: State) {
  const userId = currentUserId()
  if (!userId) return
  const next = sanitize(state)
  snapshot = { state: next, warning: persist(next) }
  loadedFor = userId
  emit()
}

export function noteWarning(message: string) {
  if (snapshot.warning === message) return
  snapshot = { ...snapshot, warning: message }
  emit()
}

export function useMokjikimi() {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT)
}
