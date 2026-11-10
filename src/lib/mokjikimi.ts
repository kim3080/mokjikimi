export const BREAK_OPTIONS = [25, 40, 50, 60] as const
export type BreakMinutes = (typeof BREAK_OPTIONS)[number]

export const PAIN_LABELS = ["없음", "약간", "뻐근", "당김", "아픔"] as const
export type PainLevel = 0 | 1 | 2 | 3 | 4

export const CHECKS = [
  {
    id: "monitor",
    prompt: "모니터 윗선이 눈보다 높게 있나요?",
    hint: "노트북을 책상 위에만 두면 화면이 아래로 기울어집니다.",
  },
  {
    id: "duration",
    prompt: "쉬지 않고 50분 넘게 화면을 보나요?",
    hint: "실습이나 과제가 한 번에 이어질 때를 기준으로 답하세요.",
  },
  {
    id: "ear",
    prompt: "귀 끝이 어깨보다 앞에 있나요?",
    hint: "옆모습에서 귀가 어깨선보다 앞이면 고개가 나와 있는 자세입니다.",
  },
  {
    id: "ache",
    prompt: "오후가 되면 목 뒤나 어깨가 당기나요?",
    hint: "아침에 없던 당김이 생겼는지를 보세요.",
  },
  {
    id: "skip",
    prompt: "스트레칭 없이 화면만 보는 날이 잦나요?",
    hint: "이번 주를 기준으로 답하면 됩니다.",
  },
] as const

export const ROUTINE = [
  {
    id: "tuck",
    title: "턱 당기기",
    cue: "시선은 정면. 턱을 뒤로 밀어 목 뒤를 길게 만듭니다. 숨은 편하게.",
    seconds: 30,
    pose: "tuck",
  },
  {
    id: "tilt-left",
    title: "고개 기울이기 · 왼쪽",
    cue: "오른쪽 어깨는 내리고, 왼쪽 귀를 왼쪽 어깨 쪽으로 천천히 보냅니다.",
    seconds: 20,
    pose: "left",
  },
  {
    id: "tilt-right",
    title: "고개 기울이기 · 오른쪽",
    cue: "왼쪽 어깨는 내리고, 오른쪽 귀를 오른쪽 어깨 쪽으로 보냅니다.",
    seconds: 20,
    pose: "right",
  },
  {
    id: "turn-left",
    title: "고개 돌리기 · 왼쪽",
    cue: "어깨는 정면으로 두고 턱만 왼쪽 어깨를 보게 돌립니다.",
    seconds: 20,
    pose: "turn-left",
  },
  {
    id: "turn-right",
    title: "고개 돌리기 · 오른쪽",
    cue: "어깨는 정면으로 두고 턱만 오른쪽 어깨를 보게 돌립니다.",
    seconds: 20,
    pose: "turn-right",
  },
  {
    id: "shrug",
    title: "어깨 올렸다 내리기",
    cue: "숨을 마시며 어깨를 귀 쪽으로 올렸다가, 내쉬며 멀리 떨어뜨립니다.",
    seconds: 25,
    pose: "shrug",
  },
  {
    id: "open",
    title: "가슴 열기",
    cue: "양손을 깍지 끼고 등 뒤에서 어깨뼈를 모읍니다. 턱은 당긴 채.",
    seconds: 25,
    pose: "open",
  },
  {
    id: "gaze",
    title: "먼 곳 보기",
    cue: "창밖이나 6미터 밖을 바라봅니다. 눈을 깜빡이고 어깨 힘을 뺍니다.",
    seconds: 20,
    pose: "gaze",
  },
] as const

export type Pose = (typeof ROUTINE)[number]["pose"]
export type EntryKind = "routine" | "check" | "note"

export type Entry = {
  id: string
  date: string
  kind: EntryKind
  pain: PainLevel | null
  note: string
  checkScore: number | null
  createdAt: number
}

export type Session = {
  running: boolean
  startedAt: number | null
  accumulatedMs: number
  alerted: boolean
}

export type Settings = {
  breakMinutes: BreakMinutes
}

export const GOAL_OPTIONS = [1, 2, 3] as const
export type DailyGoal = (typeof GOAL_OPTIONS)[number]
export const SCREEN_OPTIONS = [2, 4, 6, 8] as const
export type ScreenHours = (typeof SCREEN_OPTIONS)[number]
export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"] as const

export const DESK = [
  {
    id: "screen",
    title: "화면 윗선이 눈높이에 있다",
    detail: "노트북은 받침대 위에 두고, 눈은 화면 상단을 살짝 내려다봅니다.",
  },
  {
    id: "reach",
    title: "화면까지 한 팔 거리다",
    detail: "주먹을 쥐고 팔을 뻗으면 화면 앞에 닿는 거리입니다.",
  },
  {
    id: "back",
    title: "등이 등받이에 닿는다",
    detail: "어깨뼈를 등받이에 붙이고 턱은 살짝 당깁니다.",
  },
  {
    id: "feet",
    title: "발바닥이 바닥에 닿는다",
    detail: "발이 뜨면 의자를 낮추거나 발받침을 둡니다.",
  },
  {
    id: "wrist",
    title: "손목이 꺾이지 않는다",
    detail: "키보드와 마우스는 팔꿈치 높이에 맞춥니다.",
  },
] as const

export type DeskId = (typeof DESK)[number]["id"]

export type Profile = {
  name: string
  dailyGoal: DailyGoal
  screenHours: ScreenHours
  sound: boolean
}

export type State = {
  settings: Settings
  session: Session
  profile: Profile
  favorites: string[]
  desk: DeskId[]
  entries: Entry[]
}

export type Action =
  | { type: "start"; now: number }
  | { type: "pause"; now: number }
  | { type: "reset" }
  | { type: "setBreak"; minutes: BreakMinutes }
  | { type: "markAlerted" }
  | { type: "logRoutine"; pain: PainLevel | null; now: number }
  | { type: "logCheck"; score: number; now: number }
  | { type: "logNote"; pain: PainLevel | null; note: string; now: number }
  | { type: "delete"; id: string }
  | { type: "setProfile"; profile: Partial<Profile> }
  | { type: "toggleFavorite"; id: string }
  | { type: "toggleDesk"; id: string }

const ENTRY_CAP = 200
const NOTE_CAP = 200
const MIN_STARTED_AT = Date.parse("2024-01-01T00:00:00Z")

export function initialState(): State {
  return {
    settings: { breakMinutes: 50 },
    session: {
      running: false,
      startedAt: null,
      accumulatedMs: 0,
      alerted: false,
    },
    entries: [],
    profile: { name: "", dailyGoal: 2, screenHours: 4, sound: true },
    favorites: [],
    desk: [],
  }
}

export function seoulDate(now: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

export function seoulHour(now: number): number {
  const hour = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    hour: "numeric",
    hourCycle: "h23",
  })
    .formatToParts(now)
    .find((part) => part.type === "hour")?.value
  return Number(hour ?? 0)
}

export function addCalendarDays(iso: string, delta: number): string {
  const [year, month, day] = iso.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + delta))
  return date.toISOString().slice(0, 10)
}

export function elapsedMs(session: Session, now: number): number {
  const live =
    session.running && session.startedAt != null
      ? Math.max(0, now - session.startedAt)
      : 0
  return session.accumulatedMs + live
}

export function timerView(state: State, now: number) {
  const total = state.settings.breakMinutes * 60_000
  const elapsed = elapsedMs(state.session, now)
  const remaining = Math.max(0, total - elapsed)
  const overdue = Math.max(0, elapsed - total)
  const started = elapsed > 0 || state.session.running
  return {
    total,
    elapsed,
    remaining,
    overdue,
    due: started && elapsed >= total,
    progress: total === 0 ? 0 : Math.min(1, elapsed / total),
  }
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, "0")}`
}

export function todayRoutineCount(entries: Entry[], date: string): number {
  return entries.filter((entry) => entry.kind === "routine" && entry.date === date)
    .length
}

export function latestPain(entries: Entry[], date: string): PainLevel | null {
  const found = entries.find(
    (entry) => entry.date === date && entry.pain != null,
  )
  return found?.pain ?? null
}

export function weekDates(today: string): string[] {
  const [year, month, day] = today.split("-").map(Number)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday
  return Array.from({ length: 7 }, (_, index) => addCalendarDays(today, mondayOffset + index))
}

export function goalStatus(count: number, goal: number) {
  const safeGoal = goal < 1 ? 1 : goal
  return {
    count,
    goal: safeGoal,
    met: count >= safeGoal,
    ratio: Math.min(1, count / safeGoal),
  }
}

export function profileLabel(name: string): string {
  return name.trim()
}

export function streak(entries: Entry[], today: string): number {
  const days = new Set(
    entries.filter((entry) => entry.kind === "routine").map((entry) => entry.date),
  )
  let cursor = days.has(today) ? today : addCalendarDays(today, -1)
  let count = 0
  while (days.has(cursor)) {
    count += 1
    cursor = addCalendarDays(cursor, -1)
  }
  return count
}

export function checkResult(score: number): {
  title: string
  detail: string
  tone: "steady" | "watch" | "load"
} {
  const safe = Math.max(0, Math.min(CHECKS.length, Math.round(score)))
  if (safe <= 1) {
    return {
      title: "비교적 안정",
      detail:
        "지금 습관은 버틸 만합니다. 집중 타이머를 켜 두고, 알림이 오면 3분 루틴만 지키면 됩니다.",
      tone: "steady",
    }
  }
  if (safe <= 3) {
    return {
      title: "부담이 쌓이는 중",
      detail:
        "목으로 가는 시간이 길어지고 있습니다. 오늘은 루틴을 작업 사이에 두 번 나누고, 화면 윗선을 눈높이로 맞추세요.",
      tone: "watch",
    }
  }
  return {
    title: "목을 먼저 쉬게",
    detail:
      "화면이 고개를 앞으로 밀고 있습니다. 모니터를 올리고 50분마다 루틴을 고정하세요. 저림이 팔로 퍼지거나 통증이 남으면 운동을 멈추고 진료를 우선하세요.",
    tone: "load",
  }
}

export function greeting(hour: number): string {
  if (hour < 11) return "아침 자세가 오늘 목을 결정합니다."
  if (hour < 17) return "오후 목은 이미 앞으로 나와 있기 쉽습니다."
  if (hour < 22) return "실습이 길어질수록 귀는 어깨 앞으로 갑니다."
  return "늦은 작업이라면, 타이머만이라도 켜 두세요."
}

function isPain(value: unknown): value is PainLevel {
  return value === 0 || value === 1 || value === 2 || value === 3 || value === 4
}

function isKind(value: unknown): value is EntryKind {
  return value === "routine" || value === "check" || value === "note"
}

function sanitizeEntry(value: unknown): Entry | null {
  if (!value || typeof value !== "object") return null
  const raw = value as Partial<Entry>
  if (typeof raw.id !== "string" || raw.id.length === 0 || raw.id.length > 80) {
    return null
  }
  if (typeof raw.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) {
    return null
  }
  if (!isKind(raw.kind)) return null
  if (typeof raw.createdAt !== "number" || !Number.isFinite(raw.createdAt)) {
    return null
  }
  const pain = raw.pain == null ? null : isPain(raw.pain) ? raw.pain : null
  const checkScore =
    typeof raw.checkScore === "number" &&
    raw.checkScore >= 0 &&
    raw.checkScore <= CHECKS.length
      ? Math.round(raw.checkScore)
      : null
  const note = typeof raw.note === "string" ? raw.note.slice(0, NOTE_CAP) : ""
  return {
    id: raw.id,
    date: raw.date,
    kind: raw.kind,
    pain,
    note,
    checkScore,
    createdAt: raw.createdAt,
  }
}

export function sanitize(input: unknown): State {
  const base = initialState()
  if (!input || typeof input !== "object") return base
  const raw = input as {
    settings?: { breakMinutes?: unknown }
    session?: Partial<Session>
    entries?: unknown
    profile?: Partial<Profile>
    favorites?: unknown
    desk?: unknown
  }
  const routineIds = new Set<string>(ROUTINE.map((step) => step.id))
  const deskIds = new Set<string>(DESK.map((item) => item.id))
  const profile = sanitizeProfile(raw.profile)
  const favorites = Array.isArray(raw.favorites)
    ? raw.favorites.filter((id): id is string => typeof id === "string" && routineIds.has(id))
    : []
  const desk = Array.isArray(raw.desk)
    ? raw.desk.filter((id): id is DeskId => typeof id === "string" && deskIds.has(id))
    : []
  const minutes = raw.settings?.breakMinutes
  const breakMinutes = BREAK_OPTIONS.includes(minutes as BreakMinutes)
    ? (minutes as BreakMinutes)
    : 50
  const startedAt =
    typeof raw.session?.startedAt === "number" &&
    raw.session.startedAt >= MIN_STARTED_AT
      ? raw.session.startedAt
      : null
  const accumulatedMs =
    typeof raw.session?.accumulatedMs === "number" &&
    Number.isFinite(raw.session.accumulatedMs) &&
    raw.session.accumulatedMs >= 0
      ? Math.min(raw.session.accumulatedMs, 12 * 60 * 60_000)
      : 0
  const entries = Array.isArray(raw.entries)
    ? raw.entries.flatMap((entry) => {
        const safe = sanitizeEntry(entry)
        return safe ? [safe] : []
      }).slice(0, ENTRY_CAP)
    : []
  return {
    settings: { breakMinutes },
    session: {
      running: Boolean(raw.session?.running && startedAt),
      startedAt,
      accumulatedMs,
      alerted: Boolean(raw.session?.alerted),
    },
    profile,
    favorites: [...new Set(favorites)],
    desk: [...new Set(desk)],
    entries,
  }
}

function clipName(value: string): string {
  return value.replace(/[\r\n\t]/g, " ").slice(0, 12)
}

function isGoal(value: unknown): value is DailyGoal {
  return value === 1 || value === 2 || value === 3
}

function isHours(value: unknown): value is ScreenHours {
  return value === 2 || value === 4 || value === 6 || value === 8
}

function sanitizeProfile(input: Partial<Profile> | undefined): Profile {
  const base = initialState().profile
  if (!input) return base
  return {
    name: typeof input.name === "string" ? clipName(input.name) : base.name,
    dailyGoal: isGoal(input.dailyGoal) ? input.dailyGoal : base.dailyGoal,
    screenHours: isHours(input.screenHours) ? input.screenHours : base.screenHours,
    sound: typeof input.sound === "boolean" ? input.sound : base.sound,
  }
}

function sameProfile(left: Profile, right: Profile): boolean {
  return (
    left.name === right.name &&
    left.dailyGoal === right.dailyGoal &&
    left.screenHours === right.screenHours &&
    left.sound === right.sound
  )
}

function createId(now: number): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `entry-${now}-${Math.random().toString(16).slice(2)}`
}

function pushEntry(state: State, entry: Entry): State {
  return {
    ...state,
    entries: [entry, ...state.entries].slice(0, ENTRY_CAP),
  }
}

export function reduce(state: State, action: Action): State {
  switch (action.type) {
    case "start": {
      if (state.session.running) return state
      return {
        ...state,
        session: {
          ...state.session,
          running: true,
          startedAt: action.now,
        },
      }
    }
    case "pause": {
      if (!state.session.running || state.session.startedAt == null) return state
      return {
        ...state,
        session: {
          ...state.session,
          running: false,
          startedAt: null,
          accumulatedMs:
            state.session.accumulatedMs +
            Math.max(0, action.now - state.session.startedAt),
        },
      }
    }
    case "reset": {
      return {
        ...state,
        session: {
          running: false,
          startedAt: null,
          accumulatedMs: 0,
          alerted: false,
        },
      }
    }
    case "setBreak": {
      if (!BREAK_OPTIONS.includes(action.minutes)) return state
      if (state.settings.breakMinutes === action.minutes) return state
      return {
        ...state,
        settings: { breakMinutes: action.minutes },
        session: { ...state.session, alerted: false },
      }
    }
    case "markAlerted": {
      if (state.session.alerted) return state
      return { ...state, session: { ...state.session, alerted: true } }
    }
    case "logRoutine": {
      const entry: Entry = {
        id: createId(action.now),
        date: seoulDate(action.now),
        kind: "routine",
        pain: action.pain,
        note: "",
        checkScore: null,
        createdAt: action.now,
      }
      return {
        ...pushEntry(state, entry),
        session: {
          running: false,
          startedAt: null,
          accumulatedMs: 0,
          alerted: false,
        },
      }
    }
    case "logCheck": {
      const score = Math.max(0, Math.min(CHECKS.length, Math.round(action.score)))
      const entry: Entry = {
        id: createId(action.now),
        date: seoulDate(action.now),
        kind: "check",
        pain: null,
        note: "",
        checkScore: score,
        createdAt: action.now,
      }
      return pushEntry(state, entry)
    }
    case "logNote": {
      const note = action.note.trim().slice(0, NOTE_CAP)
      if (note.length === 0 && action.pain == null) return state
      const entry: Entry = {
        id: createId(action.now),
        date: seoulDate(action.now),
        kind: "note",
        pain: action.pain,
        note,
        checkScore: null,
        createdAt: action.now,
      }
      return pushEntry(state, entry)
    }
    case "delete": {
      if (!state.entries.some((entry) => entry.id === action.id)) return state
      return {
        ...state,
        entries: state.entries.filter((entry) => entry.id !== action.id),
      }
    }
    case "setProfile": {
      const next = { ...state.profile }
      if (typeof action.profile.name === "string") next.name = clipName(action.profile.name)
      if (isGoal(action.profile.dailyGoal)) next.dailyGoal = action.profile.dailyGoal
      if (isHours(action.profile.screenHours)) next.screenHours = action.profile.screenHours
      if (typeof action.profile.sound === "boolean") next.sound = action.profile.sound
      if (sameProfile(next, state.profile)) return state
      return { ...state, profile: next }
    }
    case "toggleFavorite": {
      const known = ROUTINE.some((step) => step.id === action.id)
      if (!known) return state
      const has = state.favorites.includes(action.id)
      return {
        ...state,
        favorites: has
          ? state.favorites.filter((id) => id !== action.id)
          : [...state.favorites, action.id],
      }
    }
    case "toggleDesk": {
      const known = DESK.some((item) => item.id === action.id)
      if (!known) return state
      const has = state.desk.includes(action.id as DeskId)
      return {
        ...state,
        desk: has
          ? state.desk.filter((id) => id !== action.id)
          : [...state.desk, action.id as DeskId],
      }
    }
    default:
      return state
  }
}
