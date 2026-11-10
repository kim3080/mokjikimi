export type FirebaseWebConfig = {
  apiKey: string
  authDomain: string
  projectId: string
  appId: string
}

export function firebaseWebConfig(env: Record<string, string | undefined>): FirebaseWebConfig | null {
  const apiKey = env.FIREBASE_WEB_API_KEY?.trim()
  const authDomain = env.FIREBASE_AUTH_DOMAIN?.trim()
  const projectId = env.FIREBASE_PROJECT_ID?.trim()
  const appId = env.FIREBASE_APP_ID?.trim()
  if (!apiKey || !authDomain || !projectId || !appId) return null
  return { apiKey, authDomain, projectId, appId }
}
