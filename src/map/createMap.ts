import Map from "ol/Map"
import View from "ol/View"
import { ScaleLine } from "ol/control"
import "ol/ol.css"
import { get as getProjection } from "ol/proj"
import { register } from "ol/proj/proj4"
import proj4 from "proj4"
import type { Settings } from "../store/storeTypes"

const projection = "EPSG:3067"
export const INITIAL_MAP_CENTER = [385249.63630000036, 6672695.7579] // Helsinki

export function createMap(settings: Settings) {
  proj4.defs(
    projection,
    "+proj=utm +zone=35 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs"
  )
  register(proj4)
  // MML:n taustakartan alue
  getProjection(projection)?.setExtent([
    50199.4814, 6582464.0358, 761274.6247, 7799839.8902
  ])

  return new Map({
    target: "map",
    view: new View({
      center:
        settings.linkedFeature?.coordinates ??
        settings.mapCenterCoordinates ??
        INITIAL_MAP_CENTER,
      projection,
      zoom: settings.mapZoom,
      enableRotation: false
    }),
    controls: [new ScaleLine({ units: "metric" })]
  })
}
