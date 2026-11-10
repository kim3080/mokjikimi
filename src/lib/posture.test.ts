import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { localFeedback } from "./feedback.ts"
import {
  dayScore,
  initialPosture,
  judge,
  median,
  nextHold,
  readPose,
  reducePosture,
  sanitizePosture,
  shouldCapture,
  weekChart,
  type Point,
} from "./posture.ts"

function pose(points: Record<number, Point>): Point[] {
  const landmarks = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }))
  for (const [index, point] of Object.entries(points)) landmarks[Number(index)] = point
  return landmarks
}

const upright = pose({
  7: { x: 0.42, y: 0.36, visibility: 1 },
  8: { x: 0.58, y: 0.36, visibility: 1 },
  11: { x: 0.34, y: 0.62, visibility: 1 },
  12: { x: 0.66, y: 0.62, visibility: 1 },
  23: { x: 0.4, y: 0.92, visibility: 1 },
  24: { x: 0.6, y: 0.92, visibility: 1 },
})

describe("pose reading", () => {
  it("measures a visible upright sitting pose", () => {
    const reading = readPose(upright)
    assert.equal(reading.visible, true)
    assert.ok(reading.neckRatio != null && reading.neckRatio > 0.7)
    assert.ok(reading.torsoRatio != null && reading.torsoRatio > 0.8)
  })

  it("hides the reading when the ears are missing", () => {
    const hidden = pose({
      11: { x: 0.34, y: 0.62, visibility: 1 },
      12: { x: 0.66, y: 0.62, visibility: 1 },
    })
    assert.equal(readPose(hidden).visible, false)
  })
})

describe("judgement", () => {
  const baseline = { neckRatio: 0.8, torsoRatio: 1.1 }

  it("calls a shortened neck a turtle neck", () => {
    assert.equal(judge({ neckRatio: 0.6, torsoRatio: 1.1, shoulderTilt: 0.02 }, baseline, "normal"), "turtle")
  })

  it("warns before the neck crosses the line", () => {
    assert.equal(judge({ neckRatio: 0.7, torsoRatio: 1.1, shoulderTilt: 0.02 }, baseline, "normal"), "watch")
  })

  it("calls a collapsed torso a slouch", () => {
    assert.equal(judge({ neckRatio: 0.8, torsoRatio: 0.8, shoulderTilt: 0.02 }, baseline, "normal"), "slouch")
  })

  it("waits out the hold and then allows one capture", () => {
    const waiting = nextHold({ status: "good", since: null }, "turtle", 1_000, true)
    assert.equal(waiting.elapsed, 0)
    const held = nextHold(waiting, "turtle", 9_000, true)
    assert.equal(shouldCapture(held.elapsed, 8, null, 9_000), true)
    assert.equal(shouldCapture(held.elapsed, 8, 8_000, 9_000), false)
  })
})

describe("posture log", () => {
  it("lowers the daily score as collapses stack", () => {
    assert.equal(dayScore(0), 100)
    assert.equal(dayScore(3), 76)
    assert.equal(dayScore(20), 0)
  })

  it("stores a capture and a Monday-start week bar", () => {
    const next = reducePosture(initialPosture(), {
      type: "addCapture",
      capture: {
        id: "c1",
        at: 1,
        date: "2026-11-10",
        status: "turtle",
        persona: "kind",
        source: "local",
        message: "목이 앞으로 나왔어요.",
      },
    })
    assert.equal(next.days["2026-11-10"].collapses, 1)
    const bars = weekChart("2026-11-10", next.days)
    assert.deepEqual(
      bars.map((bar) => bar.date),
      ["2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14", "2026-11-15"],
    )
    assert.equal(bars[1].score, 92)
    assert.equal(bars[0].tracked, false)
  })

  it("fills missing fields from an older save", () => {
    const state = sanitizePosture({ persona: "nope", captures: [] })
    assert.equal(state.persona, "kind")
    assert.equal(state.holdSeconds, 8)
  })

  it("keeps the two voices distinct", () => {
    assert.notEqual(localFeedback("strict", "turtle", 0), localFeedback("kind", "turtle", 0))
    assert.match(localFeedback("strict", "slouch", 1), /어깨|허리/)
  })

  it("takes the middle of an even sample", () => {
    assert.equal(median([0.4, 0.8, 0.6, 1]), 0.7)
  })
})
