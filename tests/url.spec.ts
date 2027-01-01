import { expect, test } from "@playwright/test"
import {
  AhvenanmaaLayer,
  historicalAtlasMaps,
  landscapeHistoryLayers,
  satakuntaLayers,
  EspooHistoricalMap,
  VantaaHistoricalMap,
  TurkuHistoricalMap,
  HelsinkiHistoricalMap,
  Language,
  MaannousuInfoLayer,
  MuseovirastoLayer
} from "../src/common/layers.types"
import { MuinaisjaannosTyyppi } from "../src/common/museovirasto.types"
import {
  createLinkedFeatureUrl,
  parseURLParams,
  stringifyURLParamsToHash
} from "../src/common/util/URLHashHelper"
import { MuseovirastoDataSource, Settings } from "../src/store/storeTypes"
import { parseURLSettings } from "../src/url/schema"

let getSettingsFromURL: typeof import("../src/url/parseURL").getSettingsFromURL
let updateSettingsToURL: typeof import("../src/url/stringifyToURL").updateSettingsToURL
let initialSettings: Settings

const location = { origin: "https://muinaismuistot.test", search: "", hash: "" }

test.beforeAll(async () => {
  Object.defineProperty(globalThis, "window", {
    value: { location, setTimeout },
    configurable: true
  })
  Object.defineProperty(globalThis, "navigator", {
    value: { language: "fi" },
    configurable: true
  })
  ;({ initialSettings } = await import("../src/store/initialSettings"))
  ;({ getSettingsFromURL } = await import("../src/url/parseURL"))
  ;({ updateSettingsToURL } = await import("../src/url/stringifyToURL"))
})

test.beforeEach(() => {
  location.search = ""
  location.hash = ""
})

test("invalid settings fall back independently while valid settings survive", () => {
  location.hash =
    "#zoom=abc&center=foo,bar&lang=sv&gtkEnabled=no&museovirastoOpacity=2&museovirastoApiBase=broken&viabundusYear=9999"
  const settings = getSettingsFromURL()
  expect(settings.language).toBe(Language.SV)
  expect(settings.mapZoom).toBe(initialSettings.mapZoom)
  expect(settings.mapCenterCoordinates).toBeUndefined()
  expect(settings.gtk.enabled).toBe(initialSettings.gtk.enabled)
  expect(settings.museovirasto.opacity).toBe(
    initialSettings.museovirasto.opacity
  )
  expect(settings.museovirasto.url.worker).toBe(location.origin)
  expect(settings.viabundus.selectedYear).toBe(
    initialSettings.viabundus.selectedYear
  )
})

test("numeric values have finite bounds and reject missing or nonnumeric inputs", () => {
  for (const value of [
    null,
    "",
    " ",
    true,
    false,
    [],
    ["2"],
    "NaN",
    "Infinity",
    "-Infinity",
    "1e999"
  ]) {
    const settings = parseURLSettings({
      zoom: value,
      gtkOpacity: value,
      x: value,
      y: "7000000"
    })
    expect(settings.zoom).toBeUndefined()
    expect(settings.gtkOpacity).toBeUndefined()
    expect(settings.x).toBeUndefined()
    expect(settings.y).toBeUndefined()
  }
  for (const zoom of ["-1", "28.1"])
    expect(parseURLSettings({ zoom }).zoom).toBeUndefined()
  for (const zoom of ["0", "8.5", "28"])
    expect(parseURLSettings({ zoom }).zoom).toBe(Number(zoom))
  for (const value of ["0", "0.75", "1"])
    expect(parseURLSettings({ gtkOpacity: value }).gtkOpacity).toBe(
      Number(value)
    )
  for (const value of ["-0.1", "1.1"])
    expect(parseURLSettings({ gtkOpacity: value }).gtkOpacity).toBeUndefined()
  for (const year of ["1349", "1651", "1500.5"])
    expect(
      parseURLSettings({ viabundusYear: year }).viabundusYear
    ).toBeUndefined()
  for (const year of ["1350", "1650"])
    expect(parseURLSettings({ viabundusYear: year }).viabundusYear).toBe(
      Number(year)
    )
})

test("boolean flags accept explicit true/false and legacy 1/0", () => {
  for (const [value, expected] of [
    ["true", true],
    ["false", false],
    ["1", true],
    ["0", false],
    ["FALSE", false]
  ] as const) {
    location.hash = `#gtkEnabled=${value}&museovirastoVectorTiles=${value}`
    const settings = getSettingsFromURL()
    expect(settings.gtk.enabled).toBe(expected)
    expect(settings.museovirasto.dataSource).toBe(
      expected ? MuseovirastoDataSource.PMTiles : MuseovirastoDataSource.WMS
    )
  }
  for (const value of ["yes", "no", "2", "", null, ["true", "false"]]) {
    expect(
      parseURLSettings({ modelsEnabled: value }).modelsEnabled
    ).toBeUndefined()
  }
})

test("query parameters are overridden by hash parameters and duplicate keys keep the last value", () => {
  location.search = "?zoom=4&lang=en&museovirastoVectorTiles=0"
  location.hash = "#zoom=7&zoom=8.5&lang=sv"
  const settings = getSettingsFromURL()
  expect(settings.mapZoom).toBe(8.5)
  expect(settings.language).toBe(Language.SV)
  expect(settings.museovirasto.dataSource).toBe(MuseovirastoDataSource.WMS)
})

test("duplicate keys are distinct from comma-separated values", () => {
  location.search = "?lang=en&lang=sv&gtkEnabled=1&gtkEnabled=0"
  location.hash =
    "#zoom=7,8.5&center=1,2&center=3,4&x=0&y=0&linkedFeatureName=A%2CB"
  const settings = getSettingsFromURL()
  expect(settings.language).toBe(Language.SV)
  expect(settings.gtk.enabled).toBe(false)
  expect(settings.mapZoom).toBe(initialSettings.mapZoom)
  expect(settings.mapCenterCoordinates).toEqual([3, 4])
  expect(settings.linkedFeature?.name).toBe("A,B")
})

test("coordinate pairs accept encoded commas and require both finite coordinates", () => {
  location.hash = "#center=385000%2C7200000&x=0&y=-10"
  const settings = getSettingsFromURL()
  expect(settings.mapCenterCoordinates).toEqual([385000, 7200000])
  expect(settings.linkedFeature?.coordinates).toEqual([0, -10])
  for (const hash of ["#x=1", "#x=1&y=abc", "#x&y=2", "#x=1,2&y=3"]) {
    location.hash = hash
    expect(getSettingsFromURL().linkedFeature).toBeUndefined()
  }
  for (const center of ["1", "1,2,3", "1,", "Infinity,2"]) {
    location.hash = `#center=${center}`
    expect(getSettingsFromURL().mapCenterCoordinates).toBeUndefined()
  }
})

test("numeric-looking enum values, identifiers and names stay strings", () => {
  for (const year of [
    MaannousuInfoLayer.Vuosi0eaa,
    MaannousuInfoLayer.Vuosi8000eaa
  ]) {
    location.hash = `#maannousuLayer=${year}&x=1&y=2&linkedFeatureId=00123&linkedFeatureName=123`
    const settings = getSettingsFromURL()
    expect(settings.maannousuInfo.selectedLayer).toBe(year)
    expect(settings.linkedFeature?.id).toBe("00123")
    expect(settings.linkedFeature?.name).toBe("123")
  }
  const feature = {
    coordinates: [1, 2] as [number, number],
    id: "00123",
    name: "Kallio, länsi & itä",
    layer: MuseovirastoLayer.Muinaisjaannokset_piste
  }
  location.hash = createLinkedFeatureUrl(feature)
  expect(getSettingsFromURL().linkedFeature).toEqual(feature)
})

test("layer selections support single values, lists, encoded separators and none", () => {
  for (const layers of [
    [AhvenanmaaLayer.Fornminnen],
    Object.values(AhvenanmaaLayer)
  ]) {
    location.hash = stringifyURLParamsToHash({ ahvenanmaaLayer: layers })
    expect(getSettingsFromURL().ahvenanmaa.selectedLayers).toEqual(layers)
  }
  location.hash = `#ahvenanmaaLayer=${encodeURIComponent(Object.values(AhvenanmaaLayer).join(","))}`
  expect(getSettingsFromURL().ahvenanmaa.selectedLayers).toEqual(
    Object.values(AhvenanmaaLayer)
  )
  location.hash =
    "#ahvenanmaaLayer=none&muinaisjaannosTypes=none&museovirastoLayer=none"
  expect(getSettingsFromURL().ahvenanmaa.selectedLayers).toEqual([])
  expect(getSettingsFromURL().museovirasto.selectedLayers).toEqual([])
  expect(getSettingsFromURL().museovirasto.selectedMuinaisjaannosTypes).toEqual(
    []
  )
  location.hash = "#ahvenanmaaLayer=Fornminnen,invalid&lang=invalid"
  expect(getSettingsFromURL().ahvenanmaa.selectedLayers).toEqual(
    initialSettings.ahvenanmaa.selectedLayers
  )
  expect(getSettingsFromURL().language).toBe(initialSettings.language)
  for (const types of [
    [MuinaisjaannosTyyppi.taideMuistomerkit],
    [MuinaisjaannosTyyppi.taideMuistomerkit, MuinaisjaannosTyyppi.asuinpaikat]
  ]) {
    location.hash = stringifyURLParamsToHash({ muinaisjaannosTypes: types })
    expect(
      getSettingsFromURL().museovirasto.selectedMuinaisjaannosTypes
    ).toEqual(types)
  }
})

test("API bases allow HTTP(S), including localhost, and reject unusable URLs", () => {
  for (const url of [
    "https://muinaismuistot.info",
    "http://localhost:8787",
    "https://muinaismuistot-preview.antti-kekki.workers.dev"
  ]) {
    expect(
      parseURLSettings({ museovirastoApiBase: url }).museovirastoApiBase
    ).toBe(url)
  }
  for (const url of [
    "broken",
    "/api",
    "//example.com",
    "javascript:alert(1)",
    "file:///tmp/data",
    "ftp://example.com",
    "https://",
    ""
  ]) {
    expect(
      parseURLSettings({ museovirastoApiBase: url }).museovirastoApiBase
    ).toBeUndefined()
  }
})

test("settings survive URL serialization and unknown parameters are preserved", () => {
  location.hash = stringifyURLParamsToHash({
    lang: "sv",
    zoom: 8.5,
    center: [385000, 7200000],
    x: 385000,
    y: 7200000,
    linkedFeatureId: "00123",
    linkedFeatureName: "false",
    linkedFeatureLayer: MuseovirastoLayer.Muinaisjaannokset_piste,
    maannousuLayer: "0",
    maannousuEnabled: true,
    museovirastoLayer: "none",
    ahvenanmaaLayer: AhvenanmaaLayer.Fornminnen,
    mmlVanhatKartatLayer: "none",
    muinaisjaannosTypes: [MuinaisjaannosTyyppi.taideMuistomerkit],
    gtkEnabled: true,
    gtkOpacity: 0,
    viabundusYear: 1400,
    modelsEnabled: false,
    museovirastoVectorTiles: false,
    museovirastoApiBase: "http://localhost:8787",
    mmlLayer: "ortokuva",
    mmlLayerEnabled: false,
    mmlVanhatKartatEnabled: true,
    mmlVanhatKartatOpacity: 0.1,
    gtktLayer: "maapera_200k_maalaji",
    maannousuOpacity: 0.2,
    maannousuIndex: "top",
    museovirastoEnabled: false,
    museovirastoOpacity: 0.3,
    muinaisjaannosDatings: "none",
    ahvenanmaaEnabled: false,
    ahvenanmaaOpacity: 0.4,
    helsinkiEnabled: true,
    helsinkiOpacity: 0.5,
    helsinkiLayer: "Maalinnoitus_kohteet",
    viabundusEnabled: false,
    viabundusOpacity: 0.6,
    maisemanMuistiEnabled: false
  })
  const settings = getSettingsFromURL()
  // Start with a fresh URL so missing writes cannot pass through from the input.
  location.hash = "#extra=00123"
  updateSettingsToURL(initialSettings, settings)
  expect(getSettingsFromURL()).toEqual(settings)
  expect(parseURLParams().extra).toBe("00123")
  updateSettingsToURL(initialSettings, initialSettings)
  expect(parseURLParams()).toEqual({ extra: "00123" })
  expect(initialSettings.museovirasto.selectedLayers.length).toBeGreaterThan(0)
})

test("empty or invalid root input is harmless", () => {
  for (const value of [undefined, null, [], "bad"])
    expect(parseURLSettings(value)).toEqual({})
  expect(getSettingsFromURL()).toEqual(initialSettings)
})

test("default selections are omitted after parsing, regardless of list identity or order", () => {
  location.hash = stringifyURLParamsToHash({
    mmlVanhatKartatLayer: [
      ...initialSettings.maanmittauslaitos.vanhatKartat.selectedLayers
    ].reverse(),
    gtktLayer: [...initialSettings.gtk.selectedLayers].reverse(),
    museovirastoLayer: [
      ...initialSettings.museovirasto.selectedLayers
    ].reverse(),
    muinaisjaannosTypes: [
      ...initialSettings.museovirasto.selectedMuinaisjaannosTypes
    ].reverse(),
    muinaisjaannosDatings: [
      ...initialSettings.museovirasto.selectedMuinaisjaannosDatings
    ].reverse(),
    ahvenanmaaLayer: [...initialSettings.ahvenanmaa.selectedLayers].reverse(),
    helsinkiLayer: [...initialSettings.helsinki.selectedLayers].reverse(),
    extra: "keep"
  })
  updateSettingsToURL(initialSettings, getSettingsFromURL())
  expect(parseURLParams()).toEqual({ extra: "keep" })
})

test("restoring default settings removes previously written selection parameters", () => {
  const settings = structuredClone(initialSettings)
  settings.maanmittauslaitos.vanhatKartat.selectedLayers = []
  settings.gtk.selectedLayers = []
  settings.museovirasto.selectedLayers = []
  settings.museovirasto.selectedMuinaisjaannosTypes = []
  settings.museovirasto.selectedMuinaisjaannosDatings = []
  settings.ahvenanmaa.selectedLayers = []
  settings.helsinki.selectedLayers = []
  updateSettingsToURL(initialSettings, settings)
  expect(parseURLParams()).toEqual({
    mmlVanhatKartatLayer: "none",
    gtktLayer: "none",
    museovirastoLayer: "none",
    muinaisjaannosTypes: "none",
    muinaisjaannosDatings: "none",
    ahvenanmaaLayer: "none",
    helsinkiFortificationLayer: "none"
  })
  expect(getSettingsFromURL()).toEqual(settings)
  updateSettingsToURL(initialSettings, structuredClone(initialSettings))
  expect(parseURLParams()).toEqual({})
})

test("default coordinate arrays are compared by value while coordinate order matters", () => {
  const defaults = {
    ...initialSettings,
    mapCenterCoordinates: [385000, 7200000] as [number, number]
  }
  updateSettingsToURL(defaults, structuredClone(defaults))
  expect(parseURLParams()).toEqual({})
  updateSettingsToURL(defaults, {
    ...defaults,
    mapCenterCoordinates: [7200000, 385000]
  })
  expect(parseURLParams()).toEqual({ center: ["7200000", "385000"] })
})

test("Helsinki historical maps round-trip independently of fortifications", () => {
  for (const historicalMap of Object.values(HelsinkiHistoricalMap)) {
    for (const historicalMapEnabled of [true, false]) {
      const helsinki = {
        ...initialSettings.helsinki,
        historicalMap,
        historicalMapEnabled,
        selectedLayers: []
      }
      updateSettingsToURL(initialSettings, { ...initialSettings, helsinki })
      expect(getSettingsFromURL().helsinki).toEqual(helsinki)
    }
  }
  updateSettingsToURL(initialSettings, initialSettings)
  expect(getSettingsFromURL().helsinki.historicalMapEnabled).toBe(false)
})

test("older Helsinki map links still display the selected map", () => {
  location.hash = "#helsinkiHistoricalMap=Senaatinkartta_1870"
  expect(getSettingsFromURL().helsinki).toMatchObject({
    historicalMap: HelsinkiHistoricalMap.Senaatinkartta_1870,
    historicalMapEnabled: true
  })
})

test("legacy Helsinki links migrate the selected fortification layers", () => {
  location.hash =
    "#helsinkiLayer=Maalinnoitus_kohteet&helsinkiHistoricalMapEnabled=true"
  const settings = structuredClone(getSettingsFromURL())
  expect(settings.helsinki.selectedLayers).toEqual(["Maalinnoitus_kohteet"])
  updateSettingsToURL(initialSettings, settings)
  expect(parseURLParams()).not.toHaveProperty("helsinkiLayer")
  expect(parseURLParams().helsinkiFortificationLayer).toBe(
    "Maalinnoitus_kohteet"
  )
  expect(getSettingsFromURL().helsinki).toEqual(settings.helsinki)
})

test("hidden Helsinki fortifications serialize as an empty selection", () => {
  for (const hash of [
    "#helsinkiLayer=none",
    "#helsinkiFortificationLayer=Maalinnoitus_kohteet&helsinkiFortificationsEnabled=false"
  ]) {
    location.hash = hash
    const settings = getSettingsFromURL()
    expect(settings.helsinki.selectedLayers).toEqual([])
    updateSettingsToURL(initialSettings, settings)
    expect(parseURLParams()).toEqual({ helsinkiFortificationLayer: "none" })
  }
})

test("Espoo maps round-trip independently of Helsinki", () => {
  for (const selectedLayer of Object.values(EspooHistoricalMap)) {
    const espoo = {
      ...initialSettings.espoo,
      selectedLayer,
      enabled: true,
      opacity: 0.45
    }
    updateSettingsToURL(initialSettings, { ...initialSettings, espoo })
    expect(getSettingsFromURL()).toEqual({ ...initialSettings, espoo })
  }
  location.hash = "#espooHistoricalMap=unknown&espooEnabled=true"
  expect(getSettingsFromURL().espoo).toEqual({
    ...initialSettings.espoo,
    enabled: true
  })
})
test("Vantaa maps round-trip independently of Helsinki", () => {
  for (const selectedLayer of Object.values(VantaaHistoricalMap)) {
    const vantaa = {
      ...initialSettings.vantaa,
      selectedLayer,
      enabled: true,
      opacity: 0.45
    }
    updateSettingsToURL(initialSettings, { ...initialSettings, vantaa })
    expect(getSettingsFromURL()).toEqual({ ...initialSettings, vantaa })
  }
  location.hash = "#vantaaHistoricalMap=unknown&vantaaEnabled=true"
  expect(getSettingsFromURL().vantaa).toEqual({
    ...initialSettings.vantaa,
    enabled: true
  })
})

test("Helsinki map selection and visibility each update the shared URL", async () => {
  const { createStore } = await import("../src/store")
  const { actions } = await import("../src/store/settingsSlice")
  const { registerURLListener } = await import("../src/url")
  const store = createStore(initialSettings)
  registerURLListener(store.startListening)

  const photo = HelsinkiHistoricalMap.Ortoilmakuva_1932
  store.dispatch(actions.selectHelsinkiHistoricalMap(photo))
  await expect
    .poll(() => getSettingsFromURL().helsinki.historicalMap)
    .toBe(photo)
  expect(getSettingsFromURL().helsinki.historicalMapEnabled).toBe(false)

  store.dispatch(actions.enableHelsinkiHistoricalMap(true))
  await expect
    .poll(() => getSettingsFromURL().helsinki.historicalMapEnabled)
    .toBe(true)
  expect(getSettingsFromURL().helsinki.historicalMap).toBe(photo)
})

test("Turku historical maps round-trip with their WMS names and independent settings", () => {
  for (const selectedLayer of Object.values(TurkuHistoricalMap)) {
    const turku = {
      ...initialSettings.turku,
      selectedLayer,
      enabled: true,
      opacity: 0.6
    }
    updateSettingsToURL(initialSettings, { ...initialSettings, turku })
    expect(getSettingsFromURL()).toEqual({ ...initialSettings, turku })
  }
  location.hash = "#turkuHistoricalMap=unknown&turkuEnabled=true"
  expect(getSettingsFromURL().turku).toEqual({
    ...initialSettings.turku,
    enabled: true
  })
})

test("The three southwestern datasets preserve independent URL settings", () => {
  const historicalAtlases = {
    ...initialSettings.historicalAtlases,
    enabled: true,
    selectedLayer: historicalAtlasMaps.Satakunta,
    opacity: 0.4
  }
  const landscapeHistory = {
    ...initialSettings.landscapeHistory,
    enabled: false,
    selectedLayers: [landscapeHistoryLayers.Coverage],
    opacity: 0.6
  }
  const satakuntaHeritage = {
    ...initialSettings.satakuntaHeritage,
    enabled: true,
    selectedLayers: [satakuntaLayers.Sites, satakuntaLayers.Shoreline],
    opacity: 0.8
  }
  updateSettingsToURL(initialSettings, {
    ...initialSettings,
    historicalAtlases,
    landscapeHistory,
    satakuntaHeritage
  })
  const restored = getSettingsFromURL()
  expect(restored.historicalAtlases).toEqual(historicalAtlases)
  expect(restored.landscapeHistory).toEqual(landscapeHistory)
  expect(restored.satakuntaHeritage).toEqual(satakuntaHeritage)
})

test("Regional inventories preserve visibility, layer selections and opacity independently", () => {
  const settings = {
    ...initialSettings,
    alandHeritage: {
      enabled: true,
      selectedLayers: initialSettings.alandHeritage.selectedLayers.slice(1, 3),
      opacity: 0.7
    },
    pohjoisSavo: {
      enabled: true,
      selectedLayers: initialSettings.pohjoisSavo.selectedLayers.slice(1),
      opacity: 0.4
    },
    pirkanmaa: { ...initialSettings.pirkanmaa, enabled: true, selectedLayers: initialSettings.pirkanmaa.selectedLayers.slice(0, 1) },
    uusimaaHeritage: { ...initialSettings.uusimaaHeritage, enabled: true },
    paijatHame: { ...initialSettings.paijatHame, enabled: true, opacity: 0.6 },
    etelaKarjala: {
      enabled: true,
      selectedLayers: initialSettings.etelaKarjala.selectedLayers.slice(1),
      opacity: 0.6
    },
    kainuu: { ...initialSettings.kainuu, enabled: true, opacity: 0.7 },
    keskiPohjanmaa: {
      enabled: true,
      selectedLayers: initialSettings.keskiPohjanmaa.selectedLayers.slice(1),
      opacity: 0.6
    },
    lappi: {
      enabled: true,
      selectedLayers: initialSettings.lappi.selectedLayers.slice(1),
      opacity: 0.6
    },
    pohjoisKarjala: {
      enabled: true,
      selectedLayers: initialSettings.pohjoisKarjala.selectedLayers.slice(1),
      opacity: 0.6
    },
    kymenlaakso: {
      enabled: true,
      selectedLayers: initialSettings.kymenlaakso.selectedLayers.slice(1),
      opacity: 0.6
    },
    pohjoisPohjanmaa: {
      enabled: true,
      selectedLayers: initialSettings.pohjoisPohjanmaa.selectedLayers.slice(1),
      opacity: 0.7
    },
    pohjanmaa: { ...initialSettings.pohjanmaa, opacity: 0.5 },
    kantaHame: {
      enabled: true,
      selectedLayers: initialSettings.kantaHame.selectedLayers.slice(0, 2),
      opacity: 0.6
    }
  }
  updateSettingsToURL(initialSettings, settings)
  expect(getSettingsFromURL()).toEqual(settings)
})
