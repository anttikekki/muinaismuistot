import type { StartListening } from "../store"
import { actions } from "../store/settingsSlice"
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

export function registerSearchListener(
  startListening: StartListening,
  layers: MapLayers,
  showLoading: (show: boolean) => void
) {
  startListening({
    actionCreator: actions.searchFeatures,
    effect: async (action, api) => {
      api.cancelActiveListeners()
      showLoading(true)
      try {
        const searchResultFeatures = await searchFeatures(
          layers,
          action.payload,
          api.getState(),
          api.signal
        )
        if (!api.signal.aborted) {
          api.dispatch(actions.searchComplete(searchResultFeatures))
        }
      } catch (error) {
        if (!api.signal.aborted) throw error
      } finally {
        showLoading(false)
      }
    }
  })
}
