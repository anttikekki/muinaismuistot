import type { Action } from "@reduxjs/toolkit"
import { LayerGroup } from "../common/layers.types"
import { actions, rootReducer } from "../store/settingsSlice"
import { MuseovirastoDataSource, Settings } from "../store/storeTypes"
import type { URLSettings } from "./schema"

// Keep each URL key alongside its Settings selector and action creator.
function field<K extends keyof URLSettings>(
  key: K,
  get: (settings: Settings) => URLSettings[K],
  toAction: (value: NonNullable<URLSettings[K]>) => Action
) {
  return {
    key,
    get,
    apply(settings: Settings, params: URLSettings) {
      const value = params[key]
      return value == null ? settings : rootReducer(settings, toAction(value))
    }
  }
}

const enable = (layerGroup: LayerGroup) => (enabled: boolean) =>
  actions.enableLayerGroup({ layerGroup, enabled })
const opacity = (layerGroup: LayerGroup) => (opacity: number) =>
  actions.changeLayerOpacity({ layerGroup, opacity })

export const fields = [
  field("lang", (s) => s.language, actions.changeLanguage),
  field("zoom", (s) => s.mapZoom, actions.zoomChanged),
  field("center", (s) => s.mapCenterCoordinates, actions.mapCenterChanged),
  field(
    "mmlLayer",
    (s) => s.maanmittauslaitos.basemap.selectedLayer,
    (layer) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.MMLPohjakartta,
        layer
      })
  ),
  field(
    "mmlLayerEnabled",
    (s) => s.maanmittauslaitos.basemap.enabled,
    enable(LayerGroup.MMLPohjakartta)
  ),
  field(
    "mmlVanhatKartatLayer",
    (s) => s.maanmittauslaitos.vanhatKartat.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.MMLVanhatKartat,
        layers
      })
  ),
  field(
    "mmlVanhatKartatOpacity",
    (s) => s.maanmittauslaitos.vanhatKartat.opacity,
    opacity(LayerGroup.MMLVanhatKartat)
  ),
  field(
    "mmlVanhatKartatEnabled",
    (s) => s.maanmittauslaitos.vanhatKartat.enabled,
    enable(LayerGroup.MMLVanhatKartat)
  ),
  field("gtkOpacity", (s) => s.gtk.opacity, opacity(LayerGroup.GTK)),
  field("gtkEnabled", (s) => s.gtk.enabled, enable(LayerGroup.GTK)),
  // Historical spelling used by existing links.
  field(
    "gtktLayer",
    (s) => s.gtk.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({ layerGroup: LayerGroup.GTK, layers })
  ),
  field(
    "maannousuLayer",
    (s) => s.maannousuInfo.selectedLayer,
    (layer) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.MaannousuInfo,
        layer
      })
  ),
  field(
    "maannousuOpacity",
    (s) => s.maannousuInfo.opacity,
    opacity(LayerGroup.MaannousuInfo)
  ),
  field(
    "maannousuEnabled",
    (s) => s.maannousuInfo.enabled,
    enable(LayerGroup.MaannousuInfo)
  ),
  field(
    "maannousuIndex",
    (s) => s.maannousuInfo.placement,
    actions.moveMaannousuLayer
  ),
  field(
    "museovirastoLayer",
    (s) => s.museovirasto.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Museovirasto,
        layers
      })
  ),
  field(
    "museovirastoOpacity",
    (s) => s.museovirasto.opacity,
    opacity(LayerGroup.Museovirasto)
  ),
  field(
    "museovirastoEnabled",
    (s) => s.museovirasto.enabled,
    enable(LayerGroup.Museovirasto)
  ),
  field(
    "museovirastoVectorTiles",
    (s) => s.museovirasto.dataSource === MuseovirastoDataSource.PMTiles,
    (enabled) =>
      actions.setMuseovirastoDataSource(
        enabled ? MuseovirastoDataSource.PMTiles : MuseovirastoDataSource.WMS
      )
  ),
  field(
    "museovirastoApiBase",
    (s) => s.museovirasto.url.worker,
    actions.setMuseovirastoWorkerUrl
  ),
  field(
    "muinaisjaannosTypes",
    (s) => s.museovirasto.selectedMuinaisjaannosTypes,
    actions.selectTypes
  ),
  field(
    "muinaisjaannosDatings",
    (s) => s.museovirasto.selectedMuinaisjaannosDatings,
    actions.selectDatings
  ),
  field(
    "ahvenanmaaLayer",
    (s) => s.ahvenanmaa.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({ layerGroup: LayerGroup.Ahvenanmaa, layers })
  ),
  field(
    "ahvenanmaaOpacity",
    (s) => s.ahvenanmaa.opacity,
    opacity(LayerGroup.Ahvenanmaa)
  ),
  field(
    "ahvenanmaaEnabled",
    (s) => s.ahvenanmaa.enabled,
    enable(LayerGroup.Ahvenanmaa)
  ),
  field(
    "historicalAtlasMap",
    (s) => s.historicalAtlases.selectedLayer,
    (layer) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.HistoricalAtlases,
        layer
      })
  ),
  field(
    "historicalAtlasesEnabled",
    (s) => s.historicalAtlases.enabled,
    enable(LayerGroup.HistoricalAtlases)
  ),
  field(
    "historicalAtlasesOpacity",
    (s) => s.historicalAtlases.opacity,
    opacity(LayerGroup.HistoricalAtlases)
  ),
  field(
    "landscapeHistoryLayer",
    (s) => s.landscapeHistory.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.LandscapeHistory,
        layers
      })
  ),
  field(
    "landscapeHistoryEnabled",
    (s) => s.landscapeHistory.enabled,
    enable(LayerGroup.LandscapeHistory)
  ),
  field(
    "landscapeHistoryOpacity",
    (s) => s.landscapeHistory.opacity,
    opacity(LayerGroup.LandscapeHistory)
  ),
  field(
    "satakuntaHeritageLayer",
    (s) => s.satakuntaHeritage.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.SatakuntaHeritage,
        layers
      })
  ),
  field(
    "satakuntaHeritageEnabled",
    (s) => s.satakuntaHeritage.enabled,
    enable(LayerGroup.SatakuntaHeritage)
  ),
  field(
    "satakuntaHeritageOpacity",
    (s) => s.satakuntaHeritage.opacity,
    opacity(LayerGroup.SatakuntaHeritage)
  ),
  field(
    "mipLayer",
    (s) => s.mip.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Mip,
        layers
      })
  ),
  field(
    "mipEnabled",
    (s) => s.mip.enabled,
    enable(LayerGroup.Mip)
  ),
  field(
    "mipOpacity",
    (s) => s.mip.opacity,
    opacity(LayerGroup.Mip)
  ),
  field(
    "kioskiLayer",
    (s) => s.kioski.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Kioski,
        layers
      })
  ),
  field(
    "kioskiEnabled",
    (s) => s.kioski.enabled,
    enable(LayerGroup.Kioski)
  ),
  field(
    "kioskiOpacity",
    (s) => s.kioski.opacity,
    opacity(LayerGroup.Kioski)
  ),
  field(
    "eskuLayer",
    (s) => s.esku.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Esku,
        layers
      })
  ),
  field(
    "eskuEnabled",
    (s) => s.esku.enabled,
    enable(LayerGroup.Esku)
  ),
  field(
    "eskuOpacity",
    (s) => s.esku.opacity,
    opacity(LayerGroup.Esku)
  ),
  field(
    "etelaPohjanmaaLayer",
    (s) => s.etelaPohjanmaa.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.EtelaPohjanmaa,
        layers
      })
  ),
  field(
    "etelaPohjanmaaEnabled",
    (s) => s.etelaPohjanmaa.enabled,
    enable(LayerGroup.EtelaPohjanmaa)
  ),
  field(
    "etelaPohjanmaaOpacity",
    (s) => s.etelaPohjanmaa.opacity,
    opacity(LayerGroup.EtelaPohjanmaa)
  ),
  field(
    "pohjoisSavoLayer",
    (s) => s.pohjoisSavo.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.PohjoisSavo,
        layers
      })
  ),
  field(
    "pohjoisSavoEnabled",
    (s) => s.pohjoisSavo.enabled,
    enable(LayerGroup.PohjoisSavo)
  ),
  field(
    "pohjoisSavoOpacity",
    (s) => s.pohjoisSavo.opacity,
    opacity(LayerGroup.PohjoisSavo)
  ),
  field(
    "pirkanmaaLayer",
    (s) => s.pirkanmaa.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Pirkanmaa,
        layers
      })
  ),
  field(
    "pirkanmaaEnabled",
    (s) => s.pirkanmaa.enabled,
    enable(LayerGroup.Pirkanmaa)
  ),
  field(
    "pirkanmaaOpacity",
    (s) => s.pirkanmaa.opacity,
    opacity(LayerGroup.Pirkanmaa)
  ),
  field(
    "pohjanmaaLayer",
    (s) => s.pohjanmaa.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Pohjanmaa,
        layers
      })
  ),
  field(
    "pohjanmaaEnabled",
    (s) => s.pohjanmaa.enabled,
    enable(LayerGroup.Pohjanmaa)
  ),
  field(
    "pohjanmaaOpacity",
    (s) => s.pohjanmaa.opacity,
    opacity(LayerGroup.Pohjanmaa)
  ),
  field(
    "lappiLayer",
    (s) => s.lappi.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Lappi,
        layers
      })
  ),
  field(
    "lappiEnabled",
    (s) => s.lappi.enabled,
    enable(LayerGroup.Lappi)
  ),
  field(
    "lappiOpacity",
    (s) => s.lappi.opacity,
    opacity(LayerGroup.Lappi)
  ),
  field(
    "keskiPohjanmaaLayer",
    (s) => s.keskiPohjanmaa.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.KeskiPohjanmaa,
        layers
      })
  ),
  field(
    "keskiPohjanmaaEnabled",
    (s) => s.keskiPohjanmaa.enabled,
    enable(LayerGroup.KeskiPohjanmaa)
  ),
  field(
    "keskiPohjanmaaOpacity",
    (s) => s.keskiPohjanmaa.opacity,
    opacity(LayerGroup.KeskiPohjanmaa)
  ),
  field(
    "kainuuLayer",
    (s) => s.kainuu.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Kainuu,
        layers
      })
  ),
  field(
    "kainuuEnabled",
    (s) => s.kainuu.enabled,
    enable(LayerGroup.Kainuu)
  ),
  field(
    "kainuuOpacity",
    (s) => s.kainuu.opacity,
    opacity(LayerGroup.Kainuu)
  ),
  field(
    "pohjoisKarjalaLayer",
    (s) => s.pohjoisKarjala.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.PohjoisKarjala,
        layers
      })
  ),
  field(
    "pohjoisKarjalaEnabled",
    (s) => s.pohjoisKarjala.enabled,
    enable(LayerGroup.PohjoisKarjala)
  ),
  field(
    "pohjoisKarjalaOpacity",
    (s) => s.pohjoisKarjala.opacity,
    opacity(LayerGroup.PohjoisKarjala)
  ),
  field(
    "etelaKarjalaLayer",
    (s) => s.etelaKarjala.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.EtelaKarjala,
        layers
      })
  ),
  field(
    "etelaKarjalaEnabled",
    (s) => s.etelaKarjala.enabled,
    enable(LayerGroup.EtelaKarjala)
  ),
  field(
    "etelaKarjalaOpacity",
    (s) => s.etelaKarjala.opacity,
    opacity(LayerGroup.EtelaKarjala)
  ),
  field(
    "kymenlaaksoLayer",
    (s) => s.kymenlaakso.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Kymenlaakso,
        layers
      })
  ),
  field(
    "kymenlaaksoEnabled",
    (s) => s.kymenlaakso.enabled,
    enable(LayerGroup.Kymenlaakso)
  ),
  field(
    "kymenlaaksoOpacity",
    (s) => s.kymenlaakso.opacity,
    opacity(LayerGroup.Kymenlaakso)
  ),
  field(
    "pohjoisPohjanmaaLayer",
    (s) => s.pohjoisPohjanmaa.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.PohjoisPohjanmaa,
        layers
      })
  ),
  field(
    "pohjoisPohjanmaaEnabled",
    (s) => s.pohjoisPohjanmaa.enabled,
    enable(LayerGroup.PohjoisPohjanmaa)
  ),
  field(
    "pohjoisPohjanmaaOpacity",
    (s) => s.pohjoisPohjanmaa.opacity,
    opacity(LayerGroup.PohjoisPohjanmaa)
  ),
  field(
    "paijatHameLayer",
    (s) => s.paijatHame.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.PaijatHame,
        layers
      })
  ),
  field(
    "paijatHameEnabled",
    (s) => s.paijatHame.enabled,
    enable(LayerGroup.PaijatHame)
  ),
  field(
    "paijatHameOpacity",
    (s) => s.paijatHame.opacity,
    opacity(LayerGroup.PaijatHame)
  ),
  field(
    "uusimaaHeritageLayer",
    (s) => s.uusimaaHeritage.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.UusimaaHeritage,
        layers
      })
  ),
  field(
    "uusimaaHeritageEnabled",
    (s) => s.uusimaaHeritage.enabled,
    enable(LayerGroup.UusimaaHeritage)
  ),
  field(
    "uusimaaHeritageOpacity",
    (s) => s.uusimaaHeritage.opacity,
    opacity(LayerGroup.UusimaaHeritage)
  ),
  field(
    "alandHeritageLayer",
    (s) => s.alandHeritage.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.AlandHeritage,
        layers
      })
  ),
  field(
    "alandHeritageEnabled",
    (s) => s.alandHeritage.enabled,
    enable(LayerGroup.AlandHeritage)
  ),
  field(
    "alandHeritageOpacity",
    (s) => s.alandHeritage.opacity,
    opacity(LayerGroup.AlandHeritage)
  ),
  field(
    "kantaHameLayer",
    (s) => s.kantaHame.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.KantaHame,
        layers
      })
  ),
  field(
    "kantaHameEnabled",
    (s) => s.kantaHame.enabled,
    enable(LayerGroup.KantaHame)
  ),
  field(
    "kantaHameOpacity",
    (s) => s.kantaHame.opacity,
    opacity(LayerGroup.KantaHame)
  ),
  field(
    "uusimaaLayer",
    (s) => s.uusimaa.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({
        layerGroup: LayerGroup.Uusimaa,
        layers
      })
  ),
  field(
    "uusimaaEnabled",
    (s) => s.uusimaa.enabled,
    enable(LayerGroup.Uusimaa)
  ),
  field(
    "uusimaaOpacity",
    (s) => s.uusimaa.opacity,
    opacity(LayerGroup.Uusimaa)
  ),
  field(
    "espooHistoricalMap",
    (s) => s.espoo.selectedLayer,
    (layer) =>
      actions.selectVisibleLayers({ layerGroup: LayerGroup.Espoo, layer })
  ),
  field("espooEnabled", (s) => s.espoo.enabled, enable(LayerGroup.Espoo)),
  field("espooOpacity", (s) => s.espoo.opacity, opacity(LayerGroup.Espoo)),
  field(
    "vantaaHistoricalMap",
    (s) => s.vantaa.selectedLayer,
    (layer) =>
      actions.selectVisibleLayers({ layerGroup: LayerGroup.Vantaa, layer })
  ),
  field("vantaaEnabled", (s) => s.vantaa.enabled, enable(LayerGroup.Vantaa)),
  field("vantaaOpacity", (s) => s.vantaa.opacity, opacity(LayerGroup.Vantaa)),
  field(
    "turkuHistoricalMap",
    (s) => s.turku.selectedLayer,
    (layer) =>
      actions.selectVisibleLayers({ layerGroup: LayerGroup.Turku, layer })
  ),
  field("turkuEnabled", (s) => s.turku.enabled, enable(LayerGroup.Turku)),
  field("turkuOpacity", (s) => s.turku.opacity, opacity(LayerGroup.Turku)),
  field(
    "helsinkiHistoricalMapEnabled",
    (s) => s.helsinki.historicalMapEnabled,
    actions.enableHelsinkiHistoricalMap
  ),
  field(
    "helsinkiHistoricalMap",
    (s) => s.helsinki.historicalMap,
    actions.selectHelsinkiHistoricalMap
  ),
  field(
    "helsinkiFortificationLayer",
    (s) => s.helsinki.selectedLayers,
    (layers) =>
      actions.selectVisibleLayers({ layerGroup: LayerGroup.Helsinki, layers })
  ),
  field(
    "helsinkiOpacity",
    (s) => s.helsinki.opacity,
    opacity(LayerGroup.Helsinki)
  ),
  field(
    "helsinkiEnabled",
    (s) => s.helsinki.enabled,
    enable(LayerGroup.Helsinki)
  ),
  field("parishes1938Enabled", (s) => s.parishes1938.enabled, enable(LayerGroup.Parishes1938)),
  field("parishes1938Opacity", (s) => s.parishes1938.opacity, opacity(LayerGroup.Parishes1938)),
  field("parishes1938Names", (s) => s.parishes1938.showNames, actions.showParishNames),
  field(
    "viabundusYear",
    (s) => s.viabundus.selectedYear,
    actions.selectViabundusYear
  ),
  field(
    "viabundusOpacity",
    (s) => s.viabundus.opacity,
    opacity(LayerGroup.Viabundus)
  ),
  field(
    "viabundusEnabled",
    (s) => s.viabundus.enabled,
    enable(LayerGroup.Viabundus)
  ),
  field("modelsEnabled", (s) => s.models.enabled, enable(LayerGroup.Models)),
  field(
    "maisemanMuistiEnabled",
    (s) => s.maisemanMuisti.enabled,
    enable(LayerGroup.MaisemanMuisti)
  )
]
