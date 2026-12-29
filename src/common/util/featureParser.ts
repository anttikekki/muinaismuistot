import { isLounaistietoFeature } from "../lounaistieto"
import { getLayerRegisterName } from "./featureParsers/registerNames"
import type { TFunction } from "i18next"
import { isModelFeature } from "../3dModels.types"
import { isAhvenanmaaFeature } from "../ahvenanmaa.types"
import {
  type FeatureLayer,
  HelsinkiFortificationLayer,
  type Language
} from "../layers.types"
import { isMaalinnoitusKarttatekstiFeature } from "../maalinnoitusHelsinki.types"
import { isMaisemanMuistiFeature } from "../maisemanMuisti.types"
import { type MapFeature, isGeoJSONFeature } from "../mapFeature.types"
import { isViabundusFeature } from "../viabundus.types"
import { parseAhvenanmaa } from "./featureParsers/ahvenanmaa"
import { parseHelsinki } from "./featureParsers/helsinki"
import { parseMaisemanMuisti, parseModel } from "./featureParsers/localData"
import { parseMuseovirasto } from "./featureParsers/museovirasto"
import type { ParsedFeature } from "./featureParsers/types"
import { parseViabundus } from "./featureParsers/viabundus"

export {
  getAhvenanmaaForminnenTypeText,
  getAhvenanmaaForminneDatingText
} from "./featureParsers/ahvenanmaa"
export * from "./featureParsers/archaeology"
export {
  getFeatureLocation,
  getGeoJSONFeatureLocation
} from "./featureParsers/geometry"
export { getGeoJSONDataLatestUpdateDate } from "./featureParsers/localData"
export {
  getMuinaisjaannosRegisterUrl,
  getVARKRegisterUrl
} from "./featureParsers/museovirasto"
export { getLayerRegisterName } from "./featureParsers/registerNames"
export { trim } from "./featureParsers/trim"

function parseFeature(feature: MapFeature): ParsedFeature | undefined {
  if (isAhvenanmaaFeature(feature)) return parseAhvenanmaa(feature)
  if (!isGeoJSONFeature(feature)) return undefined
  if (isLounaistietoFeature(feature)) {
    const { sourceLayer, name, municipality, type } = feature.properties
    return {
      layer: sourceLayer,
      registerId: feature.id,
      uniqueId: feature.id,
      name: (t) => name || type || getLayerRegisterName(t, sourceLayer),
      typeName: (t) => getLayerRegisterName(t, sourceLayer),
      municipality
    }
  }
  if (isModelFeature(feature)) return parseModel(feature)
  if (isMaisemanMuistiFeature(feature)) return parseMaisemanMuisti(feature)
  if (isViabundusFeature(feature)) return parseViabundus(feature)
  return parseMuseovirasto(feature) ?? parseHelsinki(feature)
}

export function getFeatureIdentity(feature: MapFeature) {
  const parsed = parseFeature(feature)
  if (!parsed) throw new Error(`Tuntematon feature: ${JSON.stringify(feature)}`)
  const { layer, registerId, uniqueId } = parsed
  return { layer, registerId, uniqueId }
}

export function getFeatureLayer(feature: MapFeature): FeatureLayer {
  // Map labels have a layer but no register entry.
  if (isGeoJSONFeature(feature) && isMaalinnoitusKarttatekstiFeature(feature)) {
    return HelsinkiFortificationLayer.Maalinnoitus_karttatekstit
  }
  return getFeatureIdentity(feature).layer
}

export const getFeatureRegisterID = (feature: MapFeature) =>
  getFeatureIdentity(feature).registerId
export const getFeatureUniqueLayerID = (feature: MapFeature) =>
  getFeatureIdentity(feature).uniqueId
export const getFeatureName = (t: TFunction, feature: MapFeature) =>
  parseFeature(feature)?.name(t) ?? ""
export const getFeatureTypeName = (t: TFunction, feature: MapFeature) =>
  parseFeature(feature)?.typeName(t) ?? ""
export const getFeatureMunicipality = (feature: MapFeature) =>
  parseFeature(feature)?.municipality
export const getFeatureRegisterURL = (feature: MapFeature, lang: Language) =>
  parseFeature(feature)?.registerUrl?.(lang)

export function getFeatureRegisterName(t: TFunction, feature: MapFeature) {
  const key = parseFeature(feature)?.registerName
  return key ? t(`details.registerLink.${key}`) : ""
}
