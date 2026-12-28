import { LRUCache } from "lru-cache"
import LayerGroup from "ol/layer/Group"
import {
  MaannousuInfoGlacialLayer,
  type MaannousuInfoLayer
} from "../../common/layers.types"
import { isMobileDevice } from "../../common/util/deviceDetectionUtil"
import { isWebGLSupported } from "../../common/util/webGLUtils"
import type { Settings } from "../../store/storeTypes"
import MaannousuInfoGlacialTileLayer from "./MaannousuInfoGlacialTileLayer"
import MaannousuInfoTileLayer from "./MaannousuInfoTileLayer"

const glacialYears = new Set<string>(Object.values(MaannousuInfoGlacialLayer))
type YearLayer = MaannousuInfoTileLayer | MaannousuInfoGlacialTileLayer

interface Options {
  kind: "terrain" | "ice"
  onMapRenderCompleteOnce: (callback: () => void) => void
  updateTileLoadingStatus?: (loading: boolean) => void
}

export default class MaannousuInfoTileLayerGroup {
  private readonly layerGroup = new LayerGroup()
  private readonly layers: LRUCache<MaannousuInfoLayer, YearLayer>
  private pending?: YearLayer

  constructor(
    settings: Settings,
    private readonly options: Options
  ) {
    // Limit GeoTIFF memory use, especially on older mobile devices.
    this.layers = new LRUCache({
      max: options.kind === "ice" || isMobileDevice() ? 5 : 10,
      dispose: (layer) => this.layerGroup.getLayers().remove(layer.getLayer())
    })
    this.onYearChange(settings)
  }

  getLayerGroup(): LayerGroup {
    return this.layerGroup
  }

  onYearChange(settings: Settings): void {
    if (!settings.maannousuInfo.enabled || !isWebGLSupported()) return

    const year = settings.maannousuInfo.selectedLayer
    const ice = this.options.kind === "ice"
    const supported = ice
      ? glacialYears.has(year)
      : Number(year) !== new Date().getFullYear()

    this.finishLoading()
    if (!supported) {
      this.showOnly(undefined)
      return
    }

    const cached = this.layers.get(year)
    if (cached) {
      this.showOnly(cached)
      return
    }

    // Creating a GeoTIFF source starts the download immediately.
    const layer = ice
      ? new MaannousuInfoGlacialTileLayer(year)
      : new MaannousuInfoTileLayer(year, settings)
    this.layers.set(year, layer)
    this.pending = layer
    this.options.updateTileLoadingStatus?.(true)

    // Keep the previous year visible until the new one has rendered.
    layer.getSource().once("tileloadend", () => {
      this.options.onMapRenderCompleteOnce(() => {
        if (this.pending !== layer) return
        this.showOnly(layer)
        this.finishLoading()
      })
    })
    this.layerGroup.getLayers().push(layer.getLayer())
  }

  private finishLoading() {
    if (!this.pending) return
    this.pending = undefined
    this.options.updateTileLoadingStatus?.(false)
  }

  private showOnly(selected: YearLayer | undefined) {
    this.layers.forEach((layer) =>
      layer.getLayer().setVisible(layer === selected)
    )
  }

  updateLayerVisibility(settings: Settings): void {
    if (settings.maannousuInfo.enabled) {
      this.onYearChange(settings)
    } else {
      this.finishLoading()
      this.layers.clear()
    }
  }

  opacityChanged(settings: Settings): void {
    this.layerGroup.setOpacity(settings.maannousuInfo.opacity)
  }

  updateLayerStyles(settings: Settings): void {
    this.layers.forEach((layer) => {
      if (layer instanceof MaannousuInfoTileLayer)
        layer.updateLayerStyle(settings)
    })
  }
}
