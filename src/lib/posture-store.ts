"use client"

import { useSyncExternalStore } from "react"
import {
  initialPosture,
  reducePosture,
  sanitizePosture,
  type PostureAction,
  type PostureState,
} from "@/lib/posture"
import { currentUserId, subscribeSession } from "@/lib/session"
import { deleteShot } from "@/lib/shots"

const KEY = "mokjikimi.posture.v1"

type Snapshot = { state: PostureState; warning: string | null }

const SERVER_SNAPSHOT: Snapshot = { state: initialPosture(), warning: null }

let snapshot: Snapshot = SERVER_SNAPSHOT
let loadedFor: string | null | undefined
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function storageKey(userId: string) {
  return `${KEY}:${userId}`
}

function persist(state: PostureState) {
  const userId = currentUserId()
  if (!userId) return "로그인한 뒤에 자세 기록을 저장할 수 있습니다."
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(state))
    return null
  } catch {
    return "자세 기록을 저장하지 못했습니다. 저장 공간이 가득 찼을 수 있습니다."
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
    snapshot = { state: raw ? sanitizePosture(JSON.parse(raw)) : initialPosture(), warning: null }
  } catch {
    snapshot = { state: initialPosture(), warning: "자세 기록을 읽지 못했습니다. 새로 시작합니다." }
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

export function dispatchPosture(action: PostureAction) {
  const userId = currentUserId()
  if (loadedFor !== userId) load(userId)
  const next = reducePosture(snapshot.state, action)
  if (next === snapshot.state) return
  if (action.type === "addCapture" || action.type === "deleteCapture") {
    const kept = new Set(next.captures.map((item) => item.id))
    for (const item of snapshot.state.captures) {
      if (!kept.has(item.id)) void deleteShot(item.id)
    }
  }
  snapshot = { state: next, warning: persist(next) }
  emit()
}

export function usePosture() {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT)
}
