"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { NeckFigure } from "@/components/neck-figure"
import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { formatClock, PAIN_LABELS, ROUTINE, type PainLevel } from "@/lib/mokjikimi"
import { chime } from "@/lib/sound"
import { dispatch, useMokjikimi } from "@/lib/store"

export function RoutinePlayer() {
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const [leftMs, setLeftMs] = useState(ROUTINE[0].seconds * 1000)
  const [running, setRunning] = useState(false)
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const { state } = useMokjikimi()
  const indexRef = useRef(0)
  const sound = state.profile.sound

  useEffect(() => {
    if (!running || endsAt == null) return
    const id = window.setInterval(() => {
      const left = endsAt - Date.now()
      if (left > 0) {
        setLeftMs(left)
        return
      }
      const next = indexRef.current + 1
      if (next >= ROUTINE.length) {
        setRunning(false)
        setEndsAt(null)
        setLeftMs(0)
        setDone(true)
        if (sound) chime()
        return
      }
      indexRef.current = next
      const ms = ROUTINE[next].seconds * 1000
      setIndex(next)
      setLeftMs(ms)
      setEndsAt(Date.now() + ms)
    }, 100)
    return () => window.clearInterval(id)
  }, [running, endsAt, sound])

  const step = ROUTINE[index]
  const progress = Math.round((index / ROUTINE.length) * 100)

  function start() {
    const ms = leftMs > 0 ? leftMs : step.seconds * 1000
    setLeftMs(ms)
    setEndsAt(Date.now() + ms)
    setRunning(true)
  }

  function pause() {
    if (endsAt != null) setLeftMs(Math.max(0, endsAt - Date.now()))
    setEndsAt(null)
    setRunning(false)
  }

  function skip() {
    const next = index + 1
    if (next >= ROUTINE.length) {
      setRunning(false)
      setEndsAt(null)
      setDone(true)
      if (sound) chime()
      return
    }
    indexRef.current = next
    const ms = ROUTINE[next].seconds * 1000
    setIndex(next)
    setLeftMs(ms)
    setEndsAt(running ? Date.now() + ms : null)
  }

  function save(pain: PainLevel | null, now: number) {
    dispatch({ type: "logRoutine", pain, now })
    toast.success("3분 루틴을 기록했습니다. 타이머도 다시 비웠습니다.")
    router.push("/")
  }

  if (done) {
    return (
      <section className="mx-auto flex max-w-lg flex-col gap-5">
        <header>
          <p className="text-sm text-muted-foreground">루틴 완료</p>
          <h1 className="font-heading mt-1 text-3xl font-semibold">목을 한 번 풀어 두었습니다</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            지금 목 상태를 고르면 오늘 기록에 남습니다. 통증 없이 넘겨도 됩니다.
          </p>
        </header>
        <div className="flex flex-wrap gap-2" role="group" aria-label="목 컨디션">
          {PAIN_LABELS.map((label, pain) => (
              <Button
                key={label}
                type="button"
                variant="outline"
                className="h-11! px-4"
                onClick={() => save(pain as PainLevel, Date.now())}
              >
              {label}
            </Button>
          ))}
        </div>
        <Button type="button" className="h-12! text-base" data-testid="routine-save" onClick={() => save(null, Date.now())}>
          통증 없이 기록
        </Button>
      </section>
    )
  }

  return (
    <section className="mx-auto flex max-w-lg flex-col gap-5">
      <header>
        <p className="text-sm text-muted-foreground">3분 목 루틴 · {index + 1} / {ROUTINE.length}</p>
        <h1 className="font-heading mt-1 text-3xl font-semibold">{step.title}</h1>
      </header>
      <div className="flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-foreground/10">
        <NeckFigure pose={step.pose} />
        <div>
          <p className="font-heading text-5xl font-semibold tabular-nums" data-testid="routine-clock">
            {formatClock(leftMs)}
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.cue}</p>
        </div>
      </div>
      <Progress value={progress}>
        <ProgressLabel>진행 {progress}%</ProgressLabel>
        <ProgressValue />
      </Progress>
      <div className="flex flex-wrap gap-2">
        {running ? (
          <Button type="button" className="h-12! px-5 text-base" onClick={pause}>
            잠시 멈춤
          </Button>
        ) : (
          <Button type="button" className="h-12! px-5 text-base" data-testid="routine-start" onClick={start}>
            {leftMs < step.seconds * 1000 ? "이어서" : "이 동작 시작"}
          </Button>
        )}
        <Button type="button" variant="outline" className="h-12! px-5" onClick={skip}>
          다음 동작
        </Button>
      </div>
      <p className="text-sm leading-6 text-muted-foreground">
        저림이 팔로 퍼지거나 통증이 날카로워지면 동작을 멈추세요. 이 루틴은 습관용이며 치료를 대신하지 않습니다.
      </p>
    </section>
  )
}
