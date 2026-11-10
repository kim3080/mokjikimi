"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { NeckFigure } from "@/components/neck-figure"
import { Button } from "@/components/ui/button"
import { formatClock, ROUTINE } from "@/lib/mokjikimi"
import { dispatch, useMokjikimi } from "@/lib/store"

export function MoveLibrary() {
  const { state } = useMokjikimi()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [leftMs, setLeftMs] = useState(0)
  const [endsAt, setEndsAt] = useState<number | null>(null)

  useEffect(() => {
    if (endsAt == null) return
    const id = window.setInterval(() => {
      const left = endsAt - Date.now()
      if (left > 0) {
        setLeftMs(left)
        return
      }
      setEndsAt(null)
      setLeftMs(0)
      setActiveId(null)
      toast.success("이 동작을 마쳤습니다.")
    }, 100)
    return () => window.clearInterval(id)
  }, [endsAt])

  return (
    <section id="moves" className="flex flex-col gap-4" data-testid="move-library">
      <header>
        <p className="text-sm text-muted-foreground">4주차</p>
        <h2 className="font-heading text-2xl font-semibold">동작 카드</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          한 동작만 따라 할 수 있습니다. 오늘 횟수에는 3분 루틴만 들어갑니다.
        </p>
      </header>
      <ul className="grid gap-3">
        {ROUTINE.map((step) => {
          const favorite = state.favorites.includes(step.id)
          const active = activeId === step.id
          return (
            <li key={step.id} className="rounded-3xl bg-card p-4 ring-1 ring-foreground/10">
              <div className="flex items-start gap-3">
                <NeckFigure pose={step.pose} className="h-20 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{step.title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.cue}</p>
                  <p className="mt-2 text-sm tabular-nums">
                    {active ? formatClock(leftMs) : `${step.seconds}초`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant={favorite ? "default" : "outline"}
                      aria-pressed={favorite}
                      data-testid={`favorite-${step.id}`}
                      onClick={() => dispatch({ type: "toggleFavorite", id: step.id })}
                    >
                      {favorite ? "즐겨찾기 해제" : "즐겨찾기"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        const ms = step.seconds * 1000
                        setActiveId(step.id)
                        setLeftMs(ms)
                        setEndsAt(Date.now() + ms)
                      }}
                    >
                      이 동작만
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
