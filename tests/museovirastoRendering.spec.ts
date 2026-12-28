import { expect, test } from "@playwright/test"
import { MuseovirastoRendering } from "../src/map/layer/museovirastoRendering"

function setup(zoom = 4) {
  let redraws = 0
  let id = 0
  const frames = new Map<number, FrameRequestCallback>()
  const timers = new Map<number, { delay: number; run: () => void }>()
  const rendering = new MuseovirastoRendering(() => redraws++, {
    requestAnimationFrame(callback) {
      frames.set(++id, callback)
      return id
    },
    cancelAnimationFrame(key) {
      frames.delete(key)
    },
    setTimeout(callback, delay = 0) {
      if (typeof callback !== "function") throw new Error("Expected callback")
      timers.set(++id, { delay, run: () => callback() })
      return id
    },
    clearTimeout(key) {
      if (key !== undefined) timers.delete(key)
    }
  })
  rendering.setZoom(zoom)
  function frame() {
    for (const [key, callback] of [...frames]) {
      frames.delete(key)
      callback(0)
    }
  }
  function runTimers(delay: number) {
    for (const [key, timer] of [...timers]) {
      if (timer.delay !== delay) continue
      timers.delete(key)
      timer.run()
    }
  }
  function point(id: number | string | undefined) {
    return rendering.shouldRenderPoint({ getId: () => id })
  }
  function measure(count: number) {
    rendering.beginMeasurement()
    for (let i = 1; i <= count; i++) point(i)
    rendering.finishMeasurement()
  }
  return {
    rendering,
    point,
    measure,
    redraws: () => redraws,
    frame,
    runTimers,
    frames,
    timers
  }
}

test("20,000 points render in full, the next point starts sampling immediately", () => {
  const { rendering, point, measure, redraws } = setup()
  measure(20_000)
  expect(redraws()).toBe(1)
  expect(point(1)).toBe(true)

  rendering.beginMeasurement()
  for (let i = 1; i < 20_000; i++) point(i)
  expect(point(1)).toBe(true)
  expect(point(1)).toBe(false)
  rendering.finishMeasurement()
  expect(redraws()).toBe(3)
  expect(point(1)).toBe(false)
  expect(point(4)).toBe(true)
})

test("only a change in sampling triggers a second render, including after filtering", () => {
  const { rendering, point, measure, redraws } = setup()
  measure(20_001)
  expect(redraws()).toBe(2)
  rendering.finishMeasurement()
  expect(redraws()).toBe(2)
  // Rejected points must still count in a new measurement.
  measure(20_001)
  expect(redraws()).toBe(3)
  expect(point(1)).toBe(false)
  measure(20_000)
  expect(redraws()).toBe(5)
  expect(point(1)).toBe(true)
})

test("zoom selects a stable subset by ID and zoom 6 shows every point", () => {
  const { rendering, point, measure, redraws } = setup()
  measure(20_001)
  const ids = Array.from({ length: 64 }, (_, i) => i + 1)
  for (const [zoom, divisor] of [
    [-1, 32],
    [0, 32],
    [1, 32],
    [2, 16],
    [3, 8],
    [4, 4],
    [5.9, 2],
    [6, 1],
    [12, 1]
  ]) {
    rendering.setZoom(zoom)
    expect(ids.filter(point)).toEqual(ids.filter((id) => id % divisor === 0))
  }
  measure(20_001)
  expect(redraws()).toBe(4)
  measure(20_001)
  expect(redraws()).toBe(5)
})

test("numeric strings follow the ID rule and unreliable IDs remain visible", () => {
  const { point, measure } = setup()
  measure(20_001)
  expect(point("3")).toBe(false)
  expect(point("4")).toBe(true)
  for (const id of [undefined, "unknown", 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    expect(point(id)).toBe(true)
  }
})

test("only the latest settings update runs after a frame and 25 ms", () => {
  const { rendering, frame, runTimers, frames, timers } = setup()
  const applied: number[] = []
  rendering.scheduleSettingsUpdate(() => applied.push(1))
  rendering.scheduleSettingsUpdate(() => applied.push(2))
  expect(frames.size).toBe(1)
  frame()
  rendering.scheduleSettingsUpdate(() => applied.push(3))
  expect(timers.size).toBe(0)
  frame()
  expect(applied).toEqual([])
  runTimers(25)
  expect(applied).toEqual([3])
})

test("tile batches share a 100 ms delay independent of filter updates", () => {
  const { rendering, frame, runTimers, frames, redraws } = setup()
  rendering.tileLoadStarted()
  rendering.tileLoadStarted()
  rendering.tileLoadFinished()
  expect(frames.size).toBe(0)
  rendering.tileLoadFinished()
  frame()
  rendering.tileLoadStarted()
  rendering.tileLoadFinished()
  rendering.scheduleSettingsUpdate(() => rendering.beginMeasurement())
  runTimers(100)
  expect(redraws()).toBe(0)
  frame()
  runTimers(25)
  expect(redraws()).toBe(1)
  runTimers(100)
  expect(redraws()).toBe(2)
})
