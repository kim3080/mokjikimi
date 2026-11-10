"use client"

import { useEffect, useState, type FormEvent } from "react"
import { emailError, nameError, passwordError } from "@/lib/accounts"
import { firebaseReady, GOOGLE_LOGIN_HINT } from "@/lib/firebase-browser"
import { signIn, signInWithGoogle, signUp } from "@/lib/session"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function LoginScreen() {
  const [mode, setMode] = useState<"in" | "up">("in")
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [google, setGoogle] = useState<"unknown" | "on" | "off">("unknown")

  useEffect(() => {
    let live = true
    void firebaseReady().then((on) => {
      if (live) setGoogle(on ? "on" : "off")
    })
    return () => {
      live = false
    }
  }, [])

  async function continueWithGoogle() {
    setPending(true)
    setError(null)
    const result = await signInWithGoogle()
    setPending(false)
    if (!result.ok) setError(result.error)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const emailIssue = emailError(email)
    const passwordIssue = passwordError(password)
    const nameIssue = mode === "up" ? nameError(name) : null
    const issue = emailIssue ?? passwordIssue ?? nameIssue
    if (issue) {
      setError(issue)
      return
    }
    setPending(true)
    setError(null)
    const result =
      mode === "up"
        ? await signUp({ email, name, password })
        : await signIn({ email, password })
    setPending(false)
    if (!result.ok) setError(result.error)
  }

  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-10">
      <p className="font-heading text-3xl font-semibold tracking-tight">목지킴이</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        이메일로 들어온 뒤에 오늘 타이머와 기록이 열립니다. 계정은 이 브라우저에만 남고, 비밀번호는 해시로 저장됩니다.
      </p>
      <form onSubmit={submit} className="mt-6 rounded-3xl bg-card p-5 ring-1 ring-foreground/10">
        <Button
          type="button"
          variant="outline"
          className="h-11! w-full"
          disabled={pending}
          data-testid="login-google"
          onClick={() => void continueWithGoogle()}
        >
          {GOOGLE_LOGIN_HINT} 으로 계속
        </Button>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {google === "on"
            ? `${GOOGLE_LOGIN_HINT} 으로 들어가면 기록이 Firestore에 저장됩니다.`
            : `Firebase 프로젝트 계정은 ${GOOGLE_LOGIN_HINT} 입니다. 설정 전에는 이메일로 들어갑니다.`}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={mode === "in" ? "default" : "outline"}
            aria-pressed={mode === "in"}
            onClick={() => {
              setMode("in")
              setError(null)
            }}
          >
            로그인
          </Button>
          <Button
            type="button"
            variant={mode === "up" ? "default" : "outline"}
            aria-pressed={mode === "up"}
            data-testid="login-mode"
            onClick={() => {
              setMode("up")
              setError(null)
            }}
          >
            회원가입
          </Button>
        </div>
        <label className="mt-4 block text-sm font-medium" htmlFor="login-email">
          이메일
          <Input
            id="login-email"
            className="mt-2 h-11"
            type="email"
            autoComplete="username"
            value={email}
            data-testid="login-email"
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        {mode === "up" ? (
          <label className="mt-4 block text-sm font-medium" htmlFor="login-name">
            이름
            <Input
              id="login-name"
              className="mt-2 h-11"
              maxLength={12}
              autoComplete="nickname"
              value={name}
              data-testid="login-name"
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        ) : null}
        <label className="mt-4 block text-sm font-medium" htmlFor="login-password">
          비밀번호
          <Input
            id="login-password"
            className="mt-2 h-11"
            type="password"
            autoComplete={mode === "up" ? "new-password" : "current-password"}
            value={password}
            data-testid="login-password"
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? (
          <p className="mt-3 text-sm text-destructive" role="alert" data-testid="login-error">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="mt-5 h-11! w-full" disabled={pending} data-testid="login-submit">
          {pending ? "확인 중" : mode === "up" ? "가입하고 들어가기" : "들어가기"}
        </Button>
      </form>
    </main>
  )
}
