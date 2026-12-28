import { LayerGroup } from "../common/layers.types"
import { ActionTypeEnum, type ActionTypes } from "../store/actionTypes"
import type { Settings } from "../store/storeTypes"
import type { MapLayers } from "./layers"

export function createLayerUpdater(layers: MapLayers) {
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
    [LayerGroup.Helsinki]: [helsinki],
    [LayerGroup.Models]: [layers.models],
    [LayerGroup.MaisemanMuisti]: [layers.maisemanMuisti],
    [LayerGroup.Viabundus]: [viabundus]
  }

  function selectLayers(group: LayerGroup, settings: Settings) {
    switch (group) {
      case LayerGroup.MMLPohjakartta:
        basemap.selectedMaanmittauslaitosLayerChanged(settings)
        maannousu.onMaanmittauslaitosSelectedLayerChange(settings)
        break
      case LayerGroup.MMLVanhatKartat:
        historical.selectedMaanmittauslaitosVanhatKartatLayerChanged(settings)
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

  return (action: ActionTypes, settings: Settings) => {
    switch (action.type) {
      case ActionTypeEnum.CHANGE_LAYER_OPACITY:
        for (const layer of groups[action.layerGroup]) {
          if ("opacityChanged" in layer) layer.opacityChanged(settings)
        }
        break
      case ActionTypeEnum.ENABLE_LAYER_GROUP:
        for (const layer of groups[action.layerGroup])
          layer.updateLayerVisibility(settings)
        break
      case ActionTypeEnum.SELECT_VISIBLE_LAYERS:
        selectLayers(action.layerGroup, settings)
        break
      case ActionTypeEnum.SELECT_VISIBLE_MUINAISJÄÄNNÖS_TYPE:
        museovirasto.selectedMuinaisjaannosTypesChanged(settings)
        break
      case ActionTypeEnum.SELECT_VISIBLE_MUINAISJÄÄNNÖS_DATING:
        museovirasto.selectedMuinaisjaannosDatingsChanged(settings)
        break
      case ActionTypeEnum.MOVE_MAANNOUSU_LAYER:
        layers.moveMaannousu(action.placement)
        break
      case ActionTypeEnum.SELECT_VIABUNDUS_YEAR:
        viabundus.yearChanged(action.year)
        break
      case ActionTypeEnum.ZOOM_CHANGED:
        maannousu.onZoomChanged(settings)
        break
    }
  }
}
