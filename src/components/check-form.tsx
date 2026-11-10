"use client"

import { useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button"
import { CHECKS, checkResult } from "@/lib/mokjikimi"
import { dispatch } from "@/lib/store"
import { cn } from "cn"

export function CheckForm() {
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => CHECKS.map(() => null))
  const [savedScore, setSavedScore] = useState<number | null>(null)
  const ready = answers.every((answer) => answer != null)
  const score = answers.filter(Boolean).length
  const result = savedScore == null ? null : checkResult(savedScore)

  function choose(index: number, value: boolean) {
    setAnswers((current) => current.map((answer, item) => (item === index ? value : answer)))
  }

  function save() {
    if (!ready) return
    dispatch({ type: "logCheck", score, now: Date.now() })
    setSavedScore(score)
    toast.success("점검 결과를 기록했습니다.")
  }

  if (result && savedScore != null) {
    return (
      <section className="mx-auto flex max-w-lg flex-col gap-5">
        <header>
          <p className="text-sm text-muted-foreground">자가 점검 결과 · {savedScore} / {CHECKS.length}</p>
          <h1 className="font-heading mt-1 text-3xl font-semibold">{result.title}</h1>
        </header>
        <p
          className={cn(
            "rounded-3xl px-5 py-4 text-sm leading-6",
            result.tone === "load" && "bg-destructive/10 text-destructive",
            result.tone === "watch" && "bg-accent text-accent-foreground",
            result.tone === "steady" && "bg-primary/10 text-primary",
          )}
          data-testid="check-result"
        >
          {result.detail}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/routine" className={buttonVariants({ className: "h-12! px-5 text-base" })}>
            3분 루틴으로
          </Link>
          <Button
            type="button"
            variant="outline"
            className="h-12! px-5"
            onClick={() => {
              setSavedScore(null)
              setAnswers(CHECKS.map(() => null))
            }}
          >
            다시 점검
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto flex max-w-lg flex-col gap-5">
      <header>
        <p className="text-sm text-muted-foreground">거북목 자가 점검</p>
        <h1 className="font-heading mt-1 text-3xl font-semibold">오늘 목은 어떤가요</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          해당하는 항목이 많을수록 화면 시간이 목에 실리는 중입니다. 진단이 아니라 오늘의 부담을 가늠하는 질문입니다.
        </p>
      </header>
      <ol className="flex flex-col gap-3">
        {CHECKS.map((item, index) => (
          <li key={item.id} className="rounded-3xl bg-card p-4 ring-1 ring-foreground/10">
            <p className="font-medium">{item.prompt}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.hint}</p>
            <div className="mt-3 flex gap-2">
              <Button
                type="button"
                variant={answers[index] === true ? "default" : "outline"}
                aria-pressed={answers[index] === true}
                onClick={() => choose(index, true)}
              >
                예
              </Button>
              <Button
                type="button"
                variant={answers[index] === false ? "default" : "outline"}
                aria-pressed={answers[index] === false}
                onClick={() => choose(index, false)}
              >
                아니오
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <Button type="button" className="h-12! text-base" data-testid="check-save" disabled={!ready} onClick={save}>
        {ready ? `결과 보기 · ${score}개 해당` : "다섯 문항을 모두 답해주세요"}
      </Button>
    </section>
  )
}
