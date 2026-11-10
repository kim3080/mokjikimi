"use client"

import { useEffect, useState } from "react"
import { latestPain, PAIN_LABELS, seoulDate, WEEKDAYS, weekDates } from "@/lib/mokjikimi"
import { useMokjikimi } from "@/lib/store"

export function PainChart() {
  const [today, setToday] = useState<string | null>(null)
  const { state } = useMokjikimi()

  useEffect(() => {
    const update = () => setToday(seoulDate(Date.now()))
    const kick = window.setTimeout(update, 0)
    return () => window.clearTimeout(kick)
  }, [])

  const dates = today == null ? [] : weekDates(today)

  return (
    <section id="pain" className="rounded-3xl bg-card p-4 ring-1 ring-foreground/10" data-testid="pain-chart">
      <h2 className="font-heading text-lg font-semibold">6주차 · 이번 주 통증</h2>
      <p className="mt-1 text-sm text-muted-foreground">기록에 남긴 목 상태만 막대로 모읍니다.</p>
      <ol className="mt-4 grid grid-cols-7 items-end gap-2">
        {dates.map((date, index) => {
          const pain = latestPain(state.entries, date)
          const height = pain == null ? 8 : 12 + pain * 16
          return (
            <li key={date} className="flex flex-col items-center gap-1">
              <div
                className={pain == null ? "w-full rounded-full bg-muted" : "w-full rounded-full bg-primary"}
                style={{ height }}
                title={pain == null ? "기록 없음" : PAIN_LABELS[pain]}
              />
              <span className="text-[11px] text-muted-foreground">{WEEKDAYS[index]}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
