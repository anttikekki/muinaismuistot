import { MapFeature } from "../mapFeature.types"
import { ModelFeature } from "../3dModels.types"
import { MuseovirastoLayer } from "../layers.types"
import { MaisemanMuistiFeature } from "../maisemanMuisti.types"

export function standaloneModels(
  hits: ModelFeature[],
  features: MapFeature[],
  bookFeatures: MaisemanMuistiFeature[]
): ModelFeature[] {
  const displayed = new Set(
    features.flatMap((feature) =>
      "models" in feature
        ? feature.models.map((model) => model.properties.model.url)
        : []
    )
  )
  const bookIds = new Set(
    bookFeatures.map((feature) => String(feature.properties.id))
  )
  const sites = new Map<string, ModelFeature>()
  for (const hit of hits) {
    const { registryItem, model } = hit.properties
    if (displayed.has(model.url)) continue
    if (
      registryItem.type === MuseovirastoLayer.Muinaisjaannokset_piste &&
      bookIds.has(String(registryItem.id))
    )
      continue
    // One panel per registry item, even if several models share the same location.
    sites.set(`${registryItem.type}:${registryItem.id}`, hit)
  }
  return [...sites.values()]
}
