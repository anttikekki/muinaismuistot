import type { ModelFeature } from "../../3dModels.types"
import { MaisemanMuistiLayer, ModelLayer } from "../../layers.types"
import type { MaisemanMuistiFeature } from "../../maisemanMuisti.types"
import type { ParsedFeature } from "./types"

export function parseModel({
  properties: { registryItem, model }
}: ModelFeature): ParsedFeature {
  return {
    layer: ModelLayer.ModelLayer,
    registerId: String(registryItem.id),
    uniqueId: model.url.slice(model.url.lastIndexOf("/") + 1),
    municipality: registryItem.municipality,
    name: () => registryItem.name,
    typeName: (t) => t("details.3d.title")
  }
}

export function parseMaisemanMuisti({
  properties
}: MaisemanMuistiFeature): ParsedFeature {
  return {
    layer: MaisemanMuistiLayer.MaisemanMuisti,
    registerId: String(properties.id),
    uniqueId: String(properties.number),
    municipality: properties.municipality,
    name: () => `${properties.name}, ${properties.registerName}`,
    typeName: (t) =>
      `${t("data.featureType.Kiinteä muinaisjäännös")}, ${t("data.featureType.Valtakunnallisesti merkittävä muinaisjäännös")}`
  }
}
export const getGeoJSONDataLatestUpdateDate = (
  features: ModelFeature[]
): Date => {
  let dates = features.map((feature) =>
    new Date(feature.properties.createdDate).getTime()
  )
  dates = Array.from(new Set(dates)) // Make unique
  return new Date(Math.max.apply(null, dates))
}
