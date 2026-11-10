export type FirebaseWebConfig = {
  apiKey: string
  authDomain: string
  projectId: string
  appId: string
  storageBucket?: string
  messagingSenderId?: string
}

function pick(env: Record<string, string | undefined>, names: string[]) {
  for (const name of names) {
    const value = env[name]?.trim()
    if (value) return value
  }
  return ""
}

export function firebaseWebConfig(env: Record<string, string | undefined>): FirebaseWebConfig | null {
  const apiKey = pick(env, ["FIREBASE_WEB_API_KEY", "NEXT_PUBLIC_FIREBASE_API_KEY"])
  const authDomain = pick(env, ["FIREBASE_AUTH_DOMAIN", "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"])
  const projectId = pick(env, ["FIREBASE_PROJECT_ID", "NEXT_PUBLIC_FIREBASE_PROJECT_ID"])
  const appId = pick(env, ["FIREBASE_APP_ID", "NEXT_PUBLIC_FIREBASE_APP_ID"])
  if (!apiKey || !authDomain || !projectId || !appId) return null
  const storageBucket = pick(env, ["FIREBASE_STORAGE_BUCKET", "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"])
  const messagingSenderId = pick(env, ["FIREBASE_MESSAGING_SENDER_ID", "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"])
  return {
    apiKey,
    authDomain,
    projectId,
    appId,
    ...(storageBucket ? { storageBucket } : {}),
    ...(messagingSenderId ? { messagingSenderId } : {}),
  }
}
