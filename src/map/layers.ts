import type Map from "ol/Map"
import { LayerGroup, MaannousuInfoLayerIndex } from "../common/layers.types"
import { MuseovirastoDataSource, type Settings } from "../store/storeTypes"
import AhvenanmaaTileLayer from "./layer/AhvenanmaaTileLayer"
import CurrentPositionAndSelectedLocationMarkerLayer from "./layer/CurrentPositionAndSelectedLocationMarkerLayer"
import GtkTileLayer from "./layer/GtkTileLayer"
import { createLounaistietoLayers } from "./layer/LounaistietoLayers"
import HelsinkiTileLayer from "./layer/HelsinkiTileLayer"
import MMLPohjakarttaTileLayer from "./layer/MMLPohjakarttaTileLayer"
import MMLVanhatKartatTileLayer from "./layer/MMLVanhatKartatTileLayer"
import MaannousuInfoTileLayerGroup from "./layer/MaannousuInfoTileLayerGroup"
import MaisemanMuistiLayer from "./layer/MaisemanMuistiLayer"
import ModelsLayer from "./layer/ModelsLayer"
import MuseovirastoTileLayer from "./layer/MuseovirastoTileLayer"
import MuseovirastoVectorTileLayer from "./layer/MuseovirastoVectorTileLayer"
import CityHistoricalMapLayer from "./layer/CityHistoricalMapLayer"
import { InventoryLayers } from "./layer/InventoryLayers"
import UusimaaAtlas from "./layer/UusimaaAtlas"
import { Parishes1938Layer } from "./layer/Parishes1938Layer"
import ViabundusLayer from "./layer/ViabundusLayer"

export function createLayers(
  map: Map,
  settings: Settings,
  updateTileLoadingStatus: (loading: boolean) => void
) {
  const basemap = new MMLPohjakarttaTileLayer(settings, updateTileLoadingStatus)
  const gtk = new GtkTileLayer(settings, updateTileLoadingStatus)
  const historical = new MMLVanhatKartatTileLayer(
    settings,
    updateTileLoadingStatus
  )
  const ahvenanmaa = new AhvenanmaaTileLayer(settings, updateTileLoadingStatus)
  const onMapRenderCompleteOnce = (callback: () => void) =>
    map.once("rendercomplete", () => callback())
  const maannousu = new MaannousuInfoTileLayerGroup(settings, {
    kind: "terrain",
    onMapRenderCompleteOnce,
    updateTileLoadingStatus
  })
  const glacial = new MaannousuInfoTileLayerGroup(settings, {
    kind: "ice",
    onMapRenderCompleteOnce
  })
  const museovirasto =
    settings.museovirasto.dataSource === MuseovirastoDataSource.PMTiles
      ? new MuseovirastoVectorTileLayer(
          map,
          settings,
          updateTileLoadingStatus,
          settings.museovirasto.url.worker
        )
      : new MuseovirastoTileLayer(settings, updateTileLoadingStatus)
  const lounaistieto = createLounaistietoLayers(
    settings,
    updateTileLoadingStatus
  )
  const espoo = new CityHistoricalMapLayer(
    "espoo",
    settings,
    updateTileLoadingStatus
  )
  const vantaa = new CityHistoricalMapLayer(
    "vantaa",
    settings,
    updateTileLoadingStatus
  )
  const turku = new CityHistoricalMapLayer(
    "turku",
    settings,
    updateTileLoadingStatus
  )
  const helsinki = new HelsinkiTileLayer(settings, updateTileLoadingStatus)
  const maisemanMuisti = new MaisemanMuistiLayer(settings)
  const models = new ModelsLayer(settings)
  const inventories = {
    mip: new InventoryLayers(LayerGroup.Mip, settings, updateTileLoadingStatus),
    kioski: new InventoryLayers(
      LayerGroup.Kioski,
      settings,
      updateTileLoadingStatus
    ),
    esku: new InventoryLayers(
      LayerGroup.Esku,
      settings,
      updateTileLoadingStatus
    ),
    etelaPohjanmaa: new InventoryLayers(
      LayerGroup.EtelaPohjanmaa,
      settings,
      updateTileLoadingStatus
    ),
    pohjoisSavo: new InventoryLayers(
      LayerGroup.PohjoisSavo,
      settings,
      updateTileLoadingStatus
    ),
    pirkanmaa: new InventoryLayers(
      LayerGroup.Pirkanmaa,
      settings,
      updateTileLoadingStatus
    ),
    pohjanmaa: new InventoryLayers(
      LayerGroup.Pohjanmaa,
      settings,
      updateTileLoadingStatus
    ),
    lappi: new InventoryLayers(
      LayerGroup.Lappi,
      settings,
      updateTileLoadingStatus
    ),
    keskiPohjanmaa: new InventoryLayers(
      LayerGroup.KeskiPohjanmaa,
      settings,
      updateTileLoadingStatus
    ),
    kainuu: new InventoryLayers(
      LayerGroup.Kainuu,
      settings,
      updateTileLoadingStatus
    ),
    pohjoisKarjala: new InventoryLayers(
      LayerGroup.PohjoisKarjala,
      settings,
      updateTileLoadingStatus
    ),
    etelaKarjala: new InventoryLayers(
      LayerGroup.EtelaKarjala,
      settings,
      updateTileLoadingStatus
    ),
    kymenlaakso: new InventoryLayers(
      LayerGroup.Kymenlaakso,
      settings,
      updateTileLoadingStatus
    ),
    pohjoisPohjanmaa: new InventoryLayers(
      LayerGroup.PohjoisPohjanmaa,
      settings,
      updateTileLoadingStatus
    ),
    paijatHame: new InventoryLayers(
      LayerGroup.PaijatHame,
      settings,
      updateTileLoadingStatus
    ),
    uusimaaHeritage: new InventoryLayers(
      LayerGroup.UusimaaHeritage,
      settings,
      updateTileLoadingStatus
    ),
    alandHeritage: new InventoryLayers(
      LayerGroup.AlandHeritage,
      settings,
      updateTileLoadingStatus
    ),
    kantaHame: new InventoryLayers(
      LayerGroup.KantaHame,
      settings,
      updateTileLoadingStatus
    )
  }
  const uusimaa = new UusimaaAtlas(settings, updateTileLoadingStatus)
  const parishes1938 = new Parishes1938Layer(settings, updateTileLoadingStatus)
  const viabundus = new ViabundusLayer(settings, updateTileLoadingStatus)
  const markers = new CurrentPositionAndSelectedLocationMarkerLayer(settings)

  // Drawing order, from the basemap to the location markers.
  for (const layer of [
    basemap,
    gtk,
    historical,
    ...Object.values(lounaistieto),
    espoo,
    vantaa,
    turku,
    uusimaa,
    parishes1938,
    ...Object.values(inventories),
    ahvenanmaa,
    museovirasto,
    helsinki,
    viabundus,
    maisemanMuisti,
    models,
    markers
  ]) {
    map.addLayer(layer.getLayer())
  }

  function moveMaannousu(placement: MaannousuInfoLayerIndex) {
    const layers = map.getLayers()
    const anchor =
      placement === MaannousuInfoLayerIndex.Bottom ? ahvenanmaa : markers
    layers.remove(maannousu.getLayerGroup())
    layers.remove(glacial.getLayerGroup())
    const index = layers.getArray().indexOf(anchor.getLayer())
    layers.insertAt(index, glacial.getLayerGroup())
    layers.insertAt(index, maannousu.getLayerGroup())
  }

  moveMaannousu(settings.maannousuInfo.placement)
  return {
    basemap,
    gtk,
    historical,
    ...lounaistieto,
    parishes1938,
    ...inventories,
    espoo,
    vantaa,
    turku,
    uusimaa,
    ahvenanmaa,
    museovirasto,
    helsinki,
    viabundus,
    maisemanMuisti,
    models,
    markers,
    maannousu,
    glacial,
    moveMaannousu
  }
}

export type MapLayers = ReturnType<typeof createLayers>
