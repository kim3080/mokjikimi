import { connection } from "next/server"
import { firebaseWebConfig } from "@/lib/firebase-public"

export async function GET() {
  await connection()
  const config = firebaseWebConfig(process.env)
  if (!config) return Response.json({ enabled: false })
  return Response.json({ enabled: true, ...config })
}
