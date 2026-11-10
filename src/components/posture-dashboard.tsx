/* eslint-disable @next/next/no-img-element */
"use client"

import { useEffect, useState } from "react"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { seoulDate } from "@/lib/mokjikimi"
import { dayScore, weekChart, type Capture } from "@/lib/posture"
import { dispatchPosture, usePosture } from "@/lib/posture-store"
import { loadShot } from "@/lib/shots"

const STATUS_LABEL = { turtle: "거북목", slouch: "무너진 자세" }

export function PostureDashboard() {
  const { state } = usePosture()
  const [today, setToday] = useState<string | null>(null)

  useEffect(() => {
    const update = () => setToday(seoulDate(Date.now()))
    update()
    const id = window.setInterval(update, 60_000)
    return () => window.clearInterval(id)
  }, [])

  const bars = today ? weekChart(today, state.days) : []
  const tracked = bars.some((bar) => bar.tracked)
  const todayStat = today ? state.days[today] : undefined

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10" data-testid="posture-dashboard">
      <p className="text-sm text-muted-foreground">7–8주차</p>
      <h2 className="font-heading mt-1 text-xl font-semibold">이번 주 자세 점수</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {todayStat
          ? `오늘 ${dayScore(todayStat.collapses)}점, 무너진 순간 ${todayStat.collapses}번.`
          : "나쁜 자세가 이어지면 점수가 내려갑니다. 한 번에 8점입니다."}
      </p>
      {tracked ? (
        <div className="mt-4 h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bars}>
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} hide />
              <Tooltip
                formatter={(value, _name, item) => {
                  const trackedDay = Boolean(item.payload.tracked)
                  return [trackedDay ? `${value}점` : "기록 없음", "자세 점수"]
                }}
              />
              <Bar dataKey="score" fill="#1f6b57" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">아직 이번 주 기록이 없습니다.</p>
      )}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {state.captures.length === 0 ? (
          <li className="text-sm text-muted-foreground">나쁜 자세가 몇 초 이어지면 이 자리에 남습니다.</li>
        ) : (
          state.captures.map((capture) => <Shot key={capture.id} capture={capture} />)
        )}
      </ul>
    </section>
  )
}

function Shot({ capture }: { capture: Capture }) {
  const [src, setSrc] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    void loadShot(capture.id).then((url) => {
      if (live) setSrc(url)
    })
    return () => {
      live = false
    }
  }, [capture.id])

  return (
    <li className="overflow-hidden rounded-2xl bg-muted/40">
      {src ? (
        <img src={src} alt="자세가 무너진 순간" className="aspect-video w-full object-cover" />
      ) : (
        <div className="aspect-video bg-muted" />
      )}
      <div className="flex items-start justify-between gap-3 p-3">
        <div>
          <p className="text-sm font-medium">{STATUS_LABEL[capture.status]}</p>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">{capture.message}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="shrink-0"
          onClick={() => dispatchPosture({ type: "deleteCapture", id: capture.id })}
        >
          삭제
        </Button>
      </div>
    </li>
  )
}
