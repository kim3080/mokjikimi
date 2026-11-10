"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { GoalCard } from "@/components/goal-card"
import { TimerPanel } from "@/components/timer-panel"
import { WeekStrip } from "@/components/week-strip"
import { buttonVariants } from "@/components/ui/button"
import {
  greeting,
  latestPain,
  PAIN_LABELS,
  profileLabel,
  ROUTINE,
  seoulDate,
  seoulHour,
  streak,
  todayRoutineCount,
} from "@/lib/mokjikimi"
import { useMokjikimi } from "@/lib/store"

function useClock() {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const update = () => setNow(Date.now())
    const kick = window.setTimeout(update, 0)
    const id = window.setInterval(update, 60_000)
    return () => {
      window.clearTimeout(kick)
      window.clearInterval(id)
    }
  }, [])
  return now
}

export function TodayDashboard() {
  const now = useClock()
  const { state } = useMokjikimi()
  const today = now == null ? null : seoulDate(now)
  const routines = today == null ? 0 : todayRoutineCount(state.entries, today)
  const pain = today == null ? null : latestPain(state.entries, today)
  const days = today == null ? 0 : streak(state.entries, today)
  const dateLabel =
    now == null
      ? "10주차"
      : `${new Intl.DateTimeFormat("ko-KR", {
          month: "long",
          day: "numeric",
          weekday: "long",
          timeZone: "Asia/Seoul",
        }).format(now)} · 10주차`

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{dateLabel}</p>
          {profileLabel(state.profile.name) ? (
            <p className="mt-2 text-sm font-medium">{profileLabel(state.profile.name)} 님</p>
          ) : null}
          <h1 className="font-heading mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            고개 들 시간
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {now == null
              ? "화면 앞에서 목을 50분마다 한 번 풀어 주세요."
              : greeting(seoulHour(now))}{" "}
            이번 주는 타이머, 3분 루틴, 자가 점검, 기록을 한 흐름으로 잇습니다.
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <TimerPanel />
        <div className="grid gap-4">
          {today ? <WeekStrip today={today} entries={state.entries} /> : null}
          <GoalCard
            count={routines}
            goal={state.profile.dailyGoal}
            screenHours={state.profile.screenHours}
            ready={today != null}
          />
          {state.favorites.length > 0 ? (
            <p className="text-sm leading-6 text-muted-foreground">
              즐겨 둔 동작:{" "}
              {state.favorites
                .map((id) => ROUTINE.find((step) => step.id === id)?.title)
                .filter(Boolean)
                .join(", ")}
              .{" "}
              <Link href="/routine#moves" className="font-medium text-primary">
                동작 카드
              </Link>
            </p>
          ) : null}
          <div className="grid grid-cols-3 gap-3">
            <Stat label="오늘 루틴" value={`${routines}회`} />
            <Stat label="목 컨디션" value={pain == null ? "미기록" : PAIN_LABELS[pain]} />
            <Stat label="연속" value={`${days}일`} />
          </div>
          <section className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="font-heading text-lg font-semibold">10주차 기능</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <Feature href="/posture" title="실시간 자세" detail="웹캠으로 거북목과 무너진 어깨를 봅니다" />
              <Feature href="/routine" title="3분 목 루틴" detail="턱 당기기부터 먼 곳 보기까지 8동작" />
              <Feature href="/check" title="거북목 자가 점검" detail="다섯 문항으로 오늘의 부담을 가늠" />
              <Feature href="/log" title="하루 기록" detail="통증과 메모를 이 브라우저에 보관" />
              <Feature href="/guide" title="자세 안내" detail="모니터 높이, 50분 규칙, 멈춤 기준" />
            </ul>
          </section>
          <Link href="/check" className={buttonVariants({ variant: "secondary", className: "h-11! justify-start px-4" })}>
            오늘 목 상태 점검하기
          </Link>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card px-3 py-3 ring-1 ring-foreground/10">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="font-heading mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

function Feature({ href, title, detail }: { href: string; title: string; detail: string }) {
  return (
    <li>
      <Link href={href} className="block rounded-2xl px-3 py-2 hover:bg-muted">
        <span className="font-medium">{title}</span>
        <span className="mt-0.5 block text-muted-foreground">{detail}</span>
      </Link>
    </li>
  )
}
