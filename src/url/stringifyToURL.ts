import type { StringifiableRecord } from "query-string"
import {
  linkedFeatureParams,
  parseURLParams,
  stringifyURLParamsToHash
} from "../common/util/URLHashHelper"
import type { Settings } from "../store/storeTypes"
import { fields } from "./fields"
import { EMPTY_SELECTION } from "./types"

function sameArray(
  key: string,
  a: (number | string)[],
  b: (number | string)[]
) {
  if (a.length !== b.length) return false
  if (key === "center") return a.every((value, i) => value === b[i])

  // Layer and filter selections are unordered.
  const selected = new Set(a)
  return b.every((value) => selected.has(value))
}

export const updateSettingsToURL = (
  initialSettings: Settings,
  currentSettings: Settings
): void => {
  // Overwrite known fields while preserving unrelated parameters.
  const params: StringifiableRecord = parseURLParams()
  delete params.helsinkiLayer
  delete params.helsinkiFortificationsEnabled
  for (const { key, get } of fields) {
    const value = get(currentSettings)
    const initial = get(initialSettings)
    if (
      value === initial ||
      (Array.isArray(value) &&
        Array.isArray(initial) &&
        sameArray(key, value, initial))
    ) {
      params[key] = undefined
    } else {
      params[key] =
        Array.isArray(value) && !value.length ? EMPTY_SELECTION : value
    }
  }

  // An explicit false distinguishes a remembered map from an older active link.
  if (
    params.helsinkiHistoricalMap &&
    !currentSettings.helsinki.historicalMapEnabled
  ) {
    params.helsinkiHistoricalMapEnabled = false
  }

  window.location.hash = stringifyURLParamsToHash({
    ...params,
    ...linkedFeatureParams(currentSettings.linkedFeature)
  })
}
