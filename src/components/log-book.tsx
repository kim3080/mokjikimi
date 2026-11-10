"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  PAIN_LABELS,
  type Entry,
  type EntryKind,
  type PainLevel,
} from "@/lib/mokjikimi"
import { PainChart } from "@/components/pain-chart"
import { dispatch, useMokjikimi } from "@/lib/store"

const FILTERS = [
  { value: "all", label: "전체" },
  { value: "routine", label: "루틴" },
  { value: "check", label: "점검" },
  { value: "note", label: "메모" },
] as const

type Filter = (typeof FILTERS)[number]["value"]

const KIND_LABEL: Record<EntryKind, string> = {
  routine: "3분 루틴",
  check: "자가 점검",
  note: "메모",
}

export function LogBook() {
  const { state } = useMokjikimi()
  const [filter, setFilter] = useState<Filter>("all")
  const [pain, setPain] = useState<PainLevel | null>(null)
  const [note, setNote] = useState("")
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const visible = state.entries.filter((entry) => filter === "all" || entry.kind === filter)

  function saveNote() {
    if (note.trim().length === 0 && pain == null) {
      toast.error("통증이나 메모 중 하나는 남겨 주세요.")
      return
    }
    dispatch({ type: "logNote", pain, note, now: Date.now() })
    setNote("")
    setPain(null)
    toast.success("오늘 기록을 남겼습니다.")
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <header>
        <p className="text-sm text-muted-foreground">하루 기록</p>
        <h1 className="font-heading mt-1 text-3xl font-semibold">목이 어떻게 지나갔는지</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          루틴과 점검, 직접 적은 메모가 날짜별로 쌓입니다. 이 브라우저를 지우면 기록도 함께 사라집니다.
        </p>
      </header>
      <PainChart />

      <form
        className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10"
        onSubmit={(event) => {
          event.preventDefault()
          saveNote()
        }}
      >
        <p className="text-sm font-medium">지금 목 상태</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PAIN_LABELS.map((label, value) => (
            <Button
              key={label}
              type="button"
              variant={pain === value ? "default" : "outline"}
              aria-pressed={pain === value}
              onClick={() => setPain(value as PainLevel)}
            >
              {label}
            </Button>
          ))}
        </div>
        <label className="mt-4 block text-sm font-medium" htmlFor="neck-note">
          메모
        </label>
        <Textarea
          id="neck-note"
          className="mt-2 min-h-24"
          maxLength={200}
          value={note}
          placeholder="예: 노트북을 책 두 권 위에 올리니 당김이 줄었다."
          onChange={(event) => setNote(event.target.value)}
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">{note.trim().length}/200</p>
          <Button type="submit" data-testid="log-save">
            기록 남기기
          </Button>
        </div>
      </form>

      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <TabsList>
          {FILTERS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border px-5 py-10 text-center text-sm leading-6 text-muted-foreground" data-testid="log-empty">
          {state.entries.length === 0
            ? "아직 기록이 없습니다. 3분 루틴을 한 번 끝내면 오늘이 첫 줄이 됩니다."
            : "이 종류는 아직 없습니다."}
        </p>
      ) : (
        <ol className="flex flex-col gap-6" data-testid="log-list">
          {group(visible).map(([date, entries]) => (
            <li key={date}>
              <h2 className="text-sm font-medium text-muted-foreground">{formatDate(date)}</h2>
              <ul className="mt-2 flex flex-col gap-2">
                {entries.map((entry) => (
                  <EntryRow
                    key={entry.id}
                    entry={entry}
                    pending={pendingDelete === entry.id}
                    onAsk={() => setPendingDelete(entry.id)}
                    onCancel={() => setPendingDelete(null)}
                    onConfirm={() => {
                      dispatch({ type: "delete", id: entry.id })
                      setPendingDelete(null)
                    }}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

function EntryRow({
  entry,
  pending,
  onAsk,
  onCancel,
  onConfirm,
}: {
  entry: Entry
  pending: boolean
  onAsk: () => void
  onCancel: () => void
  onConfirm: () => void
}) {
  const time = new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  }).format(entry.createdAt)

  return (
    <li className="rounded-2xl bg-card px-4 py-3 ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">
            {time} · {KIND_LABEL[entry.kind]}
            {entry.pain != null ? ` · ${PAIN_LABELS[entry.pain]}` : ""}
            {entry.checkScore != null ? ` · ${entry.checkScore}/5` : ""}
          </p>
          {entry.note ? <p className="mt-1 text-sm leading-6">{entry.note}</p> : null}
        </div>
        {pending ? (
          <div className="flex gap-1">
            <Button type="button" size="sm" variant="destructive" onClick={onConfirm}>
              삭제 확인
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
              취소
            </Button>
          </div>
        ) : (
          <Button type="button" size="sm" variant="ghost" onClick={onAsk}>
            삭제
          </Button>
        )}
      </div>
    </li>
  )
}

function group(entries: Entry[]) {
  const map = new Map<string, Entry[]>()
  for (const entry of entries) {
    const list = map.get(entry.date) ?? []
    list.push(entry)
    map.set(entry.date, list)
  }
  return [...map.entries()]
}

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)))
}
