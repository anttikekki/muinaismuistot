import type { Coordinate } from "ol/coordinate"
import type { AppStore } from "../store"
import { actions } from "../store/settingsSlice"
import { createMap } from "./createMap"
import { trackPosition } from "./geolocation"
import { identifyFeatures } from "./identifyFeatures"
import { createLayers } from "./layers"
import { registerLayerListeners } from "./layerUpdates"
import { createTileLoadingTracker } from "./loadingTracker"
import { registerSearchListener } from "./searchFeatures"

export function initializeMap(store: AppStore) {
  const settings = store.getState()
  const map = createMap(settings)
  const view = map.getView()
  const showLoading = (show: boolean) => {
    store.dispatch(actions.showLoadingAnimation(show))
  }
  const layers = createLayers(
    map,
    settings,
    createTileLoadingTracker(showLoading)
  )
  const centerOnPosition = trackPosition(view, layers.markers, store.getState)

  async function identify(coordinate: Coordinate, requestTimestamp: number) {
    showLoading(true)
    try {
      const result = await identifyFeatures(
        map,
        layers,
        coordinate,
        store.getState()
      )
      if (result) {
        store.dispatch(
          actions.identificationComplete({ requestTimestamp, ...result })
        )
      }
    } catch (error) {
      console.error("Feature identification failed", error)
    } finally {
      showLoading(false)
    }
  }

  map.on("singleclick", (event) => {
    void identify(event.coordinate, Date.now())
  })
  map.on("moveend", () => {
    const zoom = view.getZoom()
    if (zoom !== undefined) store.dispatch(actions.zoomChanged(zoom))
    const center = view.getCenter()
    if (center) {
      store.dispatch(actions.mapCenterChanged([center[0], center[1]]))
    }
  })

  const { startListening } = store
  registerLayerListeners(startListening, layers)
  registerSearchListener(startListening, layers, showLoading)
  startListening({
    actionCreator: actions.zoom,
    effect: ({ payload }) => {
      const zoom = view.getZoom()
      if (zoom !== undefined) {
        view.animate({
          zoom: zoom + (payload === "in" ? 1 : -1),
          duration: 250
        })
      }
    }
  })
  startListening({
    actionCreator: actions.centerOnPosition,
    effect: centerOnPosition
  })
  startListening({
    actionCreator: actions.setLinkedFeature,
    effect: ({ payload }) => {
      if (payload) {
        view.setCenter(payload.coordinates)
        layers.markers.showLinkedFeatureMarker(payload.coordinates)
      } else {
        layers.markers.hideLinkedFeatureMarker()
      }
    }
  })
  startListening({
    actionCreator: actions.centerOnLinkedFeature,
    effect: (_, api) => {
      const linked = api.getState().linkedFeature
      if (linked) view.setCenter(linked.coordinates)
    }
  })
  startListening({
    actionCreator: actions.identifyFeatures,
    effect: ({ payload }) =>
      identify(payload.coordinates, payload.requestTimestamp)
  })
}
