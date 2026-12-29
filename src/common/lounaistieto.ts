import type { FeatureSupplementaryData } from "./featureSupplementaryData.types"
import type { Feature, Geometry } from "geojson"
import yPakkiIds from "./satakuntaYPakkiIds.json"
import {
  LounaistietoHistoricalMap as MapName,
  queryableLounaistietoLayers,
  type LounaistietoQueryLayer
} from "./layers.types"

export type LounaistietoFeature = Feature<
  Geometry,
  {
    sourceLayer: LounaistietoQueryLayer
    name?: string
    municipality?: string
    village?: string
    type?: string
    significance?: string
    summary?: string
    description?: string
    identifier?: string
    sourceMap?: string
    symbolCategory?: string
    yPakki?: {
      url: string
      direct: boolean
      excerpt: boolean
      newerInventory?: boolean
    }
  }
> &
  FeatureSupplementaryData & { id: string }

export function isLounaistietoFeature(
  feature: Feature
): feature is LounaistietoFeature {
  return queryableLounaistietoLayers.some(
    (layer) => feature.properties?.sourceLayer === layer
  )
}

export function readLounaistietoFeature(
  feature: Feature,
  sourceLayer: LounaistietoQueryLayer
): LounaistietoFeature[] {
  const { id, geometry, properties } = feature
  if (!id || !geometry || !properties) return []
  function text(...keys: string[]) {
    for (const key of keys) {
      const value = properties?.[key]
      if (typeof value !== "string") continue
      const cleaned = value.replace(/\v/g, " ").trim()
      if (cleaned && cleaned !== "0" && cleaned.toLowerCase() !== "null")
        return cleaned
    }
  }
  const isLandscapeHistory = sourceLayer === MapName.LandscapeHistory
  function landscapeFields() {
    const categoryField = geometry.type.endsWith("Polygon")
      ? "kohde_fi"
      : "kohteet_fi"
    const symbolCategory = properties?.[categoryField]
    const landscapeName = text("nimi")
    const mapTitle = text("kartan_nim", "kartans_na")
    const sourceMap = text("lähdekart", "källkarto", "lahdekarta", "lahdekart2")
    // The merged layers sometimes put the source map's heading in the name field.
    const shortName = ["tarkennus", "preciserin", "muu_nimi", "nimi"]
      .map((key) => text(key))
      .find(
        (value) =>
          value &&
          value.length <= 100 &&
          value !== mapTitle &&
          value !== sourceMap
      )
    return {
      name: shortName,
      type: text(categoryField, "kohde_fi", "karttecken", "karttamerk"),
      symbolCategory:
        typeof symbolCategory === "string" && symbolCategory.trim()
          ? symbolCategory
          : text("kohde_fi", "karttamerk"),
      municipality: text("kunta", "kommun"),
      village: text("kylä", "kyla", "by", "by_"),
      sourceMap,
      description:
        mapTitle ??
        (landscapeName && landscapeName.length > 100
          ? landscapeName
          : undefined)
    }
  }
  const fields = isLandscapeHistory
    ? landscapeFields()
    : {
        name: text("kohde", "aluenimi"),
        municipality: text("kunta_2011", "kulttuuri2"),
        type: text("kohdeluokk"),
        significance: text("arvoluokka"),
        summary: text("luonnehdin"),
        description: text("kohdekuvau"),
        identifier: text("sktunnus")
      }
  // Public Y-Pakki inventory pages matched by name, location or description.
  // Check the inventory ID as well because WMS feature IDs can change.
  const match = (yPakkiIds as Record<string, (number | string)[] | undefined>)[
    String(id)
  ]
  const direct = !!match && match[0] === properties.kohdeid
  // The DBF field holds 254 bytes, and a multibyte character may not fit at the end.
  const description = text("kohdekuvau")
  const excerpt =
    !!description &&
    new TextEncoder().encode(properties.kohdekuvau).length >= 253 &&
    !/[.!?]$/.test(description)
  const yPakki = isLandscapeHistory
    ? undefined
    : {
        url: direct
          ? `https://www.y-pakki.fi/to.aspx?id=${match[1]}`
          : "https://www.y-pakki.fi/",
        direct,
        excerpt,
        ...(direct && String(match[1]).startsWith("5.")
          ? { newerInventory: true }
          : {})
      }

  return [
    {
      type: "Feature",
      models: [],
      maisemanMuisti: [],
      id: String(id),
      geometry,
      properties: { sourceLayer, ...fields, yPakki }
    }
  ]
}
