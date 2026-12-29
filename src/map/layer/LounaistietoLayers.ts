import LayerGroup from "ol/layer/Group"
import TileLayer from "ol/layer/Tile"
import TileWMS from "ol/source/TileWMS"
import {
  LounaistietoHistoricalMap as HistoricalMap,
  LounaistietoLayer as Layer
} from "../../common/layers.types"
import type { Settings } from "../../store/storeTypes"

// EPSG:3067 bounds from each WMS service. Draw the line layers last.
const datasets = [
  {
    name: HistoricalMap.Kalmberg,
    service: "kalmberg",
    extent: [163720, 6743969, 331085, 6923382]
  },
  {
    name: HistoricalMap.Satakunta,
    service: "senate",
    extent: [182665, 6749471, 292004, 6887538]
  },
  {
    name: HistoricalMap.VarsinaisSuomi,
    service: "senate",
    extent: [231846, 6657727, 332202, 6746696]
  },
  {
    name: HistoricalMap.LandscapeHistory,
    service: "landscapeHistory",
    extent: [167387, 6628922, 332255, 6786161]
  },
  {
    name: Layer.LandscapeCoverage,
    service: "landscapeCoverage",
    extent: [140856, 6606082, 331388, 6793710]
  },
  {
    name: Layer.Roads,
    service: "satakunta",
    extent: [203506, 6761230, 283550, 6916103]
  },
  {
    name: Layer.Shoreline,
    service: "satakunta",
    extent: [196552, 6780319, 221051, 6842117]
  }
] as const

export default class LounaistietoLayers {
  private readonly group: LayerGroup

  constructor(
    settings: Settings,
    updateTileLoadingStatus: (loading: boolean) => void
  ) {
    const layers = datasets.map(({ name, service, extent }) => {
      const source = new TileWMS({
        url: settings.lounaistieto.url[service],
        params: { LAYERS: name, VERSION: "1.1.1", TILED: true },
        serverType: "geoserver"
      })
      source.on("tileloadstart", () => updateTileLoadingStatus(true))
      source.on(["tileloadend", "tileloaderror"], () =>
        updateTileLoadingStatus(false)
      )
      return new TileLayer({ source, extent: [...extent] })
    })
    this.group = new LayerGroup({
      layers,
      opacity: settings.lounaistieto.opacity
    })
    this.updateLayerVisibility(settings)
  }

  updateLayerVisibility({ lounaistieto }: Settings) {
    const { enabled, selectedLayers, historicalMap } = lounaistieto
    this.group.setVisible(enabled && selectedLayers.length > 0)
    datasets.forEach(({ name }, index) => {
      const visible =
        name === Layer.LandscapeCoverage ||
        name === Layer.Roads ||
        name === Layer.Shoreline
          ? selectedLayers.includes(name)
          : selectedLayers.includes(Layer.HistoricalMap) &&
            historicalMap === name
      this.group.getLayers().item(index).setVisible(visible)
    })
  }

  opacityChanged({ lounaistieto }: Settings) {
    this.group.setOpacity(lounaistieto.opacity)
  }

  getLayer() {
    return this.group
  }
}
