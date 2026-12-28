import Feature, { FeatureLike } from "ol/Feature"
import Geometry from "ol/geom/Geometry"
import VectorLayer from "ol/layer/Vector"
import type VectorSource from "ol/source/Vector"
import Circle from "ol/style/Circle"
import Fill from "ol/style/Fill"
import RegularShape from "ol/style/RegularShape"
import Stroke from "ol/style/Stroke"
import Style from "ol/style/Style"
import {
  ModelFeature,
  ModelFeatureProperties
} from "../../common/3dModels.types"
import {
  AhvenanmaaLayer,
  FeatureLayer,
  MuseovirastoLayer
} from "../../common/layers.types"
import { MapFeature } from "../../common/mapFeature.types"
import { getFeatureIdentity } from "../../common/util/featureParser"
import { Settings } from "../../store/storeTypes"
import { createGeoJSONLoader } from "./loadGeoJSON"

export default class ModelsLayer {
  private readonly layer: VectorLayer<VectorSource<Feature<Geometry>>>
  private readonly featuresForRegisterId = new Map<string, ModelFeature[]>()

  public constructor(settings: Settings) {
    this.layer = new VectorLayer({
      visible: settings.models.enabled,
      style: this.styleForFeature
    })

    const load = createGeoJSONLoader<ModelFeature>(
      settings.models.url.geojson,
      (source, features) => {
        for (const feature of features) {
          const id = String(feature.properties.registryItem.id)
          const entries = this.featuresForRegisterId.get(id)
          if (entries) entries.push(feature)
          else this.featuresForRegisterId.set(id, [feature])
        }
        this.layer.setSource(source)
      }
    )
    void load()
  }

  private styleForFeature = (feature: FeatureLike) => {
    const properties = feature.getProperties() as ModelFeatureProperties

    switch (properties.registryItem.type) {
      case MuseovirastoLayer.Muinaisjaannokset_piste:
        return muinaisjaannoksetPisteStyle
      case MuseovirastoLayer.Suojellut_rakennukset_piste:
        return suojellutRakennuksetPisteStyle
      case MuseovirastoLayer.RKY_alue:
        return rkyAlueStyle
      case AhvenanmaaLayer.Fornminnen:
      case AhvenanmaaLayer.MaritimaFornminnen:
        return ahvenanmaaAlueStyle
      default:
        return undefined
    }
  }

  public updateLayerVisibility = (settings: Settings) => {
    const {
      models: { enabled }
    } = settings
    this.layer.setVisible(enabled)
  }

  public getFeaturesForFeatureRegisterId = (
    id: string,
    layer: FeatureLayer
  ): ModelFeature[] => {
    const models = this.featuresForRegisterId.get(id) || []
    return models.filter((m) => m.properties.registryItem.type === layer)
  }

  public addModelsToFeature = <T extends MapFeature>(feature: T): T => {
    const { registerId, layer } = getFeatureIdentity(feature)
    return {
      ...feature,
      models: this.getFeaturesForFeatureRegisterId(registerId, layer)
    }
  }

  public getLayer = (): VectorLayer<VectorSource<Feature<Geometry>>> =>
    this.layer
}

const muinaisjaannoksetPisteStyle: Style[] = [
  new Style({
    image: new Circle({
      radius: 11,
      fill: new Fill({
        color: "black"
      })
    })
  }),
  new Style({
    image: new Circle({
      radius: 5,
      fill: new Fill({
        color: "#FF0000"
      })
    })
  })
]

const suojellutRakennuksetPisteStyle: Style[] = [
  new Style({
    image: new RegularShape({
      points: 4,
      radius: 12,
      angle: Math.PI / 4,
      fill: new Fill({ color: "black" })
    })
  }),
  new Style({
    image: new RegularShape({
      points: 4,
      radius: 5,
      angle: Math.PI / 4,
      fill: new Fill({ color: "#37a800" })
    })
  })
]

const rkyAlueStyle: Style[] = [
  new Style({
    stroke: new Stroke({ color: "black", width: 4 }),
    fill: new Fill({
      /**
       * Polygon feature transparent fill is required or this layers getFeaturesAtPixel() wont find
       * polygon features if center of the feature is clicked. Fill fixes this.
       */
      color: "rgba(255, 255, 255, 0.01)"
    })
  })
]

const ahvenanmaaAlueStyle: Style[] = [
  new Style({
    stroke: new Stroke({ color: "black", width: 12 }),
    fill: new Fill({
      /**
       * Polygon feature transparent fill is required or this layers getFeaturesAtPixel() wont find
       * polygon features if center of the feature is clicked. Fill fixes this.
       */
      color: "rgba(255, 255, 255, 0.01)"
    })
  })
]
