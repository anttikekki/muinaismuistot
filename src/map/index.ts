import { Feature as GeoJSONFeature } from "geojson"
import Collection from "ol/Collection"
import Feature from "ol/Feature"
import Geolocation from "ol/Geolocation"
import Map from "ol/Map"
import View from "ol/View"
import { ScaleLine } from "ol/control"
import { Coordinate } from "ol/coordinate"
import { Extent } from "ol/extent"
import GeoJSON from "ol/format/GeoJSON"
import Geometry from "ol/geom/Geometry"
import Layer from "ol/layer/Layer"
import VectorLayer from "ol/layer/Vector"
import "ol/ol.css"
import { Pixel } from "ol/pixel"
import { get as getProjection } from "ol/proj"
import { register as registerProj4 } from "ol/proj/proj4"
import Source from "ol/source/Source"
import VectorSource from "ol/source/Vector"
import proj4 from "proj4"
import { Store } from "redux"
import { isModelFeature } from "../common/3dModels.types"
import {
  LayerGroup,
  MaannousuInfoLayerIndex,
  MuseovirastoLayer
} from "../common/layers.types"
import { isMaisemanMuistiFeature } from "../common/maisemanMuisti.types"
import { MapFeature, isGeoJSONFeature } from "../common/mapFeature.types"
import { isMuinaisjaannosPisteFeature } from "../common/museovirasto.types"
import { standaloneModels } from "../common/util/standaloneModels"
import { isViabundusFeature } from "../common/viabundus.types"
import { StoreListener } from "../store"
import { ActionTypeEnum, ActionTypes } from "../store/actionTypes"
import { MuseovirastoDataSource, Settings } from "../store/storeTypes"
import AhvenanmaaTileLayer from "./layer/AhvenanmaaTileLayer"
import CurrentPositionAndSelectedLocationMarkerLayer from "./layer/CurrentPositionAndSelectedLocationMarkerLayer"
import GtkTileLayer from "./layer/GtkTileLayer"
import HelsinkiTileLayer from "./layer/HelsinkiTileLayer"
import MMLPohjakarttaTileLayer from "./layer/MMLPohjakarttaTileLayer"
import MMLVanhatKartatTileLayer from "./layer/MMLVanhatKartatTileLayer"
import MaannousuInfoGlacialTileLayerGroup from "./layer/MaannousuInfoGlacialTileLayerGroup"
import MaannousuInfoTileLayerGroup from "./layer/MaannousuInfoTileLayerGroup"
import MaisemanMuistiLayer from "./layer/MaisemanMuistiLayer"
import ModelsLayer from "./layer/ModelsLayer"
import MuseovirastoTileLayer from "./layer/MuseovirastoTileLayer"
import MuseovirastoVectorTileLayer from "./layer/MuseovirastoVectorTileLayer"
import ViabundusLayer from "./layer/ViabundusLayer"

const FINNISH_EPSG_3067 = "EPSG:3067"
const INITIAL_MAP_CENTER = [385249.63630000036, 6672695.7579] // Helsinki

const isInitialMapCenter = (coordinate?: Coordinate): boolean => {
  if (!coordinate) {
    return false
  }
  return (
    coordinate[0] === INITIAL_MAP_CENTER[0] &&
    coordinate[1] === INITIAL_MAP_CENTER[1]
  )
}

export default class MuinaismuistotMap {
  private readonly store: Store<Settings, ActionTypes>
  private readonly map: Map
  private readonly view: View
  private readonly geolocation: Geolocation
  private readonly maanmittauslaitosTileLayer: MMLPohjakarttaTileLayer
  private readonly maanmittauslaitosVanhatKartatTileLayer: MMLVanhatKartatTileLayer
  private readonly maannousuInfoTileLayerGroup: MaannousuInfoTileLayerGroup
  private readonly maannousuInfoGlacialTileLayerGroup: MaannousuInfoGlacialTileLayerGroup
  private readonly museovirastoTileLayer: MuseovirastoTileLayer
  private readonly museovirastoVectorTileLayer?: MuseovirastoVectorTileLayer
  private readonly ahvenanmaaTileLayer: AhvenanmaaTileLayer
  private readonly positionAndSelectedLocation: CurrentPositionAndSelectedLocationMarkerLayer
  private readonly modelsLayer: ModelsLayer
  private readonly maisemanMuistiLayer: MaisemanMuistiLayer
  private readonly viabundusLayer: ViabundusLayer
  private readonly gtkLayer: GtkTileLayer
  private readonly helsinkiLayer: HelsinkiTileLayer
  private tileLoadingCounter = 0

  public constructor(store: Store<Settings, ActionTypes>) {
    this.store = store
    const settings = store.getState()

    proj4.defs(
      FINNISH_EPSG_3067,
      "+proj=utm +zone=35 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs"
    )
    registerProj4(proj4)

    // MML:n taustakartan alue
    const extent: Extent = [50199.4814, 6582464.0358, 761274.6247, 7799839.8902]
    getProjection(FINNISH_EPSG_3067)?.setExtent(extent)

    this.view = new View({
      center: settings.mapCenterCoordinates ?? INITIAL_MAP_CENTER, // Default: Helsinki
      projection: FINNISH_EPSG_3067,
      zoom: settings.mapZoom,
      enableRotation: false
    })

    const scaleControl = new ScaleLine({
      units: "metric"
    })

    this.map = new Map({
      target: "map",
      view: this.view,
      controls: new Collection([scaleControl])
    })

    this.maanmittauslaitosTileLayer = new MMLPohjakarttaTileLayer(
      settings,
      this.updateTileLoadingStatus
    )
    this.gtkLayer = new GtkTileLayer(settings, this.updateTileLoadingStatus)
    this.ahvenanmaaTileLayer = new AhvenanmaaTileLayer(
      settings,
      this.updateTileLoadingStatus
    )
    this.maanmittauslaitosVanhatKartatTileLayer = new MMLVanhatKartatTileLayer(
      settings,
      this.updateTileLoadingStatus
    )
    this.maannousuInfoTileLayerGroup = new MaannousuInfoTileLayerGroup({
      settings,
      onMapRenderCompleteOnce: (fn) =>
        this.map.once("rendercomplete", () => fn()),
      updateTileLoadingStatus: this.updateTileLoadingStatus
    })
    this.maannousuInfoGlacialTileLayerGroup =
      new MaannousuInfoGlacialTileLayerGroup({
        settings,
        onMapRenderCompleteOnce: (fn) =>
          this.map.once("rendercomplete", () => fn())
      })
    this.museovirastoTileLayer = new MuseovirastoTileLayer(
      settings,
      this.updateTileLoadingStatus
    )
    if (settings.museovirasto.dataSource === MuseovirastoDataSource.PMTiles) {
      this.museovirastoVectorTileLayer = new MuseovirastoVectorTileLayer(
        this.map,
        settings,
        this.updateTileLoadingStatus,
        settings.museovirasto.url.worker
      )
    }
    this.helsinkiLayer = new HelsinkiTileLayer(
      settings,
      this.updateTileLoadingStatus
    )
    this.maisemanMuistiLayer = new MaisemanMuistiLayer(settings)
    this.modelsLayer = new ModelsLayer(settings)
    this.viabundusLayer = new ViabundusLayer(
      settings,
      this.updateTileLoadingStatus
    )
    this.positionAndSelectedLocation =
      new CurrentPositionAndSelectedLocationMarkerLayer(settings)

    this.map.addLayer(this.maanmittauslaitosTileLayer.getLayer())
    this.map.addLayer(this.gtkLayer.getLayer())
    this.map.addLayer(this.maanmittauslaitosVanhatKartatTileLayer.getLayer())
    this.map.addLayer(this.ahvenanmaaTileLayer.getLayer())
    this.map.addLayer(
      this.museovirastoVectorTileLayer?.getLayer() ??
        this.museovirastoTileLayer.getLayer()
    )
    this.map.addLayer(this.helsinkiLayer.getLayer())
    this.map.addLayer(this.viabundusLayer.getLayer())
    this.map.addLayer(this.maisemanMuistiLayer.getLayer())
    this.map.addLayer(this.modelsLayer.getLayer())
    this.map.addLayer(this.positionAndSelectedLocation.getLayer())

    // Adds Maannousu.info layers to correct index
    this.moveMaannousuLayers(settings.maannousuInfo.placement)

    this.map.on("singleclick", (e) => {
      this.indentifyFeaturesOnCoordinate(e.coordinate, Date.now())
    })

    this.geolocation = new Geolocation({
      projection: this.view.getProjection(),
      tracking: true,
      trackingOptions: {
        enableHighAccuracy: true
      }
    })

    this.geolocation.once("change:position", () =>
      store.dispatch({
        type: ActionTypeEnum.FIRST_USER_LOCATION_DETECTION_COMPLETE
      })
    )
    this.geolocation.on("change:position", this.geolocationChanged)

    // Keskitetään kartta valittuun kohteeseen heti kun sivu aukeaa
    if (settings.linkedFeature) {
      this.view.setCenter(settings.linkedFeature.coordinates)
    }

    this.map.on("moveend", () => {
      const zoom = this.view.getZoom()
      if (zoom !== undefined) {
        store.dispatch({
          type: ActionTypeEnum.ZOOM_CHANGED,
          zoom
        })
      }

      const mapCenter = this.view.getCenter()
      if (mapCenter) {
        store.dispatch({
          type: ActionTypeEnum.MAP_CENTER_CHANGED,
          coordinates: [mapCenter[0], mapCenter[1]]
        })
      }
    })
  }

  private setMapLocation = (coordinates: Coordinate) => {
    this.view.setCenter(coordinates)
  }

  private geolocationChanged = () => {
    const position = this.geolocation.getPosition()
    if (position) {
      this.positionAndSelectedLocation.addCurrentPositionMarker(position)
    }
  }

  private centerToCurrentPositions = () => {
    const position = this.geolocation.getPosition()
    if (position) {
      this.view.setCenter(position)
    }
  }

  private firstGeolocationDetetcted = (settings: Settings) => {
    const position = this.geolocation.getPosition()
    if (position) {
      /**
       * Keskitetään kartta käyttäjän sijaintiin VAIN jos ei ole
       * valittuna linkitettyä kohdetta, eikä osoitteessa ole kartan
       * sijaintia. Muuten linkillä sisään tullut
       * käyttäjä päätyy omaan sijaintiinsa eikä kohteeseen/paikkaam, jota
       * tuli katsomaan.
       */
      if (
        !settings.linkedFeature &&
        isInitialMapCenter(this.view.getCenter())
      ) {
        this.view.setCenter(position)
      }
      this.positionAndSelectedLocation.addCurrentPositionMarker(position)
    }
  }

  public mapUpdaterStoreListener: StoreListener = {
    predicate: () => true,
    effect: (action, listenerApi) => {
      const settings = listenerApi.getState()
      switch (action.type) {
        case ActionTypeEnum.FIRST_USER_LOCATION_DETECTION_COMPLETE:
          this.firstGeolocationDetetcted(settings)
          break
        case ActionTypeEnum.ZOOM:
          this.zoom(action.zoomDirection === "in" ? 1 : -1)
          break
        case ActionTypeEnum.ZOOM_CHANGED:
          this.maannousuInfoTileLayerGroup.onZoomChanged(settings)
          break
        case ActionTypeEnum.CENTER_MAP_TO_CURRENT_POSITION:
          this.centerToCurrentPositions()
          break
        case ActionTypeEnum.SET_LINKED_FEATURE:
          const { linkedFeature } = action
          if (linkedFeature) {
            this.setMapLocation(linkedFeature.coordinates)
            this.positionAndSelectedLocation.showLinkedFeatureMarker(
              linkedFeature.coordinates
            )
          } else {
            this.positionAndSelectedLocation.hideLinkedFeatureMarker()
          }
          break
        case ActionTypeEnum.CENTER_MAP_TO_LINKED_FEATURE:
          if (settings.linkedFeature) {
            this.setMapLocation(settings.linkedFeature.coordinates)
          }
          break
        case ActionTypeEnum.IDENTIFY_MAP_FEATURES_ON_COORDINATE:
          this.indentifyFeaturesOnCoordinate(
            action.coordinates,
            action.requestTimestamp
          )
          break
        case ActionTypeEnum.CHANGE_LAYER_OPACITY:
          this.layerOpacityChanged(action.layerGroup, settings)
          break
        case ActionTypeEnum.ENABLE_LAYER_GROUP:
          this.layerGroupVisibilityChanged(action.layerGroup, settings)
          break
        case ActionTypeEnum.SELECT_VISIBLE_LAYERS:
          this.layerGroupSelectedLayersChanged(action.layerGroup, settings)
          break
        case ActionTypeEnum.SELECT_VISIBLE_MUINAISJÄÄNNÖS_TYPE:
          this.museovirastoTileLayer.selectedMuinaisjaannosTypesChanged(
            settings
          )
          this.museovirastoVectorTileLayer?.selectedMuinaisjaannosTypesChanged(
            settings
          )
          break
        case ActionTypeEnum.SELECT_VISIBLE_MUINAISJÄÄNNÖS_DATING:
          this.museovirastoTileLayer.selectedMuinaisjaannosDatingsChanged(
            settings
          )
          this.museovirastoVectorTileLayer?.selectedMuinaisjaannosDatingsChanged(
            settings
          )
          break
        case ActionTypeEnum.MOVE_MAANNOUSU_LAYER: {
          this.moveMaannousuLayers(action.placement)
          break
        }
        case ActionTypeEnum.SELECT_VIABUNDUS_YEAR: {
          this.viabundusLayer.yearChanged(action.year)
          break
        }
      }
    }
  }

  private moveMaannousuLayers = (placement: MaannousuInfoLayerIndex) => {
    const layers = this.map.getLayers()
    const layersArray = layers.getArray()
    const maannousuLayer = this.maannousuInfoTileLayerGroup.getLayerGroup()
    const maannousuGlacialLayer =
      this.maannousuInfoGlacialTileLayerGroup.getLayerGroup()

    layers.remove(maannousuLayer)
    layers.remove(maannousuGlacialLayer)

    const targetIndex = ((): number => {
      switch (placement) {
        case MaannousuInfoLayerIndex.Bottom: {
          return layersArray.indexOf(this.ahvenanmaaTileLayer.getLayer())
        }
        case MaannousuInfoLayerIndex.Top: {
          return layersArray.indexOf(
            this.positionAndSelectedLocation.getLayer()
          )
        }
      }
    })()

    layers.insertAt(targetIndex, maannousuGlacialLayer)
    layers.insertAt(targetIndex, maannousuLayer)
  }

  private updateTileLoadingStatus = (loading: boolean) => {
    const oldCounterValue = this.tileLoadingCounter

    if (loading) {
      this.tileLoadingCounter++
    } else if (this.tileLoadingCounter > 0) {
      this.tileLoadingCounter--
    }

    if (oldCounterValue === 0 && this.tileLoadingCounter === 1) {
      this.showLoadingAnimationInUI(true)
    } else if (oldCounterValue === 1 && this.tileLoadingCounter === 0) {
      this.showLoadingAnimationInUI(false)
    }
  }

  private showLoadingAnimationInUI = (show: boolean) => {
    this.store.dispatch({
      type: ActionTypeEnum.SHOW_LOADING_ANIMATION,
      show
    })
  }

  private getFeaturesAtPixelAtGeoJsonLayer(
    pixel: Pixel,
    geoJsonLayer?: VectorLayer<VectorSource<Feature<Geometry>>>
  ): GeoJSONFeature[] {
    const geojsonFormat = new GeoJSON()
    const features = this.map
      .getFeaturesAtPixel(pixel, {
        layerFilter: (layer: Layer<Source>) => layer === geoJsonLayer,
        hitTolerance: 10
      })
      .filter((f): f is Feature<Geometry> => f instanceof Feature)
    return geojsonFormat.writeFeaturesObject(features).features
  }

  private indentifyFeaturesOnCoordinate = (
    coordinate: Coordinate,
    requestTimestamp: number
  ) => {
    const mapSize = this.map.getSize()
    if (!mapSize) return
    this.showLoadingAnimationInUI(true)
    const pixel = this.map.getPixelFromCoordinate(coordinate)

    const settings = this.store.getState()

    const ahvenanmaaQuery = this.ahvenanmaaTileLayer.identifyFeaturesAt(
      coordinate,
      mapSize,
      this.map.getView().calculateExtent(mapSize),
      settings
    )

    const linkedFeature = settings.linkedFeature
    const linkedMuseovirastoFeature =
      linkedFeature?.layer &&
      linkedFeature.id &&
      linkedFeature.coordinates[0] === coordinate[0] &&
      linkedFeature.coordinates[1] === coordinate[1] &&
      Object.values(MuseovirastoLayer).includes(
        linkedFeature.layer as MuseovirastoLayer
      )
        ? { logicalLayerId: linkedFeature.layer, registryId: linkedFeature.id }
        : undefined
    const museovirastoQuery = this.museovirastoVectorTileLayer
      ? linkedMuseovirastoFeature
        ? this.museovirastoVectorTileLayer.findFeaturesByRegister(
            [linkedMuseovirastoFeature]
          )
        : this.museovirastoVectorTileLayer.identifyFeaturesAt(pixel)
      : this.museovirastoTileLayer.identifyFeaturesAt(
          coordinate,
          this.view.getResolution(),
          this.view.getProjection(),
          settings
        )

    const maalinnoitusQuery = this.helsinkiLayer.identifyFeaturesAt(
      coordinate,
      this.view.getResolution(),
      this.view.getProjection(),
      settings
    )

    const modelsResult = settings.models.enabled
      ? this.getFeaturesAtPixelAtGeoJsonLayer(
          pixel,
          this.modelsLayer.getLayer()
        ).filter((f) => isModelFeature(f))
      : []

    const maisemanMuistiResult = settings.maisemanMuisti.enabled
      ? this.getFeaturesAtPixelAtGeoJsonLayer(
          pixel,
          this.maisemanMuistiLayer.getLayer()
        ).filter((f) => isMaisemanMuistiFeature(f))
      : []
    const viabunduResult = settings.viabundus.enabled
      ? this.viabundusLayer.removeDuplicateRoadFeatures(
          this.getFeaturesAtPixelAtGeoJsonLayer(
            pixel,
            this.viabundusLayer.getLayer()
          ).filter((f) => isViabundusFeature(f))
        )
      : []

    Promise.all([ahvenanmaaQuery, museovirastoQuery, maalinnoitusQuery])
      .then(([ahvenanmaaResult, museovirastoResult, maalinnoitusFeatures]) => {
        const features: MapFeature[] = [
          ...ahvenanmaaResult.results,
          ...museovirastoResult.features,
          ...maalinnoitusFeatures,
          ...viabunduResult
        ]
          .map((f) => this.modelsLayer.addModelsToFeature(f))
          .map((f) =>
            this.maisemanMuistiLayer.addMaisemanMuistiFeaturesToFeature(f)
          )

        const maisemanMuistiFeatures = maisemanMuistiResult.filter(
          (feature) => {
            // Do not show Maiseman muisti feature if there is Muinaisjäännös piste feature for it in search results
            return !features.some(
              (mapFeature) =>
                isGeoJSONFeature(mapFeature) &&
                isMuinaisjaannosPisteFeature(mapFeature) &&
                mapFeature.properties.mjtunnus === feature.properties?.id
            )
          }
        )

        this.store.dispatch({
          type: ActionTypeEnum.MAP_FEATURE_IDENTIFICATION_COMPLETE,
          identifiedMapFeatures: {
            requestTimestamp,
            features: [
              ...features,
              ...maisemanMuistiFeatures,
              ...standaloneModels(modelsResult, features, maisemanMuistiFeatures)
            ],
            models: modelsResult
          }
        })
      })
      .catch((error: unknown) => {
        console.error("Feature identification failed", error)
      })
      .finally(() => {
        this.showLoadingAnimationInUI(false)
      })
  }

  private zoom = (zoomChange: number) => {
    const zoom = this.view.getZoom()
    if (zoom) {
      this.view.animate({
        zoom: zoom + zoomChange,
        duration: 250
      })
    }
  }

  private layerGroupSelectedLayersChanged = (
    changedLayerGroup: LayerGroup,
    settings: Settings
  ) => {
    switch (changedLayerGroup) {
      case LayerGroup.MMLPohjakartta:
        this.maanmittauslaitosTileLayer.selectedMaanmittauslaitosLayerChanged(
          settings
        )
        this.maannousuInfoTileLayerGroup.onMaanmittauslaitosSelectedLayerChange(
          settings
        )
        break
      case LayerGroup.MMLVanhatKartat:
        this.maanmittauslaitosVanhatKartatTileLayer.selectedMaanmittauslaitosVanhatKartatLayerChanged(
          settings
        )
        break
      case LayerGroup.GTK:
        this.gtkLayer.selectedGTKLayersChanged(settings)
        break
      case LayerGroup.MaannousuInfo:
        this.maannousuInfoTileLayerGroup.onYearChange(settings)
        this.maannousuInfoGlacialTileLayerGroup.onYearChange(settings)
        break
      case LayerGroup.Museovirasto:
        this.museovirastoTileLayer.selectedFeatureLayersChanged(settings)
        this.museovirastoVectorTileLayer?.selectedFeatureLayersChanged(settings)
        break
      case LayerGroup.Ahvenanmaa:
        this.ahvenanmaaTileLayer.selectedFeatureLayersChanged(settings)
        break
      case LayerGroup.Helsinki:
        this.helsinkiLayer.selectedFeatureLayersChanged(settings)
        break
    }
  }

  public searchStoreListener: StoreListener = {
    predicate: (action) => action.type === ActionTypeEnum.SEARCH_FEATURES,
    effect: async (action, api) => {
      if (action.type !== ActionTypeEnum.SEARCH_FEATURES) return

      api.cancelActiveListeners()
      this.showLoadingAnimationInUI(true)
      try {
        const searchResultFeatures = await this.searchFeaturesFromMapLayers(
          action.searchText,
          api.getState(),
          api.signal
        )
        if (!api.signal.aborted) {
          this.store.dispatch({
            type: ActionTypeEnum.SEARCH_FEATURES_COMPLETE,
            searchResultFeatures
          })
        }
      } catch (error) {
        if (!api.signal.aborted) throw error
      } finally {
        this.showLoadingAnimationInUI(false)
      }
    }
  }

  private searchFeaturesFromMapLayers = async (
    searchText: string,
    settings: Settings,
    signal: AbortSignal
  ): Promise<MapFeature[]> => {
    const museovirasto =
      this.museovirastoVectorTileLayer ?? this.museovirastoTileLayer
    const [ahvenanmaaResult, museovirastoResult] = await Promise.all([
      this.ahvenanmaaTileLayer.findFeatures(searchText, settings, signal),
      museovirasto.findFeatures(searchText, settings, signal)
    ])

    return [
      ...ahvenanmaaResult.results,
      ...museovirastoResult.features,
      ...this.viabundusLayer.findFeatures(searchText, settings)
    ]
      .map((f) => this.modelsLayer.addModelsToFeature(f))
      .map((f) =>
        this.maisemanMuistiLayer.addMaisemanMuistiFeaturesToFeature(f)
      )
  }

  private layerOpacityChanged = (
    changedLayerGroup: LayerGroup,
    settings: Settings
  ) => {
    switch (changedLayerGroup) {
      case LayerGroup.MMLVanhatKartat:
        this.maanmittauslaitosVanhatKartatTileLayer.opacityChanged(settings)
        break
      case LayerGroup.GTK:
        this.gtkLayer.opacityChanged(settings)
        break
      case LayerGroup.MaannousuInfo:
        this.maannousuInfoTileLayerGroup.opacityChanged(settings)
        this.maannousuInfoGlacialTileLayerGroup.opacityChanged(settings)
        break
      case LayerGroup.Museovirasto:
        this.museovirastoTileLayer.opacityChanged(settings)
        this.museovirastoVectorTileLayer?.opacityChanged(settings)
        break
      case LayerGroup.Ahvenanmaa:
        this.ahvenanmaaTileLayer.opacityChanged(settings)
        break
      case LayerGroup.Helsinki:
        this.helsinkiLayer.opacityChanged(settings)
        break
      case LayerGroup.Viabundus:
        this.viabundusLayer.opacityChanged(settings)
        break
    }
  }

  private layerGroupVisibilityChanged = (
    changedLayerGroup: LayerGroup,
    settings: Settings
  ) => {
    switch (changedLayerGroup) {
      case LayerGroup.MMLPohjakartta:
        this.maanmittauslaitosTileLayer.updateLayerVisibility(settings)
        break
      case LayerGroup.MMLVanhatKartat:
        this.maanmittauslaitosVanhatKartatTileLayer.updateLayerVisibility(
          settings
        )
        break
      case LayerGroup.GTK:
        this.gtkLayer.updateLayerVisibility(settings)
        break
      case LayerGroup.MaannousuInfo:
        this.maannousuInfoTileLayerGroup.updateLayerVisibility(settings)
        this.maannousuInfoGlacialTileLayerGroup.updateLayerVisibility(settings)
        break
      case LayerGroup.Museovirasto:
        this.museovirastoTileLayer.updateLayerVisibility(settings)
        this.museovirastoVectorTileLayer?.updateLayerVisibility(settings)
        break
      case LayerGroup.Ahvenanmaa:
        this.ahvenanmaaTileLayer.updateLayerVisibility(settings)
        break
      case LayerGroup.Helsinki:
        this.helsinkiLayer.updateLayerVisibility(settings)
        break
      case LayerGroup.Models:
        this.modelsLayer.updateLayerVisibility(settings)
        break
      case LayerGroup.MaisemanMuisti:
        this.maisemanMuistiLayer.updateLayerVisibility(settings)
        break
      case LayerGroup.Viabundus:
        this.viabundusLayer.updateLayerVisibility(settings)
        break
    }
  }
}
