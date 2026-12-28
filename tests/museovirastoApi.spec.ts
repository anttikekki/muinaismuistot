import { expect, test } from "@playwright/test"
import { MuseovirastoLayer } from "../src/common/layers.types"
import {
  featureKey,
  fetchFeatureBatch,
  searchFeatures
} from "../src/map/layer/museovirastoApi"

const originalFetch = globalThis.fetch
const base = "https://example.org"
const point = MuseovirastoLayer.Muinaisjaannokset_piste
const area = MuseovirastoLayer.Muinaisjaannokset_alue
const reference = { sourceLayer: "muinaisjaannokset_piste", featureId: "42" }
const item = {
  ...reference,
  logicalLayerId: point,
  geometry: { type: "Point", coordinates: [400000, 6700000] },
  properties: {
    registryId: "123",
    name: "Linna",
    municipality: "Turku",
    laji_key: "kiintea_muinaisjaannos"
  }
}

test.afterEach(() => {
  globalThis.fetch = originalFetch
})

test("search skips duplicate areas and carries cancellation through the registry lookup", async () => {
  const { signal } = new AbortController()
  const results = [{ logicalLayerId: point, registryId: "123" }]
  const requests: Request[] = []
  globalThis.fetch = async (input, init) => {
    expect(init?.signal).toBe(signal)
    requests.push(new Request(input, init))
    return requests.length === 1
      ? Response.json({ results })
      : Response.json({ features: [item], missing: [] })
  }
  const result = await searchFeatures(base, "  Linna  ", [point, area], signal)
  expect(requests).toHaveLength(2)
  const url = new URL(requests[0].url)
  expect(url.pathname).toBe("/api/museovirasto/search")
  expect(url.searchParams.get("q")).toBe("Linna")
  expect(url.searchParams.get("layers")).toBe(point)
  expect(requests[1].url).toBe(base + "/api/museovirasto/features/by-register")
  expect(await requests[1].json()).toEqual({ features: results })
  expect(result.features[0]).toMatchObject({
    id: "muinaisjaannos_piste.42",
    geometry: item.geometry,
    properties: {
      mjtunnus: 123,
      kohdenimi: "Linna",
      Laji: "kiinteä muinaisjäännös"
    }
  })
})

test("empty selections and search results avoid unnecessary requests", async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls++
    return Response.json({ results: [] })
  }
  await searchFeatures(base, "Linna", [area])
  await fetchFeatureBatch(base, new Map())
  expect(calls).toBe(0)
  expect((await searchFeatures(base, "Linna", [point])).features).toEqual([])
  expect(calls).toBe(1)
})

test("map identification keeps only requested layer and feature pairs", async () => {
  globalThis.fetch = async (input, init) => {
    expect(String(input)).toBe(base + "/api/museovirasto/features/batch")
    expect(JSON.parse(String(init?.body))).toEqual({ features: [reference] })
    return Response.json({
      features: [
        item,
        { ...item, sourceLayer: "alakohde_piste" },
        { ...item, featureId: "43" }
      ],
      missing: []
    })
  }
  const result = await fetchFeatureBatch(
    base,
    new Map([[featureKey(reference), reference]])
  )
  expect(result.features.map((feature) => feature.id)).toEqual([
    "muinaisjaannos_piste.42"
  ])
})

test("HTTP errors propagate to the caller", async () => {
  globalThis.fetch = async () => new Response(null, { status: 503 })
  await expect(searchFeatures(base, "Linna", [point])).rejects.toThrow("503")
  await expect(
    fetchFeatureBatch(base, new Map([[featureKey(reference), reference]]))
  ).rejects.toThrow("503")
})
