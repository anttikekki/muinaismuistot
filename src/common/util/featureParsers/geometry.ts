import centroid from "@turf/centroid"
import type { Feature, Position } from "geojson"
import {
  type MapFeature,
  isEsriJSONFeature,
  isGeoJSONFeature
} from "../../mapFeature.types"
import { convertFeatureFromEsriJSONtoGeoJSON } from "../esriToGeoJSONConverter"
export const getFeatureLocation = (
  feature: MapFeature
): Position | undefined => {
  if (isGeoJSONFeature(feature)) {
    return getGeoJSONFeatureLocation(feature)
  } else if (isEsriJSONFeature(feature)) {
    const geojsonFeature = convertFeatureFromEsriJSONtoGeoJSON(feature)
    return getGeoJSONFeatureLocation(geojsonFeature)
  }
}

export const getGeoJSONFeatureLocation = (feature: Feature): Position => {
  switch (feature.geometry.type) {
    case "Point":
      return feature.geometry.coordinates
    case "MultiPoint":
    case "LineString":
    case "MultiLineString":
    case "Polygon":
    case "MultiPolygon":
    case "GeometryCollection":
      return centroid(feature).geometry.coordinates
  }
}
