import Geolocation from "ol/Geolocation"
import type View from "ol/View"
import type { Settings } from "../store/storeTypes"
import { INITIAL_MAP_CENTER } from "./createMap"
import type { MapLayers } from "./layers"

export function trackPosition(
  view: View,
  markers: MapLayers["markers"],
  getSettings: () => Settings
) {
  const location = new Geolocation({
    projection: view.getProjection(),
    tracking: true,
    trackingOptions: { enableHighAccuracy: true }
  })

  function centerOnPosition() {
    const position = location.getPosition()
    if (position) view.setCenter(position)
  }

  location.once("change:position", () => {
    // Keep a linked destination or a map the user has already moved.
    const center = view.getCenter()
    if (
      !getSettings().linkedFeature &&
      center &&
      INITIAL_MAP_CENTER.every((value, i) => center[i] === value)
    ) {
      centerOnPosition()
    }
  })
  location.on("change:position", () => {
    const position = location.getPosition()
    if (position) markers.addCurrentPositionMarker(position)
  })
  return centerOnPosition
}
