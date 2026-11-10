"use client"

import { Button } from "@/components/ui/button"
import { DESK } from "@/lib/mokjikimi"
import { dispatch, useMokjikimi } from "@/lib/store"

export function DeskCheck() {
  const { state } = useMokjikimi()
  const done = state.desk.length

  return (
    <section id="desk" className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10" data-testid="desk-check">
      <p className="text-sm text-muted-foreground">3주차</p>
      <h2 className="font-heading mt-1 text-xl font-semibold">지금 책상</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        맞춰 둔 항목은 이 브라우저에 남습니다. {done} / {DESK.length}
      </p>
      <ul className="mt-4 flex flex-col gap-3">
        {DESK.map((item) => {
          const on = state.desk.includes(item.id)
          return (
            <li key={item.id} className="rounded-2xl bg-background px-3 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.detail}</p>
                </div>
                <Button
                  type="button"
                  variant={on ? "default" : "outline"}
                  aria-pressed={on}
                  data-testid={`desk-${item.id}`}
                  onClick={() => dispatch({ type: "toggleDesk", id: item.id })}
                >
                  {on ? "맞춤" : "아직"}
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
