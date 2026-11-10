"use client"

import Link from "next/link"
import { useEffect } from "react"
import { usePathname } from "next/navigation"
import {
  BookOpen,
  ClipboardCheck,
  NotebookPen,
  PersonStanding,
  Settings,
  Timer,
  Video,
} from "lucide-react"
import { LoginScreen } from "@/components/login-screen"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { signOut, useSession, watchGoogleSession } from "@/lib/session"
import { useMokjikimi } from "@/lib/store"
import { cn } from "cn"

const NAV = [
  { href: "/", label: "오늘", icon: Timer },
  { href: "/posture", label: "자세", icon: Video },
  { href: "/routine", label: "루틴", icon: PersonStanding },
  { href: "/check", label: "점검", icon: ClipboardCheck },
  { href: "/log", label: "기록", icon: NotebookPen },
] as const

const SIDE = [...NAV, { href: "/guide", label: "안내", icon: BookOpen }] as const

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const session = useSession()
  const { warning } = useMokjikimi()

  useEffect(() => watchGoogleSession(), [])

  if (!session.ready) {
    return (
      <main className="grid min-h-dvh place-items-center">
        <p className="font-heading text-2xl font-semibold">목지킴이</p>
      </main>
    )
  }

  if (!session.user) {
    return (
      <>
        <LoginScreen />
        <Toaster position="top-center" />
      </>
    )
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
      >
        본문으로
      </a>
      <div className="mx-auto grid min-h-dvh w-full max-w-6xl md:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="hidden border-r border-border/80 px-5 py-8 md:flex md:flex-col">
          <Brand />
          <nav className="mt-10 flex flex-col gap-1" aria-label="주요">
            {SIDE.map((item) => (
              <NavLink key={item.href} {...item} active={pathname === item.href} />
            ))}
          </nav>
          <Link
            href="/me"
            aria-current={pathname === "/me" ? "page" : undefined}
            className={cn(
              "mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
              pathname === "/me" ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-muted",
            )}
          >
            <Settings className="size-4" />
            설정
          </Link>
          <div className="mt-auto pt-8">
            <p className="text-sm font-medium">{session.user.name}</p>
            <p className="mt-1 text-xs text-muted-foreground">{session.user.email}</p>
            {session.user.provider === "google" ? (
              <p className="mt-1 text-xs text-muted-foreground">Google · Firestore</p>
            ) : null}
            <Button type="button" variant="outline" className="mt-3 h-9! w-full" data-testid="logout" onClick={() => void signOut()}>
              로그아웃
            </Button>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              계정과 기록은 이 브라우저에만 남습니다.
            </p>
          </div>
        </aside>
        <div className="flex min-w-0 flex-col">
          <header className="flex items-center justify-between px-4 pt-4 md:hidden">
            <Brand compact />
            <span className="flex items-center gap-2">
              <button type="button" className="text-sm font-medium text-primary" data-testid="logout-mobile" onClick={() => void signOut()}>
                로그아웃
              </button>
              <Link href="/me" className="text-sm font-medium text-primary">
                설정
              </Link>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                10주차
              </span>
            </span>
          </header>
          {warning ? (
            <p className="mx-4 mt-4 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive md:mx-10" role="status">
              {warning}
            </p>
          ) : null}
          <main id="main" className="flex-1 px-4 pb-28 pt-6 md:px-10 md:pb-16 md:pt-8">
            {children}
          </main>
        </div>
      </div>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 backdrop-blur md:hidden"
        aria-label="주요"
      >
        <ul className="mx-auto flex max-w-lg items-stretch justify-between px-1 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1">
          {NAV.map((item) => {
            const active = pathname === item.href
            const Icon = item.icon
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[11px]",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="size-5" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <Toaster position="top-center" />
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="block">
      <p className="font-heading text-2xl font-semibold tracking-tight text-foreground">
        목지킴이
      </p>
      {compact ? null : (
        <p className="mt-1 text-sm text-muted-foreground">화면 앞 목을, 50분마다</p>
      )}
    </Link>
  )
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string
  label: string
  icon: typeof Timer
  active: boolean
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
        active ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-muted",
      )}
    >
      <Icon className="size-4" />
      {label}
    </Link>
  )
}
