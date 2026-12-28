import { expect, test } from "@playwright/test"
import {
  createGeoJSONLoader,
  groupByRegisterId
} from "../src/map/layer/loadGeoJSON"

test("failed requests can be retried and an empty collection stays cached", async () => {
  const originalFetch = globalThis.fetch
  let requests = 0
  const loading: boolean[] = []
  const counts: number[] = []
  globalThis.fetch = async () => {
    if (++requests === 1) return new Response(null, { status: 503 })
    return Response.json({ type: "FeatureCollection", features: [] })
  }
  try {
    const load = createGeoJSONLoader(
      "/data.json",
      (source) => counts.push(source.getFeatures().length),
      (active) => loading.push(active)
    )
    await load()
    expect(counts).toEqual([])
    await Promise.all([load(), load()])
    await load()
    expect(requests).toBe(2)
    expect(counts).toEqual([0])
    expect(loading).toEqual([true, false, true, false])
  } finally {
    globalThis.fetch = originalFetch
  }
})

test("registry groups preserve order and distinguish leading zeros", () => {
  const first = { id: 42, name: "first" }
  const padded = { id: "0042", name: "padded" }
  const second = { id: "42", name: "second" }
  const groups = groupByRegisterId(
    [first, padded, second],
    (feature) => feature.id
  )
  expect(groups.get("42")).toEqual([first, second])
  expect(groups.get("0042")).toEqual([padded])
  expect(groups.size).toBe(2)
})
