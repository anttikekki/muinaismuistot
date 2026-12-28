import type { MapFeature } from "../common/mapFeature.types"
import type { MapLayers } from "./layers"

export function enrichFeatures(layers: MapLayers, features: MapFeature[]) {
  return features.map((feature) => {
    const withModels = layers.models.addModelsToFeature(feature)
    return layers.maisemanMuisti.addMaisemanMuistiFeaturesToFeature(withModels)
  })
}
