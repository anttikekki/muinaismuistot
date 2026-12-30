import type { MapFeature } from "../common/mapFeature.types"
import type { StartListening } from "../store"
import { actions } from "../store/settingsSlice"
import type { Settings } from "../store/storeTypes"
import { enrichFeatures } from "./featureDetails"
import { searchSatakuntaHeritage } from "./layer/satakuntaSearch"
import { inventoryGroups } from "../common/layers.types"
import type { MapLayers } from "./layers"

async function searchFeatures(
  layers: MapLayers,
  searchText: string,
  settings: Settings,
  signal: AbortSignal
) {
  const results = await Promise.allSettled([
    layers.ahvenanmaa
      .findFeatures(searchText, settings, signal)
      .then(({ results }) => results),
    layers.museovirasto
      .findFeatures(searchText, settings, signal)
      .then(({ features }) => features),
    ...inventoryGroups.map((group) => layers[group].search(searchText, signal)),
    layers.uusimaa.findFeatures(searchText, signal),
    searchSatakuntaHeritage(settings.satakuntaHeritage, searchText, signal)
  ])

  signal.throwIfAborted()
  return enrichFeatures(layers, [
    ...results.flatMap<MapFeature>((result) => {
      if (result.status === "fulfilled") return result.value
      console.warn("Search source failed", result.reason)
      return []
    }),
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
