"use client"

import { pullRemoteState, pushRemoteState } from "@/lib/firebase-browser"
import type { State } from "@/lib/mokjikimi"
import { currentProvider, currentUserId } from "@/lib/session"

let timer: number | null = null
let last = ""
let warned = false
const jobs = new Map<string, Promise<void>>()

export function rememberSynced(state: State) {
  last = JSON.stringify(state)
}

export function clearCloudUser(uid: string) {
  jobs.delete(uid)
  last = ""
}

function warnOnce(message: string) {
  if (warned) return
  warned = true
  void import("@/lib/store").then(({ noteWarning }) => noteWarning(message))
}

export function scheduleCloudPush(state: State) {
  if (typeof window === "undefined" || currentProvider() !== "google") return
  const uid = currentUserId()
  if (!uid) return
  const json = JSON.stringify(state)
  if (json === last) return
  if (timer != null) window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    timer = null
    const id = currentUserId()
    if (!id || currentProvider() !== "google") return
    void pushRemoteState(id, state)
      .then(() => {
        last = json
      })
      .catch(() => {
        warnOnce("Firestore에 기록을 올리지 못했습니다. 로그인과 보안 규칙을 확인해 주세요.")
      })
  }, 600)
}

export function hydrateCloud(uid: string) {
  const existing = jobs.get(uid)
  if (existing) return existing
  const job = (async () => {
    const { currentState, replaceSavedState } = await import("@/lib/store")
    const remote = await pullRemoteState(uid)
    if (currentUserId() !== uid) return
    if (remote) {
      rememberSynced(remote)
      replaceSavedState(remote)
      return
    }
    const local = currentState()
    await pushRemoteState(uid, local)
    rememberSynced(local)
  })().catch(() => {
    jobs.delete(uid)
    warnOnce("Firestore에서 기록을 불러오지 못했습니다. 이 브라우저 기록을 사용합니다.")
  })
  jobs.set(uid, job)
  return job
}
