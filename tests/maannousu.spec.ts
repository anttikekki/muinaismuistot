import { expect, test } from "@playwright/test"
import type WebGLTileLayer from "ol/layer/WebGLTile"
import {
  MaannousuInfoLayer as Year,
  MMLPohjakarttaLayer
} from "../src/common/layers.types"
import MaannousuInfoTileLayerGroup from "../src/map/layer/MaannousuInfoTileLayerGroup"
import type { Settings } from "../src/store/storeTypes"

const originalFetch = globalThis.fetch
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window")
const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document")

test.beforeAll(() => {
  // Exercise the real OpenLayers groups without downloading or decoding GeoTIFFs.
  globalThis.fetch = () => Promise.withResolvers<Response>().promise
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      WebGLRenderingContext: true
    }
  })
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { createElement: () => ({ getContext: () => ({}) }) }
  })
})

test.afterAll(() => {
  globalThis.fetch = originalFetch
  for (const [key, descriptor] of [
    ["window", originalWindow],
    ["document", originalDocument]
  ] as const) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor)
    else Reflect.deleteProperty(globalThis, key)
  }
})

function settings(selectedLayer: Year, enabled = true): Settings {
  return {
    mapZoom: 5,
    maanmittauslaitos: {
      basemap: { selectedLayer: MMLPohjakarttaLayer.Maastokartta }
    },
    maannousuInfo: { enabled, selectedLayer }
  } as Settings
}

function setup(kind: "terrain" | "ice") {
  const renders: (() => void)[] = []
  const loading: boolean[] = []
  const group = new MaannousuInfoTileLayerGroup(
    settings(Year.Vuosi10000eaa, false),
    {
      kind,
      onMapRenderCompleteOnce: (callback) => renders.push(callback),
      updateTileLoadingStatus: (active) => loading.push(active)
    }
  )
  const layers = group
    .getLayerGroup()
    .getLayers()
    .getArray() as WebGLTileLayer[]
  return { group, layers, renders, loading }
}

test("a late terrain render cannot replace a newer year or finish its loading job", () => {
  const { group, layers, renders, loading } = setup("terrain")
  expect(layers).toHaveLength(0)
  group.updateLayerVisibility(settings(Year.Vuosi10000eaa))
  layers[0].getSource()?.dispatchEvent("tileloadend")
  group.onYearChange(settings(Year.Vuosi9000eaa))
  layers[1].getSource()?.dispatchEvent("tileloadend")
  renders[1]()
  renders[0]()
  expect(layers.map((layer) => layer.getVisible())).toEqual([false, true])
  expect(loading).toEqual([true, false, true, false])
  group.onYearChange(settings(Year.Vuosi10000eaa))
  expect(layers.map((layer) => layer.getVisible())).toEqual([true, false])
  expect(loading).toHaveLength(4)
})

test("ice is hidden outside supported years and disabling clears its cache", () => {
  const { group, layers, renders } = setup("ice")
  group.updateLayerVisibility(settings(Year.Vuosi8250eaa))
  layers[0].getSource()?.dispatchEvent("tileloadend")
  group.onYearChange(settings(Year.Vuosi8000eaa))
  renders[0]()
  expect(layers).toHaveLength(1)
  expect(layers[0].getVisible()).toBe(false)
  group.onYearChange(settings(Year.Vuosi8250eaa))
  expect(layers[0].getVisible()).toBe(true)
  group.updateLayerVisibility(settings(Year.Vuosi8250eaa, false))
  expect(layers).toHaveLength(0)
})

test("ice evicts the least recently used year after five entries", () => {
  const { group, layers } = setup("ice")
  for (const year of Object.values(Year).slice(0, 5))
    group.onYearChange(settings(year))
  const [first, second] = layers
  group.onYearChange(settings(Year.Vuosi10000eaa))
  group.onYearChange(settings(Year.Vuosi8750eaa))
  expect(layers).toHaveLength(5)
  expect(layers.includes(first)).toBe(true)
  expect(layers.includes(second)).toBe(false)
})

test("desktop terrain keeps ten years and balances pending loads when disabled", () => {
  const { group, layers, loading } = setup("terrain")
  for (const year of Object.values(Year).slice(0, 11)) {
    group.onYearChange(settings(year))
  }
  expect(layers).toHaveLength(10)
  group.updateLayerVisibility(settings(Year.Vuosi10000eaa, false))
  expect(layers).toHaveLength(0)
  expect(loading).toEqual(Array(11).fill([true, false]).flat())
})
