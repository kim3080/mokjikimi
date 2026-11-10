import type { Metadata } from "next"
import { IBM_Plex_Sans_KR, Noto_Serif_KR } from "next/font/google"
import { AppShell } from "@/components/app-shell"
import "./globals.css"

const sans = IBM_Plex_Sans_KR({
  variable: "--font-ibm",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

const serif = Noto_Serif_KR({
  variable: "--font-serif-kr",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
})

export const metadata: Metadata = {
  title: "목지킴이",
  description: "화면 앞에서 목을 지키는 10주차 루틴. 집중 타이머, 3분 스트레칭, 자가 점검, 하루 기록.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
