import type { FeatureCollection } from "geojson"
import type { Coordinate } from "ol/coordinate"
import { containsCoordinate } from "ol/extent"
import type View from "ol/View"
import { queryableLounaistietoLayers } from "../../common/layers.types"
import { readLounaistietoFeature } from "../../common/lounaistieto"
import LayerGroup from "ol/layer/Group"
import TileLayer from "ol/layer/Tile"
import TileWMS from "ol/source/TileWMS"
import {
  LounaistietoHistoricalMap as HistoricalMap,
  LounaistietoLayer as Layer
} from "../../common/layers.types"
import type { Settings } from "../../store/storeTypes"

interface Dataset {
  name: string
  url: string
  extent: number[]
  maxResolution?: number
}

interface LayerSelection {
  enabled: boolean
  opacity: number
  selectedLayers: readonly string[]
}

class LounaistietoLayers {
  private readonly group: LayerGroup
  private readonly layers = new Map<string, TileLayer<TileWMS>>()

  constructor(
    datasets: Dataset[],
    private readonly selectSettings: (settings: Settings) => LayerSelection,
    settings: Settings,
    updateTileLoadingStatus: (loading: boolean) => void
  ) {
    for (const { name, url, extent, maxResolution } of datasets) {
      const source = new TileWMS({
        url,
        params: { LAYERS: name, VERSION: "1.1.1", TILED: true },
        serverType: "geoserver"
      })
      source.on("tileloadstart", () => updateTileLoadingStatus(true))
      source.on(["tileloadend", "tileloaderror"], () =>
        updateTileLoadingStatus(false)
      )
      this.layers.set(name, new TileLayer({ source, extent, maxResolution }))
    }
    this.group = new LayerGroup({
      layers: [...this.layers.values()],
      opacity: selectSettings(settings).opacity
    })
    this.updateLayerVisibility(settings)
  }

  updateLayerVisibility(settings: Settings) {
    const { enabled, selectedLayers } = this.selectSettings(settings)
    this.group.setVisible(enabled && selectedLayers.length > 0)
    for (const [name, layer] of this.layers) {
      layer.setVisible(selectedLayers.includes(name))
    }
  }

  async identifyFeaturesAt(coordinate: Coordinate, view: View) {
    const resolution = view.getResolution()
    if (!resolution || !this.group.getVisible() || !this.group.getOpacity())
      return []

    const requests = queryableLounaistietoLayers.map(async (name) => {
      const layer = this.layers.get(name)
      if (!layer) return []
      const extent = layer.getExtent()
      if (
        !layer.getVisible() ||
        resolution >= layer.getMaxResolution() ||
        (extent && !containsCoordinate(extent, coordinate))
      )
        return []
      const url = layer
        .getSource()
        ?.getFeatureInfoUrl(coordinate, resolution, view.getProjection(), {
          INFO_FORMAT: "application/json",
          FEATURE_COUNT: 20,
          BUFFER: 6
        })
      if (!url) return []
      const response = await fetch(url, { signal: AbortSignal.timeout(6000) })
      if (!response.ok) throw new Error(response.statusText)
      const data: FeatureCollection = await response.json()
      return data.features.flatMap((feature) =>
        readLounaistietoFeature(feature, name)
      )
    })
    // Keep hits from other layers if a WMS request fails.
    const results = await Promise.allSettled(requests)
    return results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : []
    )
  }

  opacityChanged(settings: Settings) {
    this.group.setOpacity(this.selectSettings(settings).opacity)
  }

  getLayer() {
    return this.group
  }
}

// EPSG:3067 bounds from the respective WMS services.
export function createLounaistietoLayers(
  settings: Settings,
  updateTileLoadingStatus: (loading: boolean) => void
) {
  const { historicalAtlases, landscapeHistory, satakuntaHeritage } = settings
  // WMS scale denominator multiplied by the OGC standard pixel size in metres.
  const heritageMaxResolution = 149000 * 0.00028
  return {
    historicalAtlases: new LounaistietoLayers(
      [
        {
          name: HistoricalMap.Kalmberg,
          url: historicalAtlases.url.kalmberg,
          extent: [163720, 6743969, 331085, 6923382]
        },
        {
          name: HistoricalMap.Satakunta,
          url: historicalAtlases.url.senate,
          extent: [182665, 6749471, 292004, 6887538]
        },
        {
          name: HistoricalMap.VarsinaisSuomi,
          url: historicalAtlases.url.senate,
          extent: [231846, 6657727, 332202, 6746696]
        }
      ],
      ({ historicalAtlases: { enabled, opacity, selectedLayer } }) => ({
        enabled,
        opacity,
        selectedLayers: [selectedLayer]
      }),
      settings,
      updateTileLoadingStatus
    ),
    landscapeHistory: new LounaistietoLayers(
      [
        {
          name: HistoricalMap.LandscapeHistory,
          url: landscapeHistory.url.map,
          extent: [167387, 6628922, 332255, 6786161]
        },
        {
          name: Layer.LandscapeCoverage,
          url: landscapeHistory.url.coverage,
          extent: [140856, 6606082, 331388, 6793710]
        }
      ],
      (settings) => settings.landscapeHistory,
      settings,
      updateTileLoadingStatus
    ),
    satakuntaHeritage: new LounaistietoLayers(
      [
        {
          name: Layer.HeritageAreas,
          url: satakuntaHeritage.url,
          extent: [197862, 6762780, 282243, 6907238],
          maxResolution: heritageMaxResolution
        },
        {
          name: Layer.HeritageSettlements,
          url: satakuntaHeritage.url,
          extent: [203349, 6788675, 269780, 6861591],
          maxResolution: heritageMaxResolution
        },
        {
          name: Layer.HeritageSites,
          url: satakuntaHeritage.url,
          extent: [191634, 6768002, 283516, 6908598],
          maxResolution: heritageMaxResolution
        },
        {
          name: Layer.Roads,
          url: satakuntaHeritage.url,
          extent: [203506, 6761230, 283550, 6916103]
        },
        {
          name: Layer.Shoreline,
          url: satakuntaHeritage.url,
          extent: [196552, 6780319, 221051, 6842117]
        }
      ],
      (settings) => settings.satakuntaHeritage,
      settings,
      updateTileLoadingStatus
    )
  }
}
