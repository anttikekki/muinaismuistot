import { createAction, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  inventoryGroups,
  LayerGroup,
  type HelsinkiHistoricalMap,
  type Language,
  type MaannousuInfoLayerIndex
} from "../common/layers.types"
import type { MapFeature } from "../common/mapFeature.types"
import type {
  MuinaisjaannosAjoitus,
  MuinaisjaannosTyyppi
} from "../common/museovirasto.types"
import { initialSettings } from "./initialSettings"
import {
  PageId,
  type Settings,
  type LinkedFeature,
  type IdentifiedMapFeatures,
  type MuseovirastoDataSource
} from "./storeTypes"

export function layerSettings(state: Settings) {
  return {
    [LayerGroup.MMLPohjakartta]: state.maanmittauslaitos.basemap,
    [LayerGroup.MMLVanhatKartat]: state.maanmittauslaitos.vanhatKartat,
    [LayerGroup.GTK]: state.gtk,
    [LayerGroup.MaannousuInfo]: state.maannousuInfo,
    [LayerGroup.Museovirasto]: state.museovirasto,
    [LayerGroup.Ahvenanmaa]: state.ahvenanmaa,
    [LayerGroup.HistoricalAtlases]: state.historicalAtlases,
    [LayerGroup.LandscapeHistory]: state.landscapeHistory,
    [LayerGroup.Mip]: state.mip,
    [LayerGroup.Kioski]: state.kioski,
    [LayerGroup.Esku]: state.esku,
    [LayerGroup.EtelaPohjanmaa]: state.etelaPohjanmaa,
    [LayerGroup.PohjoisSavo]: state.pohjoisSavo,
    [LayerGroup.Pirkanmaa]: state.pirkanmaa,
    [LayerGroup.Pohjanmaa]: state.pohjanmaa,
    [LayerGroup.Lappi]: state.lappi,
    [LayerGroup.KeskiPohjanmaa]: state.keskiPohjanmaa,
    [LayerGroup.Kainuu]: state.kainuu,
    [LayerGroup.PohjoisKarjala]: state.pohjoisKarjala,
    [LayerGroup.EtelaKarjala]: state.etelaKarjala,
    [LayerGroup.Kymenlaakso]: state.kymenlaakso,
    [LayerGroup.PohjoisPohjanmaa]: state.pohjoisPohjanmaa,
    [LayerGroup.PaijatHame]: state.paijatHame,
    [LayerGroup.UusimaaHeritage]: state.uusimaaHeritage,
    [LayerGroup.AlandHeritage]: state.alandHeritage,
    [LayerGroup.KantaHame]: state.kantaHame,
    [LayerGroup.Uusimaa]: state.uusimaa,
    [LayerGroup.SatakuntaHeritage]: state.satakuntaHeritage,
    [LayerGroup.Espoo]: state.espoo,
    [LayerGroup.Vantaa]: state.vantaa,
    [LayerGroup.Turku]: state.turku,
    [LayerGroup.Helsinki]: state.helsinki,
    [LayerGroup.Parishes1938]: state.parishes1938,
    [LayerGroup.Viabundus]: state.viabundus,
    [LayerGroup.Models]: state.models,
    [LayerGroup.MaisemanMuisti]: state.maisemanMuisti
  }
}

type Layers = ReturnType<typeof layerSettings>
// Only groups with a selection accept this action. Keep the payload specific to the group.
type LayerSelection = {
  [Group in LayerGroup]: Layers[Group] extends { selectedLayer: infer T }
    ? { layerGroup: Group; layer: T }
    : Layers[Group] extends { selectedLayers: infer T }
      ? { layerGroup: Group; layers: T }
      : never
}[LayerGroup]

const settingsSlice = createSlice({
  name: "settings",
  initialState: initialSettings,
  reducers: {
    enableInventoryGroups(state, { payload: enabled }: PayloadAction<boolean>) {
      for (const group of inventoryGroups) {
        const settings = state[group]
        settings.enabled = enabled
        if (enabled && !settings.selectedLayers.length)
          settings.selectedLayers = initialSettings[group].selectedLayers
      }
    },
    enableLayerGroup(
      state,
      { payload }: PayloadAction<{ layerGroup: LayerGroup; enabled: boolean }>
    ) {
      layerSettings(state)[payload.layerGroup].enabled = payload.enabled
    },
    changeLayerOpacity(
      state,
      { payload }: PayloadAction<{ layerGroup: LayerGroup; opacity: number }>
    ) {
      const group = layerSettings(state)[payload.layerGroup]
      if ("opacity" in group) group.opacity = payload.opacity
    },
    selectVisibleLayers(state, { payload }: PayloadAction<LayerSelection>) {
      switch (payload.layerGroup) {
        case LayerGroup.MMLPohjakartta:
          state.maanmittauslaitos.basemap.selectedLayer = payload.layer
          break
        case LayerGroup.MMLVanhatKartat:
          state.maanmittauslaitos.vanhatKartat.selectedLayers = payload.layers
          break
        case LayerGroup.GTK:
          state.gtk.selectedLayers = payload.layers
          break
        case LayerGroup.MaannousuInfo:
          state.maannousuInfo.selectedLayer = payload.layer
          break
        case LayerGroup.Museovirasto:
          state.museovirasto.selectedLayers = payload.layers
          break
        case LayerGroup.HistoricalAtlases:
          state.historicalAtlases.selectedLayer = payload.layer
          break
        case LayerGroup.LandscapeHistory:
          state.landscapeHistory.selectedLayers = payload.layers
          break
        case LayerGroup.Mip:
          state.mip.selectedLayers = payload.layers
          break
        case LayerGroup.Kioski:
          state.kioski.selectedLayers = payload.layers
          break
        case LayerGroup.Esku:
          state.esku.selectedLayers = payload.layers
          break
        case LayerGroup.EtelaPohjanmaa:
          state.etelaPohjanmaa.selectedLayers = payload.layers
          break
        case LayerGroup.PohjoisSavo:
          state.pohjoisSavo.selectedLayers = payload.layers
          break
        case LayerGroup.Pirkanmaa:
          state.pirkanmaa.selectedLayers = payload.layers
          break
        case LayerGroup.Pohjanmaa:
          state.pohjanmaa.selectedLayers = payload.layers
          break
        case LayerGroup.Lappi:
          state.lappi.selectedLayers = payload.layers
          break
        case LayerGroup.KeskiPohjanmaa:
          state.keskiPohjanmaa.selectedLayers = payload.layers
          break
        case LayerGroup.Kainuu:
          state.kainuu.selectedLayers = payload.layers
          break
        case LayerGroup.PohjoisKarjala:
          state.pohjoisKarjala.selectedLayers = payload.layers
          break
        case LayerGroup.EtelaKarjala:
          state.etelaKarjala.selectedLayers = payload.layers
          break
        case LayerGroup.Kymenlaakso:
          state.kymenlaakso.selectedLayers = payload.layers
          break
        case LayerGroup.PohjoisPohjanmaa:
          state.pohjoisPohjanmaa.selectedLayers = payload.layers
          break
        case LayerGroup.PaijatHame:
          state.paijatHame.selectedLayers = payload.layers
          break
        case LayerGroup.UusimaaHeritage:
          state.uusimaaHeritage.selectedLayers = payload.layers
          break
        case LayerGroup.AlandHeritage:
          state.alandHeritage.selectedLayers = payload.layers
          break
        case LayerGroup.KantaHame:
          state.kantaHame.selectedLayers = payload.layers
          break
        case LayerGroup.Uusimaa:
          state.uusimaa.selectedLayers = payload.layers
          break
        case LayerGroup.SatakuntaHeritage:
          state.satakuntaHeritage.selectedLayers = payload.layers
          break
        case LayerGroup.Espoo:
          state.espoo.selectedLayer = payload.layer
          break
        case LayerGroup.Vantaa:
          state.vantaa.selectedLayer = payload.layer
          break
        case LayerGroup.Turku:
          state.turku.selectedLayer = payload.layer
          break
        case LayerGroup.Helsinki:
          state.helsinki.selectedLayers = payload.layers
          break
        case LayerGroup.Ahvenanmaa:
          state.ahvenanmaa.selectedLayers = payload.layers
          break
      }
    },
    selectTypes(state, { payload }: PayloadAction<MuinaisjaannosTyyppi[]>) {
      state.museovirasto.selectedMuinaisjaannosTypes = payload
    },
    selectDatings(state, { payload }: PayloadAction<MuinaisjaannosAjoitus[]>) {
      state.museovirasto.selectedMuinaisjaannosDatings = payload
    },
    moveMaannousuLayer(
      state,
      { payload }: PayloadAction<MaannousuInfoLayerIndex>
    ) {
      state.maannousuInfo.placement = payload
    },
    enableHelsinkiHistoricalMap(state, { payload }: PayloadAction<boolean>) {
      state.helsinki.historicalMapEnabled = payload
    },
    selectHelsinkiHistoricalMap(
      state,
      { payload }: PayloadAction<HelsinkiHistoricalMap>
    ) {
      state.helsinki.historicalMap = payload
    },
    showParishNames(state, { payload }: PayloadAction<boolean>) {
      state.parishes1938.showNames = payload
    },
    selectViabundusYear(state, { payload }: PayloadAction<number>) {
      state.viabundus.selectedYear = payload
    },
    setMuseovirastoDataSource(
      state,
      { payload }: PayloadAction<MuseovirastoDataSource>
    ) {
      state.museovirasto.dataSource = payload
    },
    setMuseovirastoWorkerUrl(state, { payload }: PayloadAction<string>) {
      state.museovirasto.url.worker = payload
    },
    changeLanguage(state, { payload }: PayloadAction<Language>) {
      state.language = payload
    },
    showPage(state, { payload }: PayloadAction<PageId | undefined>) {
      state.visiblePage = payload
    },
    showLoadingAnimation(state, { payload }: PayloadAction<boolean>) {
      state.concurrentPendingJobsCounter = Math.max(
        0,
        state.concurrentPendingJobsCounter + (payload ? 1 : -1)
      )
      state.showLoadingAnimation = state.concurrentPendingJobsCounter > 0
    },
    zoomChanged(state, { payload }: PayloadAction<number>) {
      state.mapZoom = payload
    },
    mapCenterChanged(state, { payload }: PayloadAction<[number, number]>) {
      state.mapCenterCoordinates = payload
    },
    setLinkedFeature(
      state,
      { payload }: PayloadAction<LinkedFeature | undefined>
    ) {
      state.linkedFeature = payload
    },
    identificationComplete(
      state,
      { payload }: PayloadAction<IdentifiedMapFeatures>
    ) {
      if (!payload.features.length) return
      const previous = state.identifiedMapFeatures
      if (previous && previous.requestTimestamp > payload.requestTimestamp)
        return
      state.visiblePage = PageId.Details
      state.identifiedMapFeatures = payload
    },
    searchFeatures(state, _action: PayloadAction<string>) {
      state.search = undefined
    },
    searchComplete(state, { payload }: PayloadAction<MapFeature[]>) {
      state.search = { features: payload }
    }
  }
})

export const rootReducer = settingsSlice.reducer
export const actions = {
  ...settingsSlice.actions,
  // These commands are handled by OpenLayers. Its events update the store.
  zoom: createAction<"in" | "out">("map/zoom"),
  centerOnPosition: createAction("map/centerOnPosition"),
  centerOnLinkedFeature: createAction("map/centerOnLinkedFeature"),
  identifyFeatures: createAction<{
    coordinates: [number, number]
    requestTimestamp: number
  }>("map/identifyFeatures")
}
