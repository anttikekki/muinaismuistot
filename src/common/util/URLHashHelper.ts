import { Position } from "geojson"
import queryString from "query-string"
import { LinkedFeature } from "../../store/storeTypes"

const parseOptions = {
  arrayFormat: "comma",
  // Conversion belongs to the URL schema. Text can contain numbers or commas.
  types: {
    linkedFeatureId: "string",
    linkedFeatureName: "string",
    museovirastoApiBase: "string"
  }
} as const

// Parse each occurrence separately so a repeated key replaces its previous
// value without treating commas inside encoded list items as separators.
const parsePart = (part: string) =>
  Object.fromEntries(
    part
      .split("&")
      .flatMap((pair) => Object.entries(queryString.parse(pair, parseOptions)))
  )

export const parseURLParams = () => ({
  ...parsePart(window.location.search),
  ...parsePart(window.location.hash)
})

export const stringifyURLParamsToHash = (
  params: queryString.StringifiableRecord
): string =>
  `#${queryString.stringify(params, {
    arrayFormat: "comma"
  })}`

export const createLocationHash = (
  coordinates: [number, number] | Position
) => {
  return stringifyURLParamsToHash({
    ...parseURLParams(), // Keep old params
    x: coordinates[0],
    y: coordinates[1]
  })
}

export const linkedFeatureParams = (feature?: LinkedFeature) => ({
  x: feature?.coordinates[0],
  y: feature?.coordinates[1],
  linkedFeatureLayer: feature?.layer,
  linkedFeatureId: feature?.id,
  linkedFeatureName: feature?.name
})

export const createLinkedFeatureUrl = (linkedFeature: LinkedFeature) =>
  stringifyURLParamsToHash({
    ...parseURLParams(),
    ...linkedFeatureParams(linkedFeature)
  })
