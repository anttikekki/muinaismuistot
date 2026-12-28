import { FeatureLike } from "ol/Feature"
import MVT from "ol/format/MVT"
import LayerGroup from "ol/layer/Group"
import VectorTileLayer from "ol/layer/VectorTile"
import OlMap from "ol/Map"
import { Pixel } from "ol/pixel"
import CircleStyle from "ol/style/Circle"
import Fill from "ol/style/Fill"
import RegularShape from "ol/style/RegularShape"
import Stroke from "ol/style/Stroke"
import Style from "ol/style/Style"
import { PMTilesVectorSource } from "ol-pmtiles"
import { Settings } from "../../store/storeTypes"
import type { MuseovirastoFeatureInfoResult } from "../../common/museovirasto.types"
import {
  featureKey,
  fetchFeatureBatch,
  findFeaturesByRegister,
  searchFeatures,
  type FeatureReference,
  type RegisterReference
} from "./museovirastoApi"
import { MuseovirastoRendering } from "./museovirastoRendering"
import { matchesArchaeologicalPoint } from "./archaeologicalPointFilter"
import type { ShowLoadingAnimationFn } from "./MuseovirastoTileLayer"
import layerMapping from "../../../infra/museovirasto-map-data/contract/layer-mapping.json"
import vocabulary from "../../../infra/museovirasto-map-data/contract/filter-vocabulary.json"

interface LogicalLayer {
  id: string
  sourceLayer: string
  filter?: { field: string; equals: string }
}

const logicalLayers = layerMapping.logicalLayers as LogicalLayer[]
const archaeologicalFilterSources = new Set(["muinaisjaannokset_piste"])
const kindCodes = new Map(
  vocabulary.kinds.map((value, index) => [value, index + 1])
)
const typeBits = new Map(
  vocabulary.types.map((value, index) => [value, 2 ** index])
)
const datingBits = new Map(
  vocabulary.datings.map((value, index) => [value, 2 ** index])
)
const logicalLayerBySource = new Map<string, LogicalLayer>()
const logicalLayerBySourceAndKind = new Map<
  string,
  Map<number, LogicalLayer>
>()
logicalLayers.forEach((logicalLayer) => {
  const kindCode = logicalLayer.filter
    ? kindCodes.get(logicalLayer.filter.equals)
    : undefined
  if (kindCode === undefined) {
    logicalLayerBySource.set(logicalLayer.sourceLayer, logicalLayer)
    return
  }
  let layersByKind = logicalLayerBySourceAndKind.get(logicalLayer.sourceLayer)
  if (!layersByKind) {
    layersByKind = new Map<number, LogicalLayer>()
    logicalLayerBySourceAndKind.set(logicalLayer.sourceLayer, layersByKind)
  }
  layersByKind.set(kindCode, logicalLayer)
})

export default class MuseovirastoVectorTileLayer {
  private readonly map: OlMap
  private readonly apiBase: string
  private readonly vectorLayer: VectorTileLayer
  private readonly layerGroup: LayerGroup
  private readonly enabledLogicalLayers = new Set<string>()
  private readonly styles = new Map<string, Style>()
  private readonly pointStyles = new Map<string, Style>()
  private selectedTypeMask = 0
  private selectedDatingMask = 0
  private readonly rendering: MuseovirastoRendering

  public constructor(
    map: OlMap,
    settings: Settings,
    updateTileLoadingStatus: ShowLoadingAnimationFn,
    apiBase = window.location.origin
  ) {
    this.map = map
    this.apiBase = apiBase
    logicalLayers.forEach((logicalLayer) => {
      this.styles.set(
        logicalLayer.id,
        createMuseovirastoStyle(logicalLayer.id, logicalLayer.sourceLayer)
      )
      this.pointStyles.set(
        logicalLayer.id,
        createMuseovirastoPointStyle(logicalLayer.id)
      )
    })
    const source = new PMTilesVectorSource({
      url: new URL("/api/museovirasto/pmtiles", apiBase).href,
      format: new MVT(),
      attributions: ["Museovirasto"]
    })
    source.on("tileloadstart", () => {
      this.rendering.tileLoadStarted()
      updateTileLoadingStatus(true)
    })
    source.on(["tileloadend", "tileloaderror"], () => {
      updateTileLoadingStatus(false)
      this.rendering.tileLoadFinished()
    })
    this.vectorLayer = new VectorTileLayer({
      source,
      declutter: false,
      style: this.styleFeature
    })
    this.rendering = new MuseovirastoRendering(() => this.vectorLayer.changed())
    this.vectorLayer.on("postrender", () => this.rendering.finishMeasurement())
    this.layerGroup = new LayerGroup({
      layers: [this.vectorLayer]
    })
    const view = map.getView()
    this.rendering.setZoom(view.getZoom())
    view.on("change:resolution", () => this.rendering.setZoom(view.getZoom()))
    this.updateSettings(settings)
  }

  private styleFeature = (feature: FeatureLike): Style | undefined => {
    const logicalLayerId = this.activeLogicalLayerId(feature)
    if (!logicalLayerId) return undefined
    const isPoint = feature.getGeometry()?.getType() === "Point"
    if (isPoint && !this.rendering.shouldRenderPoint(feature)) return undefined
    return isPoint
      ? this.pointStyles.get(logicalLayerId)
      : this.styles.get(logicalLayerId)
  }

  private activeLogicalLayerId = (feature: FeatureLike): string | undefined => {
    const sourceLayer = String(feature.get("layer") ?? "")
    const kindCode = Number(feature.get("laji_key"))
    const logicalLayer =
      logicalLayerBySourceAndKind.get(sourceLayer)?.get(kindCode) ??
      logicalLayerBySource.get(sourceLayer)
    if (!logicalLayer || !this.enabledLogicalLayers.has(logicalLayer.id))
      return undefined
    if (
      archaeologicalFilterSources.has(sourceLayer) &&
      !matchesArchaeologicalPoint(
        Number(feature.get("type_mask") ?? 0),
        Number(feature.get("dating_mask") ?? 0),
        this.selectedTypeMask,
        this.selectedDatingMask
      )
    )
      return undefined
    return logicalLayer.id
  }

  private updateSettings = (settings: Settings): void => {
    this.enabledLogicalLayers.clear()
    settings.museovirasto.selectedLayers.forEach((layer) =>
      this.enabledLogicalLayers.add(layer)
    )
    this.selectedTypeMask =
      settings.museovirasto.selectedMuinaisjaannosTypes.reduce(
        (mask, value) => mask | (typeBits.get(value) ?? 0),
        0
      )
    this.selectedDatingMask =
      settings.museovirasto.selectedMuinaisjaannosDatings.reduce(
        (mask, value) => mask | (datingBits.get(value) ?? 0),
        0
      )
    this.layerGroup?.setVisible(
      settings.museovirasto.enabled && this.enabledLogicalLayers.size > 0
    )
    this.layerGroup?.setOpacity(settings.museovirasto.opacity)
    this.rendering.beginMeasurement()
  }

  private scheduleSettingsUpdate(settings: Settings): void {
    this.rendering.scheduleSettingsUpdate(() => this.updateSettings(settings))
  }

  public identifyFeaturesAt = async (
    pixel: Pixel,
    signal?: AbortSignal
  ): Promise<MuseovirastoFeatureInfoResult> => {
    const references = new Map<string, FeatureReference>()
    this.map
      .getFeaturesAtPixel(pixel, {
        layerFilter: (layer) => layer === this.vectorLayer,
        hitTolerance: 15
      })
      .forEach((feature) => {
        if (references.size === 100 || !this.activeLogicalLayerId(feature)) {
          return
        }
        const sourceLayer = String(feature.get("layer") ?? "")
        const featureId = feature.getId()
        if (featureId === undefined) return
        const reference = { sourceLayer, featureId: String(featureId) }
        references.set(featureKey(reference), reference)
      })

    return fetchFeatureBatch(this.apiBase, references, signal)
  }

  public findFeatures = (
    searchText: string,
    settings: Settings,
    signal?: AbortSignal
  ) => {
    const { enabled, selectedLayers } = settings.museovirasto
    return searchFeatures(
      this.apiBase,
      searchText,
      enabled ? selectedLayers : [],
      signal
    )
  }

  public findFeaturesByRegister = (
    references: RegisterReference[],
    signal?: AbortSignal
  ) => findFeaturesByRegister(this.apiBase, references, signal)

  public selectedFeatureLayersChanged = (settings: Settings): void =>
    this.scheduleSettingsUpdate(settings)
  public selectedMuinaisjaannosTypesChanged = (settings: Settings): void =>
    this.scheduleSettingsUpdate(settings)
  public selectedMuinaisjaannosDatingsChanged = (settings: Settings): void =>
    this.scheduleSettingsUpdate(settings)
  public opacityChanged = (settings: Settings): void => {
    this.layerGroup.setOpacity(settings.museovirasto.opacity)
  }
  public updateLayerVisibility = (settings: Settings): void =>
    this.updateSettings(settings)
  public getLayer = (): LayerGroup => this.layerGroup
}

function createMuseovirastoStyle(id: string, source: string): Style {
  const color = museovirastoColor(id)
  if (/_piste(?:et)?$/.test(source)) return createMuseovirastoPointStyle(id)
  if (/_alue(?:et)?$/.test(source)) {
    if (id.includes("havaintokohde")) {
      return new Style({ fill: new Fill({ color: "#aaaaaa" }) })
    }
    return new Style({
      fill: new Fill({ color: createMuseovirastoAreaPattern(color) }),
      stroke: new Stroke({ color, width: 1, lineJoin: "bevel" })
    })
  }
  return new Style({ stroke: new Stroke({ color, width: 2.5 }) })
}

function createMuseovirastoPointStyle(id: string): Style {
  const stroke = new Stroke({ color: "#161616", width: 1 })
  const fill = new Fill({ color: museovirastoColor(id) })
  // OpenLayersin vektoritiilien osumahaku tarvitsee tämän myös ilman declutteria.
  const options = { fill, stroke, declutterMode: "none" as const }
  if (id.includes("alakohde")) {
    return new Style({
      image: new RegularShape({
        points: 5,
        radius: 7,
        radius2: 3,
        ...options
      })
    })
  }
  if (id.includes("maailmanperinto")) {
    return new Style({
      image: new RegularShape({ points: 5, radius: 7, ...options })
    })
  }
  if (id.includes("havaintokohde")) {
    return new Style({
      image: new RegularShape({
        points: 4,
        radius: 6,
        angle: Math.PI / 4,
        ...options
      })
    })
  }
  return new Style({ image: new CircleStyle({ radius: 5, ...options }) })
}

function museovirastoColor(id: string): string {
  if (id.includes("muu_kulttuuriperinto")) return "#b67f4a"
  if (id.includes("mahdollinen")) return "#cc00ff"
  if (id.includes("loytopaikka")) return "#ff7f01"
  if (id.includes("luonnonmuodostuma")) return "#01c6ff"
  if (id.includes("poistettu")) return "#908e8e"
  if (id.includes("muu_kohde")) return "#b5b5b5"
  if (id.includes("rky")) return "#0070ff"
  if (id.includes("suojellut_rakennukset")) return "#38a800"
  if (id.includes("maailmanperinto")) return "#ffab00"
  if (id.includes("vark")) return "#8400a8"
  return "#ff0000"
}

function createMuseovirastoAreaPattern(color: string): CanvasPattern {
  const size = 16
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext("2d")
  if (!context)
    throw new Error(
      "Canvas 2D context is required for Museovirasto area styles"
    )
  context.strokeStyle = color
  context.lineWidth = 1
  context.beginPath()
  context.moveTo(0, 0)
  context.lineTo(size, size)
  context.moveTo(size, 0)
  context.lineTo(0, size)
  context.stroke()
  const pattern = context.createPattern(canvas, "repeat")
  if (!pattern)
    throw new Error("Canvas pattern is required for Museovirasto area styles")
  return pattern
}
