import type { Feature as GeoJSONFeature } from "geojson"
import Feature from "ol/Feature"
import type Map from "ol/Map"
import type { Coordinate } from "ol/coordinate"
import GeoJSON from "ol/format/GeoJSON"
import type { Pixel } from "ol/pixel"
import { isModelFeature } from "../common/3dModels.types"
import { inventoryGroups, MuseovirastoLayer } from "../common/layers.types"
import { isMaisemanMuistiFeature } from "../common/maisemanMuisti.types"
import { isGeoJSONFeature } from "../common/mapFeature.types"
import { isMuinaisjaannosPisteFeature } from "../common/museovirasto.types"
import { standaloneModels } from "../common/util/standaloneModels"
import { isViabundusFeature } from "../common/viabundus.types"
import type { Settings } from "../store/storeTypes"
import { enrichFeatures } from "./featureDetails"
import type { MapLayers } from "./layers"

function identifyMuseovirasto(
  layer: MapLayers["museovirasto"],
  map: Map,
  coordinate: Coordinate,
  pixel: Pixel,
  settings: Settings
) {
  if (!("findFeaturesByRegister" in layer)) {
    const view = map.getView()
    return layer.identifyFeaturesAt(
      coordinate,
      view.getResolution(),
      view.getProjection(),
      settings
    )
  }
  const linked = settings.linkedFeature
  if (
    linked?.layer &&
    linked.id &&
    linked.coordinates[0] === coordinate[0] &&
    linked.coordinates[1] === coordinate[1] &&
    Object.values(MuseovirastoLayer).some((value) => value === linked.layer)
  ) {
    return layer.findFeaturesByRegister([
      { logicalLayerId: linked.layer, registryId: linked.id }
    ])
  }
  return layer.identifyFeaturesAt(pixel)
}

export async function identifyFeatures(
  map: Map,
  layers: MapLayers,
  coordinate: Coordinate,
  settings: Settings
) {
  const size = map.getSize()
  if (!size) return
  const view = map.getView()
  const pixel = map.getPixelFromCoordinate(coordinate)
  const format = new GeoJSON()
  function featuresAtPixel(
    source:
      MapLayers["models"] | MapLayers["maisemanMuisti"] | MapLayers["viabundus"]
  ): GeoJSONFeature[] {
    const features = map
      .getFeaturesAtPixel(pixel, {
        layerFilter: (layer) => layer === source.getLayer(),
        hitTolerance: 10
      })
      .filter((feature) => feature instanceof Feature)
    return format.writeFeaturesObject(features).features
  }

  // Read local layers before awaiting remote sources: the map may move in the meantime.
  const models = settings.models.enabled
    ? featuresAtPixel(layers.models).filter(isModelFeature)
    : []
  const memories = settings.maisemanMuisti.enabled
    ? featuresAtPixel(layers.maisemanMuisti).filter(isMaisemanMuistiFeature)
    : []
  const inventories = inventoryGroups.flatMap((group) =>
    layers[group].identify(map, pixel)
  )
  const roadsAndPlaces = settings.viabundus.enabled
    ? layers.viabundus.removeDuplicateRoadFeatures(
        featuresAtPixel(layers.viabundus).filter(isViabundusFeature)
      )
    : []

  const [
    ahvenanmaa,
    museovirasto,
    helsinki,
    landscapeHistory,
    uusimaa,
    satakuntaHeritage
  ] = await Promise.all([
    layers.ahvenanmaa.identifyFeaturesAt(
      coordinate,
      size,
      view.calculateExtent(size),
      settings
    ),
    identifyMuseovirasto(layers.museovirasto, map, coordinate, pixel, settings),
    layers.helsinki.identifyFeaturesAt(
      coordinate,
      view.getResolution(),
      view.getProjection(),
      settings
    ),
    layers.landscapeHistory.identifyFeaturesAt(coordinate, view),
    layers.uusimaa.identifyFeaturesAt(coordinate, view),
    layers.satakuntaHeritage.identifyFeaturesAt(coordinate, view)
  ])
  const features = enrichFeatures(layers, [
    ...ahvenanmaa.results,
    ...museovirasto.features,
    ...helsinki,
    ...inventories,
    ...uusimaa,
    ...satakuntaHeritage,
    ...landscapeHistory,
    ...roadsAndPlaces
  ])
  const standaloneMemories = memories.filter(
    (memory) =>
      !features.some(
        (feature) =>
          isGeoJSONFeature(feature) &&
          isMuinaisjaannosPisteFeature(feature) &&
          feature.properties.mjtunnus === memory.properties?.id
      )
  )
  return {
    models,
    features: [
      ...features,
      ...standaloneMemories,
      ...standaloneModels(models, features, standaloneMemories)
    ]
  }
}
