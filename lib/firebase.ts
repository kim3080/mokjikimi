import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import { browserLocalPersistence, getAuth, setPersistence, type Auth } from "firebase/auth"
import { getFirestore, type Firestore } from "firebase/firestore"
import { firebaseWebConfig, type FirebaseWebConfig } from "@/lib/firebase-public"

let config: FirebaseWebConfig | null = firebaseWebConfig({
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
})
let app: FirebaseApp | null = null
let ready: Promise<boolean> | null = null

export function isFirebaseConfigured() {
  return config != null
}

function pageAuthDomain(fallback: string) {
  if (typeof window === "undefined") return fallback
  // Firebase는 로그인 도우미를 항상 https로 엽니다. http 개발 서버에 같은 주소를 넣으면 연결이 끊깁니다.
  if (window.location.protocol !== "https:") return fallback
  return window.location.host
}

function firebaseApp() {
  if (!config) {
    throw new Error("Firebase 설정값이 없습니다.")
  }
  if (!app) {
    const options = {
      apiKey: config.apiKey,
      authDomain: pageAuthDomain(config.authDomain),
      projectId: config.projectId,
      appId: config.appId,
      ...(config.storageBucket ? { storageBucket: config.storageBucket } : {}),
      ...(config.messagingSenderId ? { messagingSenderId: config.messagingSenderId } : {}),
    }
    app = getApps().find((item) => item.name === "mokjikimi") ?? initializeApp(options, "mokjikimi")
  }
  return app
}

export function ensureFirebase() {
  if (config) return Promise.resolve(true)
  if (!ready) {
    ready = (async () => {
      if (typeof window === "undefined") return false
      try {
        const response = await fetch("/api/firebase-config")
        if (!response.ok) return false
        const body = (await response.json()) as { enabled?: boolean } & FirebaseWebConfig
        if (!body.enabled) return false
        const next = firebaseWebConfig({
          FIREBASE_WEB_API_KEY: body.apiKey,
          FIREBASE_AUTH_DOMAIN: body.authDomain,
          FIREBASE_PROJECT_ID: body.projectId,
          FIREBASE_APP_ID: body.appId,
          FIREBASE_STORAGE_BUCKET: body.storageBucket,
          FIREBASE_MESSAGING_SENDER_ID: body.messagingSenderId,
        })
        if (!next) return false
        config = next
        return true
      } catch {
        return false
      }
    })()
  }
  return ready
}

let persistenceReady: Promise<void> | null = null

export function getFirebaseAuth(): Auth {
  const auth = getAuth(firebaseApp())
  if (typeof window !== "undefined" && !persistenceReady) {
    persistenceReady = setPersistence(auth, browserLocalPersistence).then(() => undefined)
  }
  return auth
}

export function waitForAuthPersistence() {
  getFirebaseAuth()
  return persistenceReady ?? Promise.resolve()
}

export function getDb(): Firestore {
  return getFirestore(firebaseApp())
}
