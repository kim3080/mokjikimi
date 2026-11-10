"use client"

import { goalStatus, type ScreenHours } from "@/lib/mokjikimi"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

export function GoalCard({
  count,
  goal,
  screenHours,
  ready,
}: {
  count: number
  goal: number
  screenHours: ScreenHours
  ready: boolean
}) {
  const status = goalStatus(ready ? count : 0, goal)
  return (
    <section className="rounded-3xl bg-card p-4 ring-1 ring-foreground/10" data-testid="goal-card">
      <h2 className="font-heading text-lg font-semibold">8주차 · 오늘 목표</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {ready ? `3분 루틴 ${status.count} / ${status.goal}회` : `하루 ${status.goal}회`}
      </p>
      {ready ? (
        <Progress className="mt-3" value={Math.round(status.ratio * 100)}>
          <ProgressLabel>{status.met ? "오늘 목표를 채웠습니다." : "진행"}</ProgressLabel>
          <ProgressValue />
        </Progress>
      ) : null}
      {screenHours >= 6 ? (
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          화면 시간을 {screenHours === 8 ? "8시간 이상" : "6시간"}으로 적어 두었습니다.
        </p>
      ) : null}
    </section>
  )
}
