import { parseURLParams } from "../common/util/URLHashHelper"
import { initialSettings } from "../store/initialSettings"
import { actions, rootReducer } from "../store/settingsSlice"
import type { Settings } from "../store/storeTypes"
import { fields } from "./fields"
import { parseURLSettings } from "./schema"

export const getSettingsFromURL = (): Settings => {
  const params = parseURLSettings(parseURLParams())
  // Legacy links could hide fortifications while retaining a selection.
  if (params.helsinkiFortificationsEnabled === false) {
    params.helsinkiFortificationLayer = []
  } else {
    params.helsinkiFortificationLayer ??= params.helsinkiLayer
  }
  // Older links used the map name alone to enable the overlay.
  if (
    params.helsinkiHistoricalMap &&
    params.helsinkiHistoricalMapEnabled == null
  ) {
    params.helsinkiHistoricalMapEnabled = true
  }
  const settings = fields.reduce(
    (state, field) => field.apply(state, params),
    initialSettings
  )

  // A linked feature requires both coordinates, even when it has an ID.
  const { x, y, linkedFeatureLayer, linkedFeatureId, linkedFeatureName } =
    params
  if (x === undefined || y === undefined) return settings

  return rootReducer(
    settings,
    actions.setLinkedFeature({
      coordinates: [x, y],
      layer: linkedFeatureLayer,
      id: linkedFeatureId,
      name: linkedFeatureName
    })
  )
}
