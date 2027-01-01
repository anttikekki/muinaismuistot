import { expect, test } from "@playwright/test"
import {
  inventoryGroups,
  LayerGroup,
  Language,
  MuseovirastoLayer,
  MMLPohjakarttaLayer,
  MaannousuInfoLayerIndex
} from "../src/common/layers.types"
import {
  MuinaisjaannosAjoitus,
  MuinaisjaannosTyyppi
} from "../src/common/museovirasto.types"
import { PageId, type Settings } from "../src/store/storeTypes"
import type { ModelFeature } from "../src/common/3dModels.types"
import models from "../src/3d/3d.json"

let actions: typeof import("../src/store/settingsSlice").actions
let createStore: typeof import("../src/store").createStore
let initialSettings: Settings
const feature = models.features[0] as ModelFeature

test.beforeAll(async () => {
  Object.defineProperty(globalThis, "window", {
    value: { location: { origin: "https://muinaismuistot.test" } },
    configurable: true
  })
  ;({ actions } = await import("../src/store/settingsSlice"))
  ;({ createStore } = await import("../src/store"))
  ;({ initialSettings } = await import("../src/store/initialSettings"))
})

test("layer visibility changes only the requested group", () => {
  const groups = {
    [LayerGroup.MMLPohjakartta]: (s: Settings) => s.maanmittauslaitos.basemap,
    [LayerGroup.MMLVanhatKartat]: (s: Settings) =>
      s.maanmittauslaitos.vanhatKartat,
    [LayerGroup.GTK]: (s: Settings) => s.gtk,
    [LayerGroup.MaannousuInfo]: (s: Settings) => s.maannousuInfo,
    [LayerGroup.Museovirasto]: (s: Settings) => s.museovirasto,
    [LayerGroup.Ahvenanmaa]: (s: Settings) => s.ahvenanmaa,
    [LayerGroup.HistoricalAtlases]: (s: Settings) => s.historicalAtlases,
    [LayerGroup.LandscapeHistory]: (s: Settings) => s.landscapeHistory,
    [LayerGroup.Mip]: (s: Settings) => s.mip,
    [LayerGroup.Kioski]: (s: Settings) => s.kioski,
    [LayerGroup.Esku]: (s: Settings) => s.esku,
    [LayerGroup.EtelaPohjanmaa]: (s: Settings) => s.etelaPohjanmaa,
    [LayerGroup.PohjoisSavo]: (s: Settings) => s.pohjoisSavo,
    [LayerGroup.Pirkanmaa]: (s: Settings) => s.pirkanmaa,
    [LayerGroup.Pohjanmaa]: (s: Settings) => s.pohjanmaa,
    [LayerGroup.Lappi]: (s: Settings) => s.lappi,
    [LayerGroup.KeskiPohjanmaa]: (s: Settings) => s.keskiPohjanmaa,
    [LayerGroup.Kainuu]: (s: Settings) => s.kainuu,
    [LayerGroup.PohjoisKarjala]: (s: Settings) => s.pohjoisKarjala,
    [LayerGroup.EtelaKarjala]: (s: Settings) => s.etelaKarjala,
    [LayerGroup.Kymenlaakso]: (s: Settings) => s.kymenlaakso,
    [LayerGroup.PohjoisPohjanmaa]: (s: Settings) => s.pohjoisPohjanmaa,
    [LayerGroup.PaijatHame]: (s: Settings) => s.paijatHame,
    [LayerGroup.UusimaaHeritage]: (s: Settings) => s.uusimaaHeritage,
    [LayerGroup.AlandHeritage]: (s: Settings) => s.alandHeritage,
    [LayerGroup.KantaHame]: (s: Settings) => s.kantaHame,
    [LayerGroup.Uusimaa]: (s: Settings) => s.uusimaa,
    [LayerGroup.SatakuntaHeritage]: (s: Settings) => s.satakuntaHeritage,
    [LayerGroup.Espoo]: (s: Settings) => s.espoo,
    [LayerGroup.Vantaa]: (s: Settings) => s.vantaa,
    [LayerGroup.Turku]: (s: Settings) => s.turku,
    [LayerGroup.Helsinki]: (s: Settings) => s.helsinki,
    [LayerGroup.Parishes1938]: (s: Settings) => s.parishes1938,
    [LayerGroup.Viabundus]: (s: Settings) => s.viabundus,
    [LayerGroup.Models]: (s: Settings) => s.models,
    [LayerGroup.MaisemanMuisti]: (s: Settings) => s.maisemanMuisti
  }
  for (const layerGroup of Object.values(LayerGroup)) {
    const store = createStore(initialSettings)
    const expected = structuredClone(initialSettings)
    const enabled = !groups[layerGroup](initialSettings).enabled
    groups[layerGroup](expected).enabled = enabled
    store.dispatch(actions.enableLayerGroup({ layerGroup, enabled }))
    expect(store.getState()).toEqual(expected)
    expect(groups[layerGroup](initialSettings).enabled).toBe(!enabled)
    if ("opacity" in groups[layerGroup](expected)) {
      store.dispatch(actions.changeLayerOpacity({ layerGroup, opacity: 0 }))
      expect(groups[layerGroup](store.getState())).toMatchObject({
        enabled,
        opacity: 0
      })
    }
  }
})

test("single and multiple layer selections preserve unrelated state", () => {
  const store = createStore(initialSettings)
  store.dispatch(
    actions.selectVisibleLayers({
      layerGroup: LayerGroup.MMLPohjakartta,
      layer: MMLPohjakarttaLayer.Ortokuva
    })
  )
  store.dispatch(
    actions.selectVisibleLayers({
      layerGroup: LayerGroup.Museovirasto,
      layers: []
    })
  )
  const state = store.getState()
  expect(state.maanmittauslaitos.basemap.selectedLayer).toBe(
    MMLPohjakarttaLayer.Ortokuva
  )
  expect(state.maanmittauslaitos.vanhatKartat).toBe(
    initialSettings.maanmittauslaitos.vanhatKartat
  )
  expect(state.museovirasto.selectedLayers).toEqual([])
  expect(state.gtk).toBe(initialSettings.gtk)
})

test("type and dating filters are independent and allow empty selections", () => {
  const store = createStore(initialSettings)
  const types = [MuinaisjaannosTyyppi.asuinpaikat]
  const datings = [MuinaisjaannosAjoitus.kivikautinen]
  store.dispatch(actions.selectTypes(types))
  store.dispatch(actions.selectDatings(datings))
  expect(store.getState().museovirasto).toMatchObject({
    selectedMuinaisjaannosTypes: types,
    selectedMuinaisjaannosDatings: datings
  })
  store.dispatch(actions.selectTypes([]))
  expect(store.getState().museovirasto).toMatchObject({
    selectedMuinaisjaannosTypes: [],
    selectedMuinaisjaannosDatings: datings
  })
})

test("the loading indicator stays visible until the last job finishes", () => {
  const store = createStore(initialSettings)
  for (const [show, count] of [
    [true, 1],
    [true, 2],
    [false, 1],
    [false, 0]
  ] as const) {
    store.dispatch(actions.showLoadingAnimation(show))
    expect(store.getState()).toMatchObject({
      concurrentPendingJobsCounter: count,
      showLoadingAnimation: count > 0
    })
  }
})

test("empty and stale map responses do not reopen details or replace the latest results", () => {
  const store = createStore(initialSettings)
  const latest = { requestTimestamp: 20, features: [feature], models: [] }
  store.dispatch(actions.identificationComplete(latest))
  expect(store.getState()).toMatchObject({
    visiblePage: PageId.Details,
    identifiedMapFeatures: latest
  })
  store.dispatch(actions.showPage())
  const closed = store.getState()
  expect(closed.visiblePage).toBeUndefined()
  for (const identifiedMapFeatures of [
    { ...latest, requestTimestamp: 10 },
    { ...latest, requestTimestamp: 30, features: [] }
  ]) {
    store.dispatch(actions.identificationComplete(identifiedMapFeatures))
    expect(store.getState()).toBe(closed)
  }
})

test("a new search clears results without removing the pinned feature", () => {
  const store = createStore(initialSettings)
  const linkedFeature = {
    coordinates: [123, 456] as [number, number],
    id: "001",
    layer: MuseovirastoLayer.RKY_piste
  }
  store.dispatch(actions.setLinkedFeature(linkedFeature))
  store.dispatch(actions.searchComplete([feature]))
  expect(store.getState().search?.features).toEqual([feature])
  store.dispatch(actions.searchFeatures("Turku"))
  expect(store.getState().search).toBeUndefined()
  expect(store.getState().linkedFeature).toEqual(linkedFeature)
  store.dispatch(actions.setLinkedFeature())
  expect(store.getState().linkedFeature).toBeUndefined()
})

test("stores keep independent map, language and historical settings", () => {
  const store = createStore(initialSettings)
  const other = createStore(initialSettings)
  store.dispatch(actions.zoomChanged(8.5))
  store.dispatch(actions.mapCenterChanged([0, 100]))
  store.dispatch(actions.changeLanguage(Language.SV))
  store.dispatch(actions.selectViabundusYear(1400))
  store.dispatch(actions.moveMaannousuLayer(MaannousuInfoLayerIndex.Top))
  expect(store.getState()).toMatchObject({
    mapZoom: 8.5,
    mapCenterCoordinates: [0, 100],
    language: Language.SV,
    viabundus: { selectedYear: 1400 },
    maannousuInfo: { placement: MaannousuInfoLayerIndex.Top }
  })
  expect(other.getState()).toEqual(initialSettings)
})

test("an unmatched completion cannot hide the next loading job", () => {
  const store = createStore(initialSettings)
  store.dispatch(actions.showLoadingAnimation(false))
  expect(store.getState().concurrentPendingJobsCounter).toBe(0)
  store.dispatch(actions.showLoadingAnimation(true))
  expect(store.getState().showLoadingAnimation).toBe(true)
})

test("listeners see updated state only in their own store and can unsubscribe", () => {
  const first = createStore(initialSettings)
  const second = createStore(initialSettings)
  const seen: number[] = []
  const unsubscribe = first.startListening({
    actionCreator: actions.zoomChanged,
    effect: (_, api) => {
      seen.push(api.getState().mapZoom)
    }
  })
  second.dispatch(actions.zoomChanged(10))
  first.dispatch(actions.zoomChanged(11))
  unsubscribe()
  first.dispatch(actions.zoomChanged(12))
  expect(seen).toEqual([11])
})

test("map commands do not update coordinates or zoom before OpenLayers responds", () => {
  const store = createStore(initialSettings)
  store.dispatch(actions.zoom("in"))
  store.dispatch(actions.centerOnPosition())
  store.dispatch(actions.centerOnLinkedFeature())
  store.dispatch(
    actions.identifyFeatures({ coordinates: [1, 2], requestTimestamp: 1 })
  )
  expect(store.getState()).toBe(initialSettings)
})

test("enabling all inventories restores empty selections and retains custom layers", () => {
  const custom = initialSettings.pohjoisKarjala.selectedLayers.slice(0, 1)
  const store = createStore({
    ...initialSettings,
    pohjoisKarjala: { ...initialSettings.pohjoisKarjala, selectedLayers: custom },
    mip: { ...initialSettings.mip, enabled: true, selectedLayers: [] }
  })
  for (const enabled of [true, false]) {
    store.dispatch(actions.enableInventoryGroups(enabled))
    const state = store.getState()
    for (const group of inventoryGroups) expect(state[group].enabled).toBe(enabled)
    expect(state.mip.selectedLayers).toEqual(initialSettings.mip.selectedLayers)
    expect(state.pohjoisKarjala.selectedLayers).toEqual(custom)
    expect(state.museovirasto).toEqual(initialSettings.museovirasto)
  }
})
