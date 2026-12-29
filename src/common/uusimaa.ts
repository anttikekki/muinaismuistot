import type { Feature, Geometry } from "geojson"
import type { FeatureSupplementaryData } from "./featureSupplementaryData.types"
import { UusimaaLayer } from "./layers.types"

export interface AtlasProperties {
  OBJECTID: number
  NIMI?: string
  TYYPPI: string
  TARKENNE?: string
  HUOMIOITA?: string
  HUOMIOT?: string
  LINJAUS?: string
  LEHTI_KK?: number
  LEHTI_KMK?: number
  LÄHDE?: string
  DIGITOINTI?: string
}

export type AtlasFeature = Feature<
  Geometry,
  AtlasProperties & { atlasLayer: UusimaaLayer }
> &
  FeatureSupplementaryData & { id: string }

export function isAtlasFeature(feature: Feature): feature is AtlasFeature {
  return Object.values(UusimaaLayer).includes(feature.properties?.atlasLayer)
}
