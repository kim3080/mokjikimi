"use client"

import { useEffect, useState } from "react"
import { MoveLibrary } from "@/components/move-library"
import { RoutinePlayer } from "@/components/routine-player"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function RoutineScreen() {
  const [tab, setTab] = useState<"play" | "moves">("play")

  useEffect(() => {
    const apply = () => {
      if (window.location.hash === "#moves") setTab("moves")
    }
    const kick = window.setTimeout(apply, 0)
    window.addEventListener("hashchange", apply)
    return () => {
      window.clearTimeout(kick)
      window.removeEventListener("hashchange", apply)
    }
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <Tabs value={tab} onValueChange={(value) => setTab(value as "play" | "moves")}>
        <TabsList>
          <TabsTrigger value="play">3분 루틴</TabsTrigger>
          <TabsTrigger value="moves">동작 카드</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === "play" ? <RoutinePlayer /> : <MoveLibrary />}
    </div>
  )
}
