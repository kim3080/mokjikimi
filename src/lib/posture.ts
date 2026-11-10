import { WEEKDAYS, weekDates } from "@/lib/mokjikimi"

export type Point = { x: number; y: number; visibility?: number }

export type PoseReading = {
  visible: boolean
  neckRatio: number | null
  torsoRatio: number | null
  shoulderTilt: number | null
}

export type Baseline = { neckRatio: number; torsoRatio: number | null }
export type Sensitivity = "easy" | "normal" | "strict"
export type Persona = "strict" | "kind"
export type HoldSeconds = 5 | 8 | 12
export type BadStatus = "turtle" | "slouch"
export type LiveStatus = "absent" | "good" | "watch" | BadStatus

export type Capture = {
  id: string
  at: number
  date: string
  status: BadStatus
  persona: Persona
  source: "local" | "openai"
  message: string
}

export type DayStat = { collapses: number; uprightSeconds: number }

export type PostureState = {
  persona: Persona
  sensitivity: Sensitivity
  holdSeconds: HoldSeconds
  baseline: Baseline | null
  days: Record<string, DayStat>
  captures: Capture[]
}

export type PostureAction =
  | { type: "setPersona"; persona: Persona }
  | { type: "setSensitivity"; sensitivity: Sensitivity }
  | { type: "setHold"; holdSeconds: HoldSeconds }
  | { type: "setBaseline"; baseline: Baseline | null }
  | { type: "addUpright"; date: string; seconds: number }
  | { type: "addCapture"; capture: Capture }
  | { type: "deleteCapture"; id: string }

const EAR_L = 7
const EAR_R = 8
const SHOULDER_L = 11
const SHOULDER_R = 12
const HIP_L = 23
const HIP_R = 24
const MIN_VIS = 0.5
const CAP = 12

const DROP: Record<Sensitivity, number> = { easy: 0.22, normal: 0.15, strict: 0.09 }

export function initialPosture(): PostureState {
  return {
    persona: "kind",
    sensitivity: "normal",
    holdSeconds: 8,
    baseline: null,
    days: {},
    captures: [],
  }
}

function seen(point: Point | undefined) {
  return point != null && (point.visibility ?? 0) >= MIN_VIS
}

export function readPose(landmarks: Point[] | null | undefined): PoseReading {
  const empty: PoseReading = { visible: false, neckRatio: null, torsoRatio: null, shoulderTilt: null }
  if (!landmarks || landmarks.length < 25) return empty
  const leftEar = landmarks[EAR_L]
  const rightEar = landmarks[EAR_R]
  const leftShoulder = landmarks[SHOULDER_L]
  const rightShoulder = landmarks[SHOULDER_R]
  if (!seen(leftEar) || !seen(rightEar) || !seen(leftShoulder) || !seen(rightShoulder)) return empty
  const shoulderWidth = Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y)
  if (shoulderWidth < 0.05) return empty
  const earY = (leftEar.y + rightEar.y) / 2
  const shoulderY = (leftShoulder.y + rightShoulder.y) / 2
  const neckRatio = (shoulderY - earY) / shoulderWidth
  const leftHip = landmarks[HIP_L]
  const rightHip = landmarks[HIP_R]
  const torsoRatio =
    seen(leftHip) && seen(rightHip) ? ((leftHip.y + rightHip.y) / 2 - shoulderY) / shoulderWidth : null
  const shoulderTilt = Math.abs(leftShoulder.y - rightShoulder.y) / shoulderWidth
  return { visible: true, neckRatio, torsoRatio, shoulderTilt }
}

export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length === 0) return 0
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function judge(
  reading: { neckRatio: number; torsoRatio: number | null; shoulderTilt: number },
  baseline: Baseline,
  sensitivity: Sensitivity,
): Exclude<LiveStatus, "absent"> {
  const drop = DROP[sensitivity]
  const neckLine = baseline.neckRatio * (1 - drop)
  const neckWatch = baseline.neckRatio * (1 - drop / 2)
  if (reading.neckRatio < neckLine) return "turtle"
  if (
    baseline.torsoRatio != null &&
    reading.torsoRatio != null &&
    reading.torsoRatio < baseline.torsoRatio * (1 - drop)
  ) {
    return "slouch"
  }
  if (reading.shoulderTilt > 0.18) return "slouch"
  if (reading.neckRatio < neckWatch) return "watch"
  return "good"
}

export function nextHold(
  prev: { status: string; since: number | null },
  status: string,
  now: number,
  bad: boolean,
) {
  if (!bad) return { status, since: null as number | null, elapsed: 0 }
  const since = prev.since == null || prev.status !== status ? now : prev.since
  return { status, since, elapsed: now - since }
}

export function shouldCapture(elapsedMs: number, holdSeconds: number, lastCaptureAt: number | null, now: number) {
  if (elapsedMs < holdSeconds * 1000) return false
  if (lastCaptureAt != null && now - lastCaptureAt < 45_000) return false
  return true
}

export function dayScore(collapses: number) {
  return Math.max(0, 100 - collapses * 8)
}

export function weekChart(today: string, days: Record<string, DayStat>) {
  return weekDates(today).map((date, index) => {
    const stat = days[date]
    return {
      date,
      label: WEEKDAYS[index],
      tracked: stat != null,
      collapses: stat?.collapses ?? 0,
      uprightSeconds: stat?.uprightSeconds ?? 0,
      score: stat ? dayScore(stat.collapses) : 0,
    }
  })
}

function isPersona(value: unknown): value is Persona {
  return value === "strict" || value === "kind"
}
function isSensitivity(value: unknown): value is Sensitivity {
  return value === "easy" || value === "normal" || value === "strict"
}
function isHold(value: unknown): value is HoldSeconds {
  return value === 5 || value === 8 || value === 12
}

export function sanitizePosture(raw: unknown): PostureState {
  const base = initialPosture()
  if (!raw || typeof raw !== "object") return base
  const value = raw as Partial<PostureState>
  const baseline = value.baseline
  const days: Record<string, DayStat> = {}
  if (value.days && typeof value.days === "object") {
    for (const [date, stat] of Object.entries(value.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !stat) continue
      const collapses = Number(stat.collapses)
      const uprightSeconds = Number(stat.uprightSeconds)
      if (!Number.isFinite(collapses) || !Number.isFinite(uprightSeconds)) continue
      days[date] = {
        collapses: Math.max(0, Math.min(200, Math.round(collapses))),
        uprightSeconds: Math.max(0, Math.min(86_400, Math.round(uprightSeconds))),
      }
    }
  }
  const captures: Capture[] = []
  if (Array.isArray(value.captures)) {
    for (const item of value.captures) {
      if (!item || typeof item !== "object") continue
      const row = item as Capture
      if (row.status !== "turtle" && row.status !== "slouch") continue
      if (!isPersona(row.persona)) continue
      if (typeof row.id !== "string" || typeof row.message !== "string") continue
      captures.push({
        id: row.id.slice(0, 40),
        at: Number.isFinite(row.at) ? row.at : 0,
        date: typeof row.date === "string" ? row.date : "",
        status: row.status,
        persona: row.persona,
        source: row.source === "openai" ? "openai" : "local",
        message: row.message.slice(0, 160),
      })
      if (captures.length >= CAP) break
    }
  }
  return {
    persona: isPersona(value.persona) ? value.persona : base.persona,
    sensitivity: isSensitivity(value.sensitivity) ? value.sensitivity : base.sensitivity,
    holdSeconds: isHold(value.holdSeconds) ? value.holdSeconds : base.holdSeconds,
    baseline:
      baseline && typeof baseline.neckRatio === "number" && Number.isFinite(baseline.neckRatio)
        ? {
            neckRatio: baseline.neckRatio,
            torsoRatio: typeof baseline.torsoRatio === "number" ? baseline.torsoRatio : null,
          }
        : null,
    days,
    captures,
  }
}

export function reducePosture(state: PostureState, action: PostureAction): PostureState {
  switch (action.type) {
    case "setPersona":
      return state.persona === action.persona ? state : { ...state, persona: action.persona }
    case "setSensitivity":
      return state.sensitivity === action.sensitivity ? state : { ...state, sensitivity: action.sensitivity }
    case "setHold":
      return state.holdSeconds === action.holdSeconds ? state : { ...state, holdSeconds: action.holdSeconds }
    case "setBaseline":
      return state.baseline === action.baseline ? state : { ...state, baseline: action.baseline }
    case "addUpright": {
      if (action.seconds <= 0) return state
      const prev = state.days[action.date] ?? { collapses: 0, uprightSeconds: 0 }
      return {
        ...state,
        days: {
          ...state.days,
          [action.date]: { ...prev, uprightSeconds: prev.uprightSeconds + Math.round(action.seconds) },
        },
      }
    }
    case "addCapture": {
      const prev = state.days[action.capture.date] ?? { collapses: 0, uprightSeconds: 0 }
      return {
        ...state,
        days: {
          ...state.days,
          [action.capture.date]: { ...prev, collapses: prev.collapses + 1 },
        },
        captures: [action.capture, ...state.captures].slice(0, CAP),
      }
    }
    case "deleteCapture":
      return { ...state, captures: state.captures.filter((item) => item.id !== action.id) }
    default:
      return state
  }
}
