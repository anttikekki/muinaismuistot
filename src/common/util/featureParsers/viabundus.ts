import { ViabundusLayer } from "../../layers.types"
import {
  type ViabundusFeature,
  ViabundusFeatureType
} from "../../viabundus.types"
import type { ParsedFeature } from "./types"

// The first matching category determines the label for a place with several roles.
const placeTypes = [
  ["Is_Town", "town"],
  ["Is_Settlement", "settlement"],
  ["Is_Bridge", "bridge"],
  ["Is_Fair", "fair"],
  ["Is_Ferry", "ferry"],
  ["Is_Toll", "toll"],
  ["Is_Harbour", "harbour"]
] as const

export function parseViabundus({
  properties
}: ViabundusFeature): ParsedFeature {
  const id =
    properties.type === ViabundusFeatureType.townOutline
      ? properties.nodesid
      : properties.id
  const registerId = `${properties.type}-${id}`
  const identity = {
    layer: ViabundusLayer.Viabundus,
    registerId,
    uniqueId: registerId
  }
  switch (properties.type) {
    case ViabundusFeatureType.road:
      return {
        ...identity,
        name: (t) => t(`data.viabundus.road.${properties.roadType}`),
        typeName: (t) => t("data.featureType.viabundus-tieverkko")
      }
    case ViabundusFeatureType.townOutline:
      return {
        ...identity,
        name: () => properties.name,
        typeName: (t) => t("data.featureType.viabundus-kaupungin-rajat")
      }
    case ViabundusFeatureType.place:
      return {
        ...identity,
        name: () => properties.name,
        typeName: (t) => {
          const category = placeTypes.find(([flag]) => properties[flag])?.[1]
          return category
            ? `${t(`data.viabundus.place.${category}`)}, ${t("data.featureType.viabundus")}`
            : ""
        }
      }
  }
}
