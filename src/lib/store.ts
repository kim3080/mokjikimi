"use client"

import { useSyncExternalStore } from "react"
import {
  initialState,
  reduce,
  sanitize,
  type Action,
  type State,
} from "@/lib/mokjikimi"

const KEY = "mokjikimi.v1"

export type Snapshot = {
  state: State
  warning: string | null
}

const SERVER_SNAPSHOT: Snapshot = { state: initialState(), warning: null }

let snapshot: Snapshot = SERVER_SNAPSHOT
let loaded = false
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function persist(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return null
  } catch {
    return "이 브라우저에 기록을 저장하지 못했습니다. 저장 공간이 가득 찼을 수 있습니다."
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return
  loaded = true
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return
    snapshot = { state: sanitize(JSON.parse(raw)), warning: null }
  } catch {
    snapshot = {
      state: initialState(),
      warning: "저장된 기록을 읽지 못했습니다. 새로 시작합니다.",
    }
  }
}

function getSnapshot() {
  ensureLoaded()
  return snapshot
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function dispatch(action: Action) {
  ensureLoaded()
  const next = reduce(snapshot.state, action)
  if (next === snapshot.state) return
  const warning = persist(next)
  snapshot = { state: next, warning }
  emit()
}

export function useMokjikimi() {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT)
}
