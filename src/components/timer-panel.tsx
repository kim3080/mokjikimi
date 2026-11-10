"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { buttonVariants } from "@/components/ui/button"
import { Button } from "@/components/ui/button"
import {
  BREAK_OPTIONS,
  formatClock,
  timerView,
  type BreakMinutes,
} from "@/lib/mokjikimi"
import { chime, notifyBreak, requestNotifyPermission } from "@/lib/sound"
import { dispatch, useMokjikimi } from "@/lib/store"
import { cn } from "cn"

export function TimerPanel() {
  const { state } = useMokjikimi()
  const [now, setNow] = useState<number | null>(null)
  const view = timerView(state, now ?? 0)

  useEffect(() => {
    const update = () => setNow(Date.now())
    const kick = window.setTimeout(update, 0)
    const id = window.setInterval(update, 250)
    return () => {
      window.clearTimeout(kick)
      window.clearInterval(id)
    }
  }, [])

  useEffect(() => {
    if (!view.due || !state.session.running || state.session.alerted) return
    if (state.profile.sound) {
      chime()
      notifyBreak()
    }
    dispatch({ type: "markAlerted" })
  }, [view.due, state.session.running, state.session.alerted, state.profile.sound])

  const radius = 86
  const circumference = 2 * Math.PI * radius
  const clock = view.due ? formatClock(view.overdue) : formatClock(view.remaining)

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">집중 타이머</p>
          <h2 className="font-heading mt-1 text-2xl font-semibold">
            {view.due ? "목을 풀어줄 시간" : "화면을 보는 시간"}
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">{state.settings.breakMinutes}분 간격</p>
      </div>

      <div className="relative mx-auto mt-6 grid size-56 place-items-center">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full -rotate-90">
          <circle cx="100" cy="100" r={radius} fill="none" stroke="currentColor" strokeWidth="10" className="text-muted" />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - view.progress)}
            className={cn("transition-[stroke-dashoffset] duration-300", view.due ? "text-destructive" : "text-primary")}
          />
        </svg>
        <div className="text-center">
          <p className="font-heading text-5xl font-semibold tabular-nums" data-testid="timer-remaining" role="timer">
            {clock}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {view.due ? "넘긴 시간" : state.session.running ? "남은 시간" : "대기"}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="휴식 간격">
        {BREAK_OPTIONS.map((minutes) => (
          <Button
            key={minutes}
            type="button"
            variant={state.settings.breakMinutes === minutes ? "default" : "outline"}
            onClick={() => dispatch({ type: "setBreak", minutes: minutes as BreakMinutes })}
          >
            {minutes}분
          </Button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {state.session.running ? (
          <Button
            type="button"
            className="h-12! px-5 text-base"
            data-testid="timer-pause"
            onClick={() => dispatch({ type: "pause", now: Date.now() })}
          >
            일시정지
          </Button>
        ) : (
          <Button
            type="button"
            className="h-12! px-5 text-base"
            data-testid="timer-start"
            onClick={() => {
              requestNotifyPermission()
              dispatch({ type: "start", now: Date.now() })
            }}
          >
            시작
          </Button>
        )}
        <Button type="button" variant="outline" className="h-12! px-5" onClick={() => dispatch({ type: "reset" })}>
          리셋
        </Button>
        <Link href="/routine" className={buttonVariants({ variant: "secondary", className: "h-12! px-5 text-base" })}>
          3분 루틴
        </Link>
      </div>

      {view.due ? (
        <p className="mt-4 rounded-2xl bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive" role="status">
          고개가 앞으로 나가기 쉬운 시점입니다. 3분 루틴을 끝내면 타이머가 다시 비워집니다.
        </p>
      ) : (
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          실습을 시작하면 타이머를 켜 두세요. 고른 시간이 지나면 소리와 화면으로 알려 줍니다.
        </p>
      )}
    </section>
  )
}
