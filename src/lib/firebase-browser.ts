"use client"

import { getApps, initializeApp } from "firebase/app"
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth"
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore"
import type { PublicUser } from "@/lib/accounts"
import { firebaseWebConfig, type FirebaseWebConfig } from "@/lib/firebase-public"
import { sanitize, type State } from "@/lib/mokjikimi"

export const GOOGLE_LOGIN_HINT = "kim308062@gmail.com"

let config: FirebaseWebConfig | null = null
let starting: Promise<FirebaseWebConfig | null> | null = null

async function appConfig() {
  if (config) return config
  if (!starting) {
    starting = fetch("/api/firebase-config")
      .then(async (response) => {
        if (!response.ok) return null
        const body = (await response.json()) as { enabled?: boolean } & FirebaseWebConfig
        if (!body.enabled) return null
        return firebaseWebConfig({
          FIREBASE_WEB_API_KEY: body.apiKey,
          FIREBASE_AUTH_DOMAIN: body.authDomain,
          FIREBASE_PROJECT_ID: body.projectId,
          FIREBASE_APP_ID: body.appId,
        })
      })
      .catch(() => null)
      .then(async (next) => {
        config = next
        if (next && getApps().length === 0) {
          const app = initializeApp(next)
          await setPersistence(getAuth(app), browserLocalPersistence)
        }
        return next
      })
  }
  return starting
}

function googleUser(user: User): PublicUser {
  const name = (user.displayName || user.email || "사용자").replace(/[\r\n\t]/g, " ").trim()
  return {
    id: user.uid,
    email: user.email ?? "",
    name: name.slice(0, 40) || "사용자",
    provider: "google",
  }
}

export async function firebaseReady() {
  return (await appConfig()) != null
}

export async function googleSignIn(): Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }> {
  const ready = await appConfig()
  if (!ready) {
    return { ok: false, error: "Firebase 연결값이 아직 없습니다. 이메일로 들어갈 수 있습니다." }
  }
  try {
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ login_hint: GOOGLE_LOGIN_HINT })
    const result = await signInWithPopup(getAuth(), provider)
    return { ok: true, user: googleUser(result.user) }
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : ""
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      return { ok: false, error: "Google 로그인을 취소했습니다." }
    }
    if (code === "auth/unauthorized-domain") {
      return { ok: false, error: "이 주소가 Firebase 승인 도메인에 없습니다." }
    }
    return { ok: false, error: "Google 로그인에 연결하지 못했습니다." }
  }
}

export async function googleSignOut() {
  if (getApps().length === 0) return
  await signOut(getAuth())
}

export function watchFirebaseUser(onUser: (user: PublicUser | null) => void) {
  let unsubscribe = () => {}
  let closed = false
  void appConfig().then((ready) => {
    if (!ready || closed) return
    unsubscribe = onAuthStateChanged(getAuth(), (user) => {
      if (!closed) onUser(user ? googleUser(user) : null)
    })
  })
  return () => {
    closed = true
    unsubscribe()
  }
}

export async function pullRemoteState(uid: string): Promise<State | null> {
  if (getApps().length === 0) return null
  const snap = await getDoc(doc(getFirestore(), "users", uid))
  if (!snap.exists()) return null
  const data = snap.data()
  if (!data || data.state == null) return null
  return sanitize(data.state)
}

export async function pushRemoteState(uid: string, state: State) {
  if (getApps().length === 0) return
  await setDoc(
    doc(getFirestore(), "users", uid),
    { state, updatedAt: Date.now() },
    { merge: true },
  )
}
