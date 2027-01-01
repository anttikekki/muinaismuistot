import { inventoryGroups, LayerGroup } from "../common/layers.types"
import type { StartListening } from "../store"
import { actions } from "../store/settingsSlice"
import type { Settings } from "../store/storeTypes"
import type { MapLayers } from "./layers"

export function registerLayerListeners(
  startListening: StartListening,
  layers: MapLayers
) {
  const {
    basemap,
    historical,
    gtk,
    ahvenanmaa,
    museovirasto,
    helsinki,
    maannousu,
    glacial,
    viabundus
  } = layers
  const groups = {
    [LayerGroup.MMLPohjakartta]: [basemap],
    [LayerGroup.MMLVanhatKartat]: [historical],
    [LayerGroup.GTK]: [gtk],
    [LayerGroup.MaannousuInfo]: [maannousu, glacial],
    [LayerGroup.Museovirasto]: [museovirasto],
    [LayerGroup.Ahvenanmaa]: [ahvenanmaa],
    [LayerGroup.HistoricalAtlases]: [layers.historicalAtlases],
    [LayerGroup.LandscapeHistory]: [layers.landscapeHistory],
    [LayerGroup.Mip]: [layers.mip],
    [LayerGroup.Kioski]: [layers.kioski],
    [LayerGroup.Esku]: [layers.esku],
    [LayerGroup.EtelaPohjanmaa]: [layers.etelaPohjanmaa],
    [LayerGroup.PohjoisSavo]: [layers.pohjoisSavo],
    [LayerGroup.Pirkanmaa]: [layers.pirkanmaa],
    [LayerGroup.Pohjanmaa]: [layers.pohjanmaa],
    [LayerGroup.Lappi]: [layers.lappi],
    [LayerGroup.KeskiPohjanmaa]: [layers.keskiPohjanmaa],
    [LayerGroup.Kainuu]: [layers.kainuu],
    [LayerGroup.PohjoisKarjala]: [layers.pohjoisKarjala],
    [LayerGroup.EtelaKarjala]: [layers.etelaKarjala],
    [LayerGroup.Kymenlaakso]: [layers.kymenlaakso],
    [LayerGroup.PohjoisPohjanmaa]: [layers.pohjoisPohjanmaa],
    [LayerGroup.PaijatHame]: [layers.paijatHame],
    [LayerGroup.UusimaaHeritage]: [layers.uusimaaHeritage],
    [LayerGroup.AlandHeritage]: [layers.alandHeritage],
    [LayerGroup.KantaHame]: [layers.kantaHame],
    [LayerGroup.Uusimaa]: [layers.uusimaa],
    [LayerGroup.SatakuntaHeritage]: [layers.satakuntaHeritage],
    [LayerGroup.Espoo]: [layers.espoo],
    [LayerGroup.Vantaa]: [layers.vantaa],
    [LayerGroup.Turku]: [layers.turku],
    [LayerGroup.Helsinki]: [helsinki],
    [LayerGroup.Models]: [layers.models],
    [LayerGroup.MaisemanMuisti]: [layers.maisemanMuisti],
    [LayerGroup.Parishes1938]: [layers.parishes1938],
    [LayerGroup.Viabundus]: [viabundus]
  }

  function selectLayers(group: LayerGroup, settings: Settings) {
    switch (group) {
      case LayerGroup.MMLPohjakartta:
        basemap.selectedMaanmittauslaitosLayerChanged(settings)
        maannousu.updateLayerStyles(settings)
        break
      case LayerGroup.MMLVanhatKartat:
        historical.selectedMaanmittauslaitosVanhatKartatLayerChanged(settings)
        break
      case LayerGroup.HistoricalAtlases:
      case LayerGroup.LandscapeHistory:
      case LayerGroup.Mip:
      case LayerGroup.Kioski:
      case LayerGroup.Esku:
      case LayerGroup.EtelaPohjanmaa:
      case LayerGroup.PohjoisSavo:
      case LayerGroup.Pirkanmaa:
      case LayerGroup.Pohjanmaa:
      case LayerGroup.Lappi:
      case LayerGroup.KeskiPohjanmaa:
      case LayerGroup.Kainuu:
      case LayerGroup.PohjoisKarjala:
      case LayerGroup.EtelaKarjala:
      case LayerGroup.Kymenlaakso:
      case LayerGroup.PohjoisPohjanmaa:
      case LayerGroup.PaijatHame:
      case LayerGroup.UusimaaHeritage:
      case LayerGroup.AlandHeritage:
      case LayerGroup.KantaHame:
      case LayerGroup.Uusimaa:
      case LayerGroup.SatakuntaHeritage:
        groups[group][0].updateLayerVisibility(settings)
        break
      case LayerGroup.Espoo:
        layers.espoo.selectedLayerChanged(settings)
        break
      case LayerGroup.Vantaa:
        layers.vantaa.selectedLayerChanged(settings)
        break
      case LayerGroup.Turku:
        layers.turku.selectedLayerChanged(settings)
        break
      case LayerGroup.GTK:
        gtk.selectedGTKLayersChanged(settings)
        break
      case LayerGroup.MaannousuInfo:
        maannousu.onYearChange(settings)
        glacial.onYearChange(settings)
        break
      case LayerGroup.Museovirasto:
      case LayerGroup.Ahvenanmaa:
      case LayerGroup.Helsinki:
        groups[group][0].selectedFeatureLayersChanged(settings)
        break
    }
  }

  startListening({
    actionCreator: actions.changeLayerOpacity,
    effect: ({ payload }, api) => {
      for (const layer of groups[payload.layerGroup]) {
        if ("opacityChanged" in layer) layer.opacityChanged(api.getState())
      }
    }
  })
  startListening({
    actionCreator: actions.enableInventoryGroups,
    effect: (_, api) => {
      const settings = api.getState()
      for (const group of inventoryGroups)
        for (const layer of groups[group]) layer.updateLayerVisibility(settings)
    }
  })
  startListening({
    actionCreator: actions.enableLayerGroup,
    effect: ({ payload }, api) => {
      for (const layer of groups[payload.layerGroup])
        layer.updateLayerVisibility(api.getState())
    }
  })
  startListening({
    actionCreator: actions.selectVisibleLayers,
    effect: ({ payload }, api) =>
      selectLayers(payload.layerGroup, api.getState())
  })
  startListening({
    actionCreator: actions.selectTypes,
    effect: (_, api) =>
      museovirasto.selectedMuinaisjaannosTypesChanged(api.getState())
  })
  startListening({
    actionCreator: actions.selectDatings,
    effect: (_, api) =>
      museovirasto.selectedMuinaisjaannosDatingsChanged(api.getState())
  })
  startListening({
    actionCreator: actions.moveMaannousuLayer,
    effect: ({ payload }) => layers.moveMaannousu(payload)
  })
  startListening({
    actionCreator: actions.enableHelsinkiHistoricalMap,
    effect: (_, api) => helsinki.selectedFeatureLayersChanged(api.getState())
  })
  startListening({
    actionCreator: actions.selectHelsinkiHistoricalMap,
    effect: (_, api) => helsinki.selectedFeatureLayersChanged(api.getState())
  })
  startListening({
    actionCreator: actions.showParishNames,
    effect: (_, api) => layers.parishes1938.updateLayerVisibility(api.getState())
  })
  startListening({
    actionCreator: actions.selectViabundusYear,
    effect: ({ payload }) => viabundus.yearChanged(payload)
  })
  startListening({
    actionCreator: actions.zoomChanged,
    effect: (_, api) => maannousu.updateLayerStyles(api.getState())
  })
}
