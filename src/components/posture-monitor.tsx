"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { localFeedback } from "@/lib/feedback"
import { seoulDate } from "@/lib/mokjikimi"
import {
  judge,
  median,
  nextHold,
  readPose,
  shouldCapture,
  type LiveStatus,
  type Persona,
  type Point,
  type Sensitivity,
} from "@/lib/posture"
import { dispatchPosture, usePosture } from "@/lib/posture-store"
import { saveShot } from "@/lib/shots"

const COPY: Record<LiveStatus | "calibrating" | "idle", string> = {
  idle: "카메라를 켜면 이 브라우저에서 어깨와 귀를 봅니다.",
  calibrating: "바른 자세로 정면을 봐 주세요.",
  absent: "상반신이 보이게 앉아 주세요.",
  good: "목이 안정적입니다.",
  watch: "고개가 앞으로 기울기 시작합니다.",
  turtle: "거북목으로 보입니다.",
  slouch: "어깨와 허리가 무너졌습니다.",
}

type Phase = "idle" | "loading" | "live" | "error"

export function PostureMonitor() {
  const { state } = usePosture()
  const stateRef = useRef(state)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stopRef = useRef<(() => void) | null>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [error, setError] = useState<string | null>(null)
  const [live, setLive] = useState<LiveStatus | "calibrating">("absent")
  const [hold, setHold] = useState(0)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    return () => stopRef.current?.()
  }, [])

  async function start() {
    const video = videoRef.current
    if (!video) return
    setPhase("loading")
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
        audio: false,
      })
      video.srcObject = stream
      await video.play()
      const { PoseLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision")
      const fileset = await FilesetResolver.forVisionTasks("/mediapipe/wasm")
      const options = {
        baseOptions: { modelAssetPath: "/models/pose_landmarker_lite.task" },
        runningMode: "VIDEO" as const,
        numPoses: 1,
      }
      let landmarker
      try {
        landmarker = await PoseLandmarker.createFromOptions(fileset, {
          ...options,
          baseOptions: { ...options.baseOptions, delegate: "GPU" },
        })
      } catch {
        landmarker = await PoseLandmarker.createFromOptions(fileset, {
          ...options,
          baseOptions: { ...options.baseOptions, delegate: "CPU" },
        })
      }
      setPhase("live")
      let raf = 0
      let lastVideoTime = -1
      let reading = readPose(null)
      let points: Point[] | null = null
      let holdState: { status: string; since: number | null; elapsed: number } = {
        status: "good",
        since: null,
        elapsed: 0,
      }
      let lastCaptureAt: number | null = null
      let capturing = false
      const samples: { neck: number; torso: number | null }[] = []
      let uprightMs = 0

      const draw = () => {
        const canvas = canvasRef.current
        if (!canvas) return
        const width = video.clientWidth
        const height = video.clientHeight
        if (!width || !height) return
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx || !points) return
        ctx.clearRect(0, 0, width, height)
        ctx.strokeStyle = "rgba(255,255,255,0.92)"
        ctx.lineWidth = 3
        for (const [a, b] of [
          [7, 8],
          [11, 12],
          [11, 23],
          [12, 24],
          [23, 24],
        ]) {
          const start = points[a]
          const end = points[b]
          if (!start || !end || (start.visibility ?? 0) < 0.5 || (end.visibility ?? 0) < 0.5) continue
          ctx.beginPath()
          ctx.moveTo(start.x * width, start.y * height)
          ctx.lineTo(end.x * width, end.y * height)
          ctx.stroke()
        }
      }

      const loop = () => {
        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime
          const result = landmarker.detectForVideo(video, performance.now())
          points = result.landmarks?.[0] ?? null
          reading = readPose(points)
          draw()
        }
        raf = window.requestAnimationFrame(loop)
      }
      raf = window.requestAnimationFrame(loop)

      const timer = window.setInterval(() => {
        const now = Date.now()
        const settings = stateRef.current
        if (!reading.visible || reading.neckRatio == null || reading.shoulderTilt == null) {
          setLive("absent")
          setHold(0)
          holdState = { status: "absent", since: null, elapsed: 0 }
          return
        }
        if (!settings.baseline) {
          samples.push({ neck: reading.neckRatio, torso: reading.torsoRatio })
          setLive("calibrating")
          if (samples.length >= 12) {
            const torsos = samples.map((sample) => sample.torso).filter((value): value is number => value != null)
            dispatchPosture({
              type: "setBaseline",
              baseline: {
                neckRatio: median(samples.map((sample) => sample.neck)),
                torsoRatio: torsos.length ? median(torsos) : null,
              },
            })
          }
          return
        }
        const status = judge(
          { neckRatio: reading.neckRatio, torsoRatio: reading.torsoRatio, shoulderTilt: reading.shoulderTilt },
          settings.baseline,
          settings.sensitivity,
        )
        const bad = status === "turtle" || status === "slouch"
        holdState = nextHold(holdState, status, now, bad)
        setLive(status)
        setHold(bad ? Math.min(1, holdState.elapsed / (settings.holdSeconds * 1000)) : 0)
        if (status === "good") uprightMs += 250
        if (uprightMs >= 5000) {
          dispatchPosture({ type: "addUpright", date: seoulDate(now), seconds: Math.round(uprightMs / 1000) })
          uprightMs = 0
        }
        if (!bad || capturing || !shouldCapture(holdState.elapsed, settings.holdSeconds, lastCaptureAt, now)) return
        capturing = true
        lastCaptureAt = now
        void freeze(video, status, settings.persona, now).finally(() => {
          capturing = false
        })
      }, 250)

      const stopLoop = () => {
        window.cancelAnimationFrame(raf)
        window.clearInterval(timer)
        landmarker.close()
        const stream = video.srcObject
        if (stream instanceof MediaStream) stream.getTracks().forEach((track) => track.stop())
        video.srcObject = null
        if (stopRef.current === stopLoop) stopRef.current = null
      }
      stopRef.current = stopLoop
    } catch {
      setPhase("error")
      setError("카메라에 연결하지 못했습니다. 브라우저에서 카메라 권한을 허용해 주세요.")
    }
  }

  function stop() {
    stopRef.current?.()
    setPhase("idle")
    setLive("absent")
    setHold(0)
  }

  const tone = live === "good" ? "text-primary" : live === "watch" || live === "calibrating" ? "text-foreground" : "text-destructive"

  return (
    <section className="flex flex-col gap-4" data-testid="posture-monitor">
      <header>
        <p className="text-sm text-muted-foreground">3–6주차</p>
        <h1 className="font-heading mt-1 text-3xl font-semibold">실시간 자세</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          웹캠 영상은 서버로 보내지 않습니다. 나쁜 자세가 이어지면 이 기기에 사진을 남기고, 짧은 피드백을 붙입니다.
        </p>
      </header>
      <div className="relative overflow-hidden rounded-3xl bg-zinc-950">
        <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full -scale-x-100 object-cover" />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 -scale-x-100" />
        {phase !== "live" ? (
          <div className="absolute inset-0 grid place-items-center bg-zinc-950/80 px-6 text-center text-sm text-zinc-100">
            {phase === "loading" ? "모델을 준비하고 있습니다." : error ?? COPY.idle}
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {phase === "live" ? (
          <Button type="button" variant="outline" onClick={stop}>
            카메라 끄기
          </Button>
        ) : (
          <Button type="button" data-testid="posture-start" disabled={phase === "loading"} onClick={() => void start()}>
            카메라 켜기
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => dispatchPosture({ type: "setBaseline", baseline: null })}
        >
          기준 다시 잡기
        </Button>
      </div>
      <p className={`text-sm font-medium ${tone}`} data-testid="posture-status">
        {phase === "live" ? COPY[live] : COPY.idle}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-all" style={{ width: `${Math.round(hold * 100)}%` }} />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">피드백 목소리</legend>
        <div className="mt-2 flex gap-2">
          {(
            [
              ["kind", "힐러"],
              ["strict", "팩폭"],
            ] as const
          ).map(([persona, label]) => (
            <Button
              key={persona}
              type="button"
              variant={state.persona === persona ? "default" : "outline"}
              aria-pressed={state.persona === persona}
              onClick={() => dispatchPosture({ type: "setPersona", persona })}
            >
              {label}
            </Button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium">민감도</legend>
        <div className="mt-2 flex gap-2">
          {(
            [
              ["easy", "느슨"],
              ["normal", "보통"],
              ["strict", "예민"],
            ] as const
          ).map(([sensitivity, label]) => (
            <Button
              key={sensitivity}
              type="button"
              variant={state.sensitivity === sensitivity ? "default" : "outline"}
              aria-pressed={state.sensitivity === sensitivity}
              onClick={() => dispatchPosture({ type: "setSensitivity", sensitivity: sensitivity as Sensitivity })}
            >
              {label}
            </Button>
          ))}
        </div>
      </fieldset>
    </section>
  )
}

async function freeze(video: HTMLVideoElement, status: "turtle" | "slouch", persona: Persona, now: number) {
  const width = 480
  const height = Math.round((video.videoHeight / Math.max(video.videoWidth, 1)) * width) || 360
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  ctx.translate(width, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video, 0, 0, width, height)
  const image = canvas.toDataURL("image/jpeg", 0.72)
  let message = localFeedback(persona, status, now)
  let source: "local" | "openai" = "local"
  try {
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ persona, status, seed: now }),
    })
    if (response.ok) {
      const body = (await response.json()) as { message?: string; source?: string }
      if (body.message) {
        message = body.message
        source = body.source === "openai" ? "openai" : "local"
      }
    }
  } catch {
    source = "local"
  }
  const id = crypto.randomUUID()
  await saveShot(id, image).catch(() => undefined)
  dispatchPosture({
    type: "addCapture",
    capture: { id, at: now, date: seoulDate(now), status, persona, source, message },
  })
}
