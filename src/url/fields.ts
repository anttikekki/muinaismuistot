import {
  updateAhvenanmaaLayerEnabled,
  updateAhvenanmaaLayerOpacity,
  updateAhvenanmaaSelectedLayers
} from "../store/reducers/ahvenanmaaLayer"
import {
  updateGtkLayerEnabled,
  updateGtkLayerOpacity,
  updateGtkSelectedLayers
} from "../store/reducers/gtkLayer"
import {
  updateHelsinkiLayerEnabled,
  updateHelsinkiLayerOpacity,
  updateHelsinkiSelectedLayers
} from "../store/reducers/helsinkiLayer"
import {
  updateMmlPohjakarttaLayerEnabled,
  updateMmlPohjakarttaSelectedLayer,
  updateMmlVanhatKartatLayerEnabled,
  updateMmlVanhatKartatLayerOpacity,
  updateMmlVanhatKartatSelectedLayer
} from "../store/reducers/maanmittauslaitosLayer"
import {
  updateMaannousuInfoLayerEnabled,
  updateMaannousuInfoLayerOpacity,
  updateMaannousuInfoPlacement,
  updateMaannousuInfoSelectedLayer
} from "../store/reducers/maannousuInfoLayer"
import { updateMaisemanMuistiLayerEnabled } from "../store/reducers/maisemanMuistiLayer"
import { updateModelLayerEnabled } from "../store/reducers/modelLayer"
import {
  updateMuseovirastoDataSource,
  updateMuseovirastoLayerEnabled,
  updateMuseovirastoLayerOpacity,
  updateMuseovirastoSelectedLayers,
  updateMuseovirastoWorkerUrl,
  updateSelectMuinaisjaannosDatings,
  updateSelectMuinaisjaannosTypes
} from "../store/reducers/museovirastoLayer"
import {
  updateViabundusLayerEnabled,
  updateViabundusLayerOpacity,
  updateViabundusYear
} from "../store/reducers/viabundusLayer"
import { updateLanguage } from "../store/rootReducer"
import { MuseovirastoDataSource, Settings } from "../store/storeTypes"
import type { URLSettings } from "./schema"

// Keep each URL key alongside its Settings selector and reducer.
function field<K extends keyof URLSettings>(
  key: K,
  get: (settings: Settings) => URLSettings[K],
  update: (settings: Settings, value: NonNullable<URLSettings[K]>) => Settings
) {
  return {
    key,
    get,
    apply(settings: Settings, params: URLSettings) {
      const value = params[key]
      return value == null ? settings : update(settings, value)
    }
  }
}

export const fields = [
  field("lang", (s) => s.language, updateLanguage),
  field(
    "zoom",
    (s) => s.mapZoom,
    (s, mapZoom) => ({ ...s, mapZoom })
  ),
  field(
    "center",
    (s) => s.mapCenterCoordinates,
    (s, mapCenterCoordinates) => ({ ...s, mapCenterCoordinates })
  ),
  field(
    "mmlLayer",
    (s) => s.maanmittauslaitos.basemap.selectedLayer,
    updateMmlPohjakarttaSelectedLayer
  ),
  field(
    "mmlLayerEnabled",
    (s) => s.maanmittauslaitos.basemap.enabled,
    updateMmlPohjakarttaLayerEnabled
  ),
  field(
    "mmlVanhatKartatLayer",
    (s) => s.maanmittauslaitos.vanhatKartat.selectedLayers,
    updateMmlVanhatKartatSelectedLayer
  ),
  field(
    "mmlVanhatKartatOpacity",
    (s) => s.maanmittauslaitos.vanhatKartat.opacity,
    updateMmlVanhatKartatLayerOpacity
  ),
  field(
    "mmlVanhatKartatEnabled",
    (s) => s.maanmittauslaitos.vanhatKartat.enabled,
    updateMmlVanhatKartatLayerEnabled
  ),
  field("gtkOpacity", (s) => s.gtk.opacity, updateGtkLayerOpacity),
  field("gtkEnabled", (s) => s.gtk.enabled, updateGtkLayerEnabled),
  // Historical spelling used by existing links.
  field("gtktLayer", (s) => s.gtk.selectedLayers, updateGtkSelectedLayers),
  field(
    "maannousuLayer",
    (s) => s.maannousuInfo.selectedLayer,
    updateMaannousuInfoSelectedLayer
  ),
  field(
    "maannousuOpacity",
    (s) => s.maannousuInfo.opacity,
    updateMaannousuInfoLayerOpacity
  ),
  field(
    "maannousuEnabled",
    (s) => s.maannousuInfo.enabled,
    updateMaannousuInfoLayerEnabled
  ),
  field(
    "maannousuIndex",
    (s) => s.maannousuInfo.placement,
    updateMaannousuInfoPlacement
  ),
  field(
    "museovirastoLayer",
    (s) => s.museovirasto.selectedLayers,
    updateMuseovirastoSelectedLayers
  ),
  field(
    "museovirastoOpacity",
    (s) => s.museovirasto.opacity,
    updateMuseovirastoLayerOpacity
  ),
  field(
    "museovirastoEnabled",
    (s) => s.museovirasto.enabled,
    updateMuseovirastoLayerEnabled
  ),
  field(
    "museovirastoVectorTiles",
    (s) => s.museovirasto.dataSource === MuseovirastoDataSource.PMTiles,
    (s, enabled) =>
      updateMuseovirastoDataSource(
        s,
        enabled ? MuseovirastoDataSource.PMTiles : MuseovirastoDataSource.WMS
      )
  ),
  field(
    "museovirastoApiBase",
    (s) => s.museovirasto.url.worker,
    updateMuseovirastoWorkerUrl
  ),
  field(
    "muinaisjaannosTypes",
    (s) => s.museovirasto.selectedMuinaisjaannosTypes,
    updateSelectMuinaisjaannosTypes
  ),
  field(
    "muinaisjaannosDatings",
    (s) => s.museovirasto.selectedMuinaisjaannosDatings,
    updateSelectMuinaisjaannosDatings
  ),
  field(
    "ahvenanmaaLayer",
    (s) => s.ahvenanmaa.selectedLayers,
    updateAhvenanmaaSelectedLayers
  ),
  field(
    "ahvenanmaaOpacity",
    (s) => s.ahvenanmaa.opacity,
    updateAhvenanmaaLayerOpacity
  ),
  field(
    "ahvenanmaaEnabled",
    (s) => s.ahvenanmaa.enabled,
    updateAhvenanmaaLayerEnabled
  ),
  field(
    "helsinkiLayer",
    (s) => s.helsinki.selectedLayers,
    updateHelsinkiSelectedLayers
  ),
  field(
    "helsinkiOpacity",
    (s) => s.helsinki.opacity,
    updateHelsinkiLayerOpacity
  ),
  field(
    "helsinkiEnabled",
    (s) => s.helsinki.enabled,
    updateHelsinkiLayerEnabled
  ),
  field("viabundusYear", (s) => s.viabundus.selectedYear, updateViabundusYear),
  field(
    "viabundusOpacity",
    (s) => s.viabundus.opacity,
    updateViabundusLayerOpacity
  ),
  field(
    "viabundusEnabled",
    (s) => s.viabundus.enabled,
    updateViabundusLayerEnabled
  ),
  field("modelsEnabled", (s) => s.models.enabled, updateModelLayerEnabled),
  field(
    "maisemanMuistiEnabled",
    (s) => s.maisemanMuisti.enabled,
    updateMaisemanMuistiLayerEnabled
  )
]
