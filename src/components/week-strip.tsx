import { WEEKDAYS, todayRoutineCount, weekDates, type Entry } from "@/lib/mokjikimi"
import { cn } from "cn"

export function WeekStrip({ today, entries }: { today: string; entries: Entry[] }) {
  const dates = weekDates(today)
  return (
    <section className="rounded-3xl bg-card p-4 ring-1 ring-foreground/10" data-testid="week-strip">
      <h2 className="font-heading text-lg font-semibold">7주차 · 이번 주</h2>
      <ol className="mt-3 grid grid-cols-7 gap-1 text-center">
        {dates.map((date, index) => {
          const count = todayRoutineCount(entries, date)
          const isToday = date === today
          return (
            <li key={date}>
              <p className="text-[11px] text-muted-foreground">{WEEKDAYS[index]}</p>
              <p
                className={cn(
                  "mx-auto mt-1 grid size-8 place-items-center rounded-full text-xs font-medium",
                  count > 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  isToday && count === 0 && "ring-2 ring-primary",
                )}
              >
                <span className="sr-only">
                  {date} {count > 0 ? `루틴 ${count}회` : "루틴 없음"}
                </span>
                <span aria-hidden="true">{count > 0 ? count : ""}</span>
              </p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
