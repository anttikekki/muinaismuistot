import { ModelFeature } from "../common/3dModels.types"
import {
  AhvenanmaaLayer,
  FeatureLayer,
  inventoryLayers,
  UusimaaLayer,
  GtkLayer,
  HistoricalAtlasMap,
  LandscapeHistoryLayer,
  SatakuntaLayer,
  EspooHistoricalMap,
  VantaaHistoricalMap,
  TurkuHistoricalMap,
  HelsinkiHistoricalMap,
  HelsinkiFortificationLayer,
  Language,
  MMLPohjakarttaLayer,
  MMLVanhatKartatLayer,
  MaannousuInfoLayer,
  MaannousuInfoLayerIndex,
  MuseovirastoLayer
} from "../common/layers.types"
import { MapFeature } from "../common/mapFeature.types"
import {
  MuinaisjaannosAjoitus,
  MuinaisjaannosTyyppi
} from "../common/museovirasto.types"

interface InventorySettings<T extends Record<string,string>> {
  selectedLayers: T[keyof T][]
  opacity: number
  enabled: boolean
}

export enum PageId {
  Search = "searchPage",
  Settings = "settingsPage",
  Details = "detailsPage"
}

export enum MuseovirastoDataSource {
  WMS = "WMS",
  PMTiles = "PMTiles"
}

export interface IdentifiedMapFeatures {
  requestTimestamp: number
  features: MapFeature[]
  models: ModelFeature[]
}

export interface LinkedFeature {
  /** [x, y] */
  coordinates: [number, number]
  layer?: FeatureLayer
  /**
   * Featuren rekisteri-id. Tämä ei ole uniikki id.
   */
  id?: string
  name?: string
}

export interface SearchResults {
  features: MapFeature[]
}

export interface Settings {
  concurrentPendingJobsCounter: number
  showLoadingAnimation: boolean
  visiblePage?: PageId
  identifiedMapFeatures?: IdentifiedMapFeatures
  search?: SearchResults
  linkedFeature?: LinkedFeature
  mapZoom: number
  mapCenterCoordinates?: [number, number]
  language: Language
  maanmittauslaitos: {
    basemap: {
      selectedLayer: MMLPohjakarttaLayer
      url: {
        WMTSCapabilities: string
      }
      apiKey: string
      enabled: boolean
    }
    vanhatKartat: {
      selectedLayers: MMLVanhatKartatLayer[]
      url: {
        wms: string
      }
      opacity: number
      enabled: boolean
    }
  }
  maannousuInfo: {
    selectedLayer: MaannousuInfoLayer
    url: {
      geotiff: string
    }
    placement: MaannousuInfoLayerIndex
    opacity: number
    enabled: boolean
  }
  museovirasto: {
    dataSource: MuseovirastoDataSource
    selectedLayers: MuseovirastoLayer[]
    selectedMuinaisjaannosTypes: MuinaisjaannosTyyppi[]
    selectedMuinaisjaannosDatings: MuinaisjaannosAjoitus[]
    url: {
      wms: string
      wfs: string
      worker: string
    }
    opacity: number
    enabled: boolean
  }
  ahvenanmaa: {
    selectedLayers: AhvenanmaaLayer[]
    url: {
      export: string
      identify: string
      find: string
      typeAndDating: string
    }
    opacity: number
    enabled: boolean
  }
  models: {
    url: {
      geojson: string
    }
    enabled: boolean
  }
  maisemanMuisti: {
    url: {
      geojson: string
    }
    enabled: boolean
  }
  parishes1938: { enabled: boolean; opacity: number; showNames: boolean }
  viabundus: {
    selectedYear: number
    url: {
      geojson: string
    }
    opacity: number
    enabled: boolean
  }
  gtk: {
    selectedLayers: GtkLayer[]
    url: {
      export: string
    }
    opacity: number
    enabled: boolean
  }
  historicalAtlases: {
    url: { kalmberg: string; senate: string }
    selectedLayer: HistoricalAtlasMap
    opacity: number
    enabled: boolean
  }
  landscapeHistory: {
    url: { map: string; coverage: string }
    selectedLayers: LandscapeHistoryLayer[]
    opacity: number
    enabled: boolean
  }
  mip: InventorySettings<typeof inventoryLayers.mip>
  kioski: InventorySettings<typeof inventoryLayers.kioski>
  esku: InventorySettings<typeof inventoryLayers.esku>
  etelaPohjanmaa: InventorySettings<typeof inventoryLayers.etelaPohjanmaa>
  pohjoisSavo: InventorySettings<typeof inventoryLayers.pohjoisSavo>
  pirkanmaa: InventorySettings<typeof inventoryLayers.pirkanmaa>
  pohjanmaa: InventorySettings<typeof inventoryLayers.pohjanmaa>
  lappi: InventorySettings<typeof inventoryLayers.lappi>
  keskiPohjanmaa: InventorySettings<typeof inventoryLayers.keskiPohjanmaa>
  kainuu: InventorySettings<typeof inventoryLayers.kainuu>
  pohjoisKarjala: InventorySettings<typeof inventoryLayers.pohjoisKarjala>
  etelaKarjala: InventorySettings<typeof inventoryLayers.etelaKarjala>
  kymenlaakso: InventorySettings<typeof inventoryLayers.kymenlaakso>
  pohjoisPohjanmaa: InventorySettings<typeof inventoryLayers.pohjoisPohjanmaa>
  paijatHame: InventorySettings<typeof inventoryLayers.paijatHame>
  uusimaaHeritage: InventorySettings<typeof inventoryLayers.uusimaaHeritage>
  alandHeritage: InventorySettings<typeof inventoryLayers.alandHeritage>
  kantaHame: InventorySettings<typeof inventoryLayers.kantaHame>
  uusimaa: {
    selectedLayers: UusimaaLayer[]
    opacity: number
    enabled: boolean
  }
  satakuntaHeritage: {
    url: string
    selectedLayers: SatakuntaLayer[]
    opacity: number
    enabled: boolean
  }
  espoo: {
    selectedLayer: EspooHistoricalMap
    url: { wms: string }
    opacity: number
    enabled: boolean
  }
  vantaa: {
    selectedLayer: VantaaHistoricalMap
    url: { wms: string }
    opacity: number
    enabled: boolean
  }
  turku: {
    selectedLayer: TurkuHistoricalMap
    url: { wms: string }
    opacity: number
    enabled: boolean
  }
  helsinki: {
    historicalMap: HelsinkiHistoricalMap
    historicalMapEnabled: boolean
    selectedLayers: HelsinkiFortificationLayer[]
    url: {
      wms: string
    }
    opacity: number
    enabled: boolean
  }
}
