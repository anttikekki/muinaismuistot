import { expect, test } from "@playwright/test"
import { createGeoJSONLoader } from "../src/map/layer/loadGeoJSON"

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
