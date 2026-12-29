import TileLayer from "ol/layer/Tile"
import TileWMS from "ol/source/TileWMS"
import type { Settings } from "../../store/storeTypes"

export default class VantaaTileLayer {
  private readonly source: TileWMS
  private readonly layer: TileLayer<TileWMS>

  constructor(
    { vantaa }: Settings,
    updateTileLoadingStatus: (loading: boolean) => void
  ) {
    this.source = new TileWMS({
      url: vantaa.url.wms,
      params: { LAYERS: `historia:${vantaa.selectedLayer}`, TILED: true },
      serverType: "geoserver"
    })
    this.source.on("tileloadstart", () => updateTileLoadingStatus(true))
    this.source.on(["tileloadend", "tileloaderror"], () =>
      updateTileLoadingStatus(false)
    )
    this.layer = new TileLayer({
      source: this.source,
      // Combined EPSG:3067 bounds from Vantaa WMS, including the wider King's Atlas.
      extent: [356616, 6663269, 416304, 6724560],
      opacity: vantaa.opacity,
      visible: vantaa.enabled
    })
  }

  selectedLayerChanged({ vantaa }: Settings) {
    this.source.updateParams({ LAYERS: `historia:${vantaa.selectedLayer}` })
  }

  updateLayerVisibility({ vantaa }: Settings) {
    this.layer.setVisible(vantaa.enabled)
  }

  opacityChanged({ vantaa }: Settings) {
    this.layer.setOpacity(vantaa.opacity)
  }

  getLayer() {
    return this.layer
  }
}
