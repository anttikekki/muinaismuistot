import type { FeatureCollection, Geometry } from "geojson"
import type { Coordinate } from "ol/coordinate"
import { containsCoordinate } from "ol/extent"
import TileLayer from "ol/layer/Tile"
import TileArcGISRest from "ol/source/TileArcGISRest"
import type View from "ol/View"
import { UusimaaLayer } from "../../common/layers.types"
import type { AtlasFeature, AtlasProperties } from "../../common/uusimaa"
import type { Settings } from "../../store/storeTypes"

const service =
  "https://kartta.uudenmaanliitto.fi/arcgis/rest/services/AvoimetAineistot/Kuninkaan_kartasto/MapServer"
const layerIds = {
  [UusimaaLayer.Places]: 1,
  [UusimaaLayer.Roads]: 2,
  [UusimaaLayer.Areas]: 3
}
// EPSG:3067 bounds including a margin for symbols at the edge.
const extent = [266000, 6635000, 476000, 6747000]

export default class UusimaaAtlas {
  private readonly source = new TileArcGISRest({ url: service, wrapX: false })
  private readonly layer = new TileLayer({ source: this.source, extent })
  private selected: UusimaaLayer[] = []

  constructor(settings: Settings, onLoading: (loading: boolean) => void) {
    this.source.on("tileloadstart", () => onLoading(true))
    this.source.on(["tileloadend", "tileloaderror"], () => onLoading(false))
    this.updateLayerVisibility(settings)
    this.opacityChanged(settings)
  }

  getLayer() {
    return this.layer
  }

  updateLayerVisibility({ uusimaa }: Settings) {
    this.selected = uusimaa.selectedLayers
    this.layer.setVisible(uusimaa.enabled && this.selected.length > 0)
    this.source.updateParams({
      LAYERS: "show:" + this.selected.map((layer) => layerIds[layer]).join(",")
    })
  }

  opacityChanged({ uusimaa }: Settings) {
    this.layer.setOpacity(uusimaa.opacity)
  }

  identifyFeaturesAt([x, y]: Coordinate, view: View) {
    const resolution = view.getResolution()
    if (
      !resolution ||
      !this.layer.getOpacity() ||
      !containsCoordinate(extent, [x, y])
    )
      return []
    return this.query(this.selected, (layer) => {
      // ArcGIS tests the point coordinate, not the rendered marker.
      const tolerancePx = layer === UusimaaLayer.Places ? 15 : 6
      const buffer = tolerancePx * resolution
      return {
        geometryType: "esriGeometryEnvelope",
        geometry: [x - buffer, y - buffer, x + buffer, y + buffer].join(","),
        inSR: "3067",
        spatialRel: "esriSpatialRelIntersects"
      }
    })
  }

  findFeatures(text: string, signal: AbortSignal) {
    const name = text.trim().toUpperCase().replaceAll("'", "''")
    if (!name || /[%_]/.test(name)) return []
    // Area polygons have no name field.
    return this.query(
      this.selected.filter((layer) => layer !== UusimaaLayer.Areas),
      () => ({ where: `UPPER(NIMI) LIKE '%${name}%'` }),
      signal
    )
  }

  private async query(
    layers: UusimaaLayer[],
    filter: (layer: UusimaaLayer) => Record<string, string>,
    signal?: AbortSignal
  ) {
    if (!this.layer.getVisible()) return []
    const timeout = AbortSignal.timeout(6000)
    const requests = layers.map(async (atlasLayer): Promise<AtlasFeature[]> => {
      const params = new URLSearchParams({
        ...filter(atlasLayer),
        outSR: "3067",
        outFields: "*",
        resultRecordCount: "50",
        f: "geojson"
      })
      const response = await fetch(
        `${service}/${layerIds[atlasLayer]}/query?${params}`,
        {
          signal: signal ? AbortSignal.any([signal, timeout]) : timeout
        }
      )
      if (!response.ok) throw new Error(response.statusText)
      const data: FeatureCollection<Geometry, AtlasProperties> =
        await response.json()
      return data.features
        .filter((feature) => feature.geometry)
        .map((feature) => ({
          ...feature,
          models: [],
          maisemanMuisti: [],
          id: `uusimaa.${atlasLayer}.${feature.properties.OBJECTID}`,
          properties: { ...feature.properties, atlasLayer }
        }))
    })
    const results = await Promise.allSettled(requests)
    return results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : []
    )
  }
}
