import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  addCalendarDays,
  checkResult,
  elapsedMs,
  initialState,
  reduce,
  sanitize,
  seoulDate,
  streak,
  timerView,
  todayRoutineCount,
} from "./mokjikimi.ts"

const NOON_KST = Date.parse("2026-11-10T03:00:00.000Z")
const LATE_KST = Date.parse("2026-11-09T15:30:00.000Z")

describe("seoul calendar", () => {
  it("uses Asia/Seoul for the date key", () => {
    assert.equal(seoulDate(NOON_KST), "2026-11-10")
    assert.equal(seoulDate(LATE_KST), "2026-11-10")
    assert.equal(seoulDate(Date.parse("2026-11-09T14:30:00.000Z")), "2026-11-09")
  })

  it("shifts calendar days without timezone drift", () => {
    assert.equal(addCalendarDays("2026-11-10", -1), "2026-11-09")
    assert.equal(addCalendarDays("2026-03-01", -1), "2026-02-28")
  })
})

describe("timer", () => {
  it("keeps elapsed time across pause and resume", () => {
    let state = reduce(initialState(), { type: "start", now: 1_000 })
    state = reduce(state, { type: "pause", now: 61_000 })
    assert.equal(elapsedMs(state.session, 90_000), 60_000)
    state = reduce(state, { type: "start", now: 90_000 })
    assert.equal(elapsedMs(state.session, 120_000), 90_000)
  })

  it("marks a running session due at the break length", () => {
    const state = reduce(initialState(), { type: "start", now: 0 })
    const view = timerView(state, 50 * 60_000)
    assert.equal(view.due, true)
    assert.equal(view.remaining, 0)
  })

  it("does not treat a fresh session as due", () => {
    assert.equal(timerView(initialState(), NOON_KST).due, false)
  })
})

describe("records", () => {
  it("counts a streak through yesterday when today is still empty", () => {
    let state = initialState()
    state = reduce(state, { type: "logRoutine", pain: 1, now: Date.parse("2026-11-08T03:00:00.000Z") })
    state = reduce(state, { type: "logRoutine", pain: 0, now: Date.parse("2026-11-09T03:00:00.000Z") })
    assert.equal(streak(state.entries, "2026-11-10"), 2)
    assert.equal(todayRoutineCount(state.entries, "2026-11-10"), 0)
  })

  it("resets the focus timer when a routine is logged", () => {
    let state = reduce(initialState(), { type: "start", now: 1_000 })
    state = reduce(state, { type: "logRoutine", pain: null, now: NOON_KST })
    assert.equal(state.session.running, false)
    assert.equal(state.session.accumulatedMs, 0)
    assert.equal(state.entries[0]?.kind, "routine")
    assert.equal(state.entries[0]?.date, "2026-11-10")
  })

  it("rejects an empty note", () => {
    const state = reduce(initialState(), {
      type: "logNote",
      pain: null,
      note: "   ",
      now: NOON_KST,
    })
    assert.equal(state.entries.length, 0)
  })

  it("drops corrupt saved data", () => {
    const state = sanitize({
      settings: { breakMinutes: 40 },
      session: { running: true, startedAt: 0, accumulatedMs: -5, alerted: true },
      entries: [{ id: "ok", date: "2026-11-10", kind: "note", pain: 9, note: "x", checkScore: null, createdAt: 1 }, { id: "" }],
    })
    assert.equal(state.settings.breakMinutes, 40)
    assert.equal(state.session.running, false)
    assert.equal(state.session.accumulatedMs, 0)
    assert.equal(state.entries.length, 1)
    assert.equal(state.entries[0]?.pain, null)
  })
})

describe("check", () => {
  it("labels the middle band as a building load", () => {
    assert.equal(checkResult(3).tone, "watch")
    assert.equal(checkResult(5).tone, "load")
    assert.equal(checkResult(0).tone, "steady")
  })
})
