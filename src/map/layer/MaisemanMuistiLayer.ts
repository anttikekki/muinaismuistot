import Feature from "ol/Feature"
import Geometry from "ol/geom/Geometry"
import VectorLayer from "ol/layer/Vector"
import type VectorSource from "ol/source/Vector"
import Fill from "ol/style/Fill"
import RegularShape from "ol/style/RegularShape"
import Stroke from "ol/style/Stroke"
import Style from "ol/style/Style"
import { MaisemanMuistiFeature } from "../../common/maisemanMuisti.types"
import { MapFeature } from "../../common/mapFeature.types"
import { getFeatureRegisterID } from "../../common/util/featureParser"
import { Settings } from "../../store/storeTypes"
import { createGeoJSONLoader } from "./loadGeoJSON"

export default class MaisemanMuistiLayer {
  private readonly layer: VectorLayer<VectorSource<Feature<Geometry>>>
  private readonly style: Style
  private readonly featuresForRegisterId = new Map<
    string,
    MaisemanMuistiFeature[]
  >()

  public constructor(settings: Settings) {
    this.style = new Style({
      image: new RegularShape({
        fill: new Fill({ color: "#f1615b" }),
        stroke: new Stroke({
          color: "black",
          width: 1
        }),
        points: 5,
        radius: 15,
        radius2: 8,
        angle: 0
      })
    })

    this.layer = new VectorLayer({
      style: this.style,
      visible: settings.maisemanMuisti.enabled
    })

    const load = createGeoJSONLoader<MaisemanMuistiFeature>(
      settings.maisemanMuisti.url.geojson,
      (source, features) => {
        for (const feature of features) {
          const id = String(feature.properties.id)
          const entries = this.featuresForRegisterId.get(id)
          if (entries) entries.push(feature)
          else this.featuresForRegisterId.set(id, [feature])
        }
        this.layer.setSource(source)
      }
    )
    void load()
  }

  public updateLayerVisibility = (settings: Settings) => {
    const {
      maisemanMuisti: { enabled }
    } = settings
    this.layer.setVisible(enabled)
  }

  public getFeaturesForFeatureRegisterId = (
    id: string
  ): MaisemanMuistiFeature[] => {
    return this.featuresForRegisterId.get(id) || []
  }

  public addMaisemanMuistiFeaturesToFeature = <T extends MapFeature>(
    feature: T
  ): T => {
    return {
      ...feature,
      maisemanMuisti: this.getFeaturesForFeatureRegisterId(
        getFeatureRegisterID(feature)
      )
    }
  }

  public getLayer = (): VectorLayer<VectorSource<Feature<Geometry>>> =>
    this.layer
}
