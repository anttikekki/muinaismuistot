import type { StoreListener } from "../store"
import { ActionTypeEnum } from "../store/actionTypes"
import type { Settings } from "../store/storeTypes"
import { enrichFeatures } from "./featureDetails"
import type { MapLayers } from "./layers"

async function searchFeatures(
  layers: MapLayers,
  searchText: string,
  settings: Settings,
  signal: AbortSignal
) {
  const [ahvenanmaa, museovirasto] = await Promise.all([
    layers.ahvenanmaa.findFeatures(searchText, settings, signal),
    layers.museovirasto.findFeatures(searchText, settings, signal)
  ])

  return enrichFeatures(layers, [
    ...ahvenanmaa.results,
    ...museovirasto.features,
    ...layers.viabundus.findFeatures(searchText, settings)
  ])
}

export function createSearchListener(
  layers: MapLayers,
  showLoading: (show: boolean) => void
): StoreListener {
  return {
    predicate: (action) => action.type === ActionTypeEnum.SEARCH_FEATURES,
    effect: async (action, api) => {
      if (action.type !== ActionTypeEnum.SEARCH_FEATURES) return
      api.cancelActiveListeners()
      showLoading(true)
      try {
        const searchResultFeatures = await searchFeatures(
          layers,
          action.searchText,
          api.getState(),
          api.signal
        )
        if (!api.signal.aborted) {
          api.dispatch({
            type: ActionTypeEnum.SEARCH_FEATURES_COMPLETE,
            searchResultFeatures
          })
        }
      } catch (error) {
        if (!api.signal.aborted) throw error
      } finally {
        showLoading(false)
      }
    }
  }
}
