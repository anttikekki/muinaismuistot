import type { Coordinate } from "ol/coordinate"
import type { Store } from "redux"
import type { StoreListener } from "../store"
import { ActionTypeEnum, type ActionTypes } from "../store/actionTypes"
import type { Settings } from "../store/storeTypes"
import { createMap } from "./createMap"
import { trackPosition } from "./geolocation"
import { identifyFeatures } from "./identifyFeatures"
import { createLayers } from "./layers"
import { createLayerUpdater } from "./layerUpdates"
import { createTileLoadingTracker } from "./loadingTracker"
import { createSearchListener } from "./searchFeatures"

export function initializeMap(store: Store<Settings, ActionTypes>) {
  const settings = store.getState()
  const map = createMap(settings)
  const view = map.getView()
  const showLoading = (show: boolean) => {
    store.dispatch({ type: ActionTypeEnum.SHOW_LOADING_ANIMATION, show })
  }
  const layers = createLayers(
    map,
    settings,
    createTileLoadingTracker(showLoading)
  )
  const updateLayers = createLayerUpdater(layers)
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
        store.dispatch({
          type: ActionTypeEnum.MAP_FEATURE_IDENTIFICATION_COMPLETE,
          identifiedMapFeatures: { requestTimestamp, ...result }
        })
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
    if (zoom !== undefined)
      store.dispatch({ type: ActionTypeEnum.ZOOM_CHANGED, zoom })
    const center = view.getCenter()
    if (center) {
      store.dispatch({
        type: ActionTypeEnum.MAP_CENTER_CHANGED,
        coordinates: [center[0], center[1]]
      })
    }
  })

  const mapUpdaterStoreListener: StoreListener = {
    predicate: () => true,
    effect: (action, api) => {
      const settings = api.getState()
      switch (action.type) {
        case ActionTypeEnum.ZOOM: {
          const zoom = view.getZoom()
          if (zoom !== undefined) {
            view.animate({
              zoom: zoom + (action.zoomDirection === "in" ? 1 : -1),
              duration: 250
            })
          }
          break
        }
        case ActionTypeEnum.CENTER_MAP_TO_CURRENT_POSITION:
          centerOnPosition()
          break
        case ActionTypeEnum.SET_LINKED_FEATURE:
          if (action.linkedFeature) {
            view.setCenter(action.linkedFeature.coordinates)
            layers.markers.showLinkedFeatureMarker(
              action.linkedFeature.coordinates
            )
          } else {
            layers.markers.hideLinkedFeatureMarker()
          }
          break
        case ActionTypeEnum.CENTER_MAP_TO_LINKED_FEATURE:
          if (settings.linkedFeature)
            view.setCenter(settings.linkedFeature.coordinates)
          break
        case ActionTypeEnum.IDENTIFY_MAP_FEATURES_ON_COORDINATE:
          return identify(action.coordinates, action.requestTimestamp)
        default:
          updateLayers(action, settings)
      }
    }
  }

  return {
    mapUpdaterStoreListener,
    searchStoreListener: createSearchListener(layers, showLoading)
  }
}
