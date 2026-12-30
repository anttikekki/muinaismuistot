import type { InventoryFeature } from "./inventory"
import type { AtlasFeature } from "./uusimaa"
import type { LounaistietoFeature } from "./lounaistieto"
import type { ModelFeature } from "./3dModels.types"
import { AhvenanmaaFeature } from "./ahvenanmaa.types"
import { MaalinnoitusFeature } from "./maalinnoitusHelsinki.types"
import { MaisemanMuistiFeature } from "./maisemanMuisti.types"
import { MuseovirastoFeature } from "./museovirasto.types"
import { ViabundusFeature } from "./viabundus.types"

export type MapFeature = GeoJSONFeature | AhvenanmaaFeature

export type GeoJSONFeature =
  | MuseovirastoFeature
  | MaalinnoitusFeature
  | MaisemanMuistiFeature
  | ModelFeature
  | ViabundusFeature
  | InventoryFeature
  | AtlasFeature
  | LounaistietoFeature

export const isGeoJSONFeature = (
  feature: MapFeature
): feature is GeoJSONFeature => "properties" in feature

export type EsriJSONFeature = AhvenanmaaFeature

export const isEsriJSONFeature = (
  feature: MapFeature
): feature is EsriJSONFeature => "attributes" in feature
