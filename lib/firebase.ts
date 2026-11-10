import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app"
import { getAuth, type Auth } from "firebase/auth"
import { getFirestore, type Firestore } from "firebase/firestore"
import { firebaseWebConfig, type FirebaseWebConfig } from "@/lib/firebase-public"

let config: FirebaseWebConfig | null = firebaseWebConfig(process.env)
let app: FirebaseApp | null = null
let ready: Promise<boolean> | null = null

export function isFirebaseConfigured() {
  return config != null
}

function firebaseApp() {
  if (!config) {
    throw new Error("Firebase 설정값이 없습니다.")
  }
  if (!app) {
    app = getApps().length
      ? getApp()
      : initializeApp({
          apiKey: config.apiKey,
          authDomain: config.authDomain,
          projectId: config.projectId,
          appId: config.appId,
          ...(config.storageBucket ? { storageBucket: config.storageBucket } : {}),
          ...(config.messagingSenderId ? { messagingSenderId: config.messagingSenderId } : {}),
        })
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

export function getFirebaseAuth(): Auth {
  return getAuth(firebaseApp())
}

export function getDb(): Firestore {
  return getFirestore(firebaseApp())
}
