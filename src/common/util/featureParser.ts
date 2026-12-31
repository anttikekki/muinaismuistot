import {
  getLandscapeHistoryLegendEntry,
  landscapeHistorySymbolGroup
} from "../landscapeHistorySymbols"
import { getInventoryType } from "./featureParsers/inventory"
import { isInventoryFeature } from "../inventory"
import { isAtlasFeature } from "../uusimaa"
import { isLounaistietoFeature } from "../lounaistieto"
import { getLayerRegisterName } from "./featureParsers/registerNames"
import type { TFunction } from "i18next"
import { isModelFeature } from "../3dModels.types"
import { isAhvenanmaaFeature } from "../ahvenanmaa.types"
import {
  type FeatureLayer,
  HelsinkiFortificationLayer,
  LounaistietoHistoricalMap,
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
  if (isInventoryFeature(feature)) {
    const { inventoryLayer, name, municipality } = feature.properties
    return {
      layer: inventoryLayer,
      registerId: feature.id,
      uniqueId: feature.id,
      name: () => name,
      typeName: (t) =>
        [
          getLayerRegisterName(t, inventoryLayer),
          getInventoryType(t, feature.properties) ||
            t(`settings.inventory.${inventoryLayer}`)
        ]
          .filter(Boolean)
          .join(" · "),
      municipality
    }
  }
  if (isAtlasFeature(feature)) {
    const { atlasLayer, NIMI, TYYPPI, TARKENNE } = feature.properties
    const category = TARKENNE?.trim() || TYYPPI?.trim()
    return {
      layer: atlasLayer,
      registerId: feature.id,
      uniqueId: feature.id,
      name: (t) =>
        NIMI?.trim() || category || t(`settings.uusimaa.${atlasLayer}`),
      typeName: (t) =>
        [NIMI?.trim() && category, t("settings.uusimaa.title")]
          .filter(Boolean)
          .join(" · ")
    }
  }
  if (isLounaistietoFeature(feature)) {
    const { sourceLayer, name, municipality, type, village, symbolCategory } =
      feature.properties
    const categoryName = (t: TFunction) => {
      if (sourceLayer === LounaistietoHistoricalMap.LandscapeHistory) {
        const group = landscapeHistorySymbolGroup(feature.geometry.type)
        const entry = getLandscapeHistoryLegendEntry(
          group,
          symbolCategory ?? type
        )
        if (entry)
          return t(
            `settings.lounaistieto.landscapeSymbols.${group}.${entry[0]}`
          )
        return type || symbolCategory
          ? t("settings.lounaistieto.landscapeSymbols.point.0")
          : undefined
      }
      if (!type) return undefined
      const label = type[0].toLocaleUpperCase("fi") + type.slice(1)
      return t(
        `settings.lounaistieto.heritageSymbols.${type.toLowerCase()}`,
        label
      )
    }
    return {
      layer: sourceLayer,
      registerId: feature.id,
      uniqueId: feature.id,
      name: (t) => {
        if (name) return name
        const category = categoryName(t)
        const location = village ?? municipality
        return category
          ? [category, location].filter(Boolean).join(", ")
          : getLayerRegisterName(t, sourceLayer)
      },
      typeName: (t) =>
        [categoryName(t), getLayerRegisterName(t, sourceLayer)]
          .filter(Boolean)
          .join(" · "),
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
