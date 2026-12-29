import TileLayer from "ol/layer/Tile"
import TileWMS from "ol/source/TileWMS"
import type { Settings } from "../../store/storeTypes"

// EPSG:3067 bounds and request options from the cities' WMS capabilities.
const services = {
  espoo: {
    extent: [359624, 6658837, 384851, 6699144],
    prefix: "",
    params: { VERSION: "1.1.1" },
    serverType: undefined
  },
  vantaa: {
    extent: [356616, 6663269, 416304, 6724560],
    prefix: "historia:",
    params: { TILED: true },
    serverType: "geoserver" as const
  },
  turku: {
    extent: [195424, 6685079, 293154, 6759306],
    prefix: "",
    params: { VERSION: "1.1.1" },
    serverType: undefined
  }
}

export default class CityHistoricalMapLayer {
  private readonly source: TileWMS
  private readonly layer: TileLayer<TileWMS>

  constructor(
    private readonly city: keyof typeof services,
    settings: Settings,
    updateTileLoadingStatus: (loading: boolean) => void
  ) {
    const { url, selectedLayer, opacity, enabled } = settings[city]
    const { prefix, params, extent, serverType } = services[city]
    this.source = new TileWMS({
      url: url.wms,
      params: { ...params, LAYERS: prefix + selectedLayer },
      serverType
    })
    this.source.on("tileloadstart", () => updateTileLoadingStatus(true))
    this.source.on(["tileloadend", "tileloaderror"], () =>
      updateTileLoadingStatus(false)
    )
    this.layer = new TileLayer({
      source: this.source,
      extent,
      opacity,
      visible: enabled
    })
  }

  selectedLayerChanged(settings: Settings) {
    this.source.updateParams({
      LAYERS: services[this.city].prefix + settings[this.city].selectedLayer
    })
  }

  updateLayerVisibility(settings: Settings) {
    this.layer.setVisible(settings[this.city].enabled)
  }

  opacityChanged(settings: Settings) {
    this.layer.setOpacity(settings[this.city].opacity)
  }

  getLayer() {
    return this.layer
  }
}
