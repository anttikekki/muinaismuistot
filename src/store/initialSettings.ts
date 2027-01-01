import {
  AhvenanmaaLayer,
  inventoryLayers,
  UusimaaLayer,
  GtkLayer,
  historicalAtlasMaps,
  landscapeHistoryLayers,
  satakuntaLayers,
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
import {
  MuinaisjaannosAjoitus,
  MuinaisjaannosTyyppi
} from "../common/museovirasto.types"
import { MuseovirastoDataSource, Settings } from "./storeTypes"

const getInitialLang = (): Language => {
  const lang = navigator.language?.substring(0, 2)
  if (Object.values(Language).some((v) => v === lang)) {
    return lang as Language
  }
  return Language.FI
}

export const initialSettings: Settings = {
  concurrentPendingJobsCounter: 0,
  showLoadingAnimation: false,
  visiblePage: undefined,
  linkedFeature: undefined,
  identifiedMapFeatures: undefined,
  search: undefined,
  mapZoom: 8,
  mapCenterCoordinates: undefined,
  language: getInitialLang(),
  maanmittauslaitos: {
    basemap: {
      selectedLayer: MMLPohjakarttaLayer.Taustakartta,
      url: {
        WMTSCapabilities:
          "https://avoin-karttakuva.maanmittauslaitos.fi/avoin/wmts/1.0.0/WMTSCapabilities.xml"
      },
      /**
       * This API key is just for the free avoin-karttakuva.maanmittauslaitos.fi
       */
      apiKey: "0593cc3c-e12f-489c-b8d6-c9a6965b4bfe",
      enabled: true
    },
    vanhatKartat: {
      selectedLayers: [
        MMLVanhatKartatLayer.Venäläinen_topografinen_kartta_1870_1944
      ],
      url: {
        wms: "https://paituli.csc.fi/geoserver/paituli/wms"
      },
      opacity: 1,
      enabled: false
    }
  },
  maannousuInfo: {
    selectedLayer: MaannousuInfoLayer.Vuosi6000eaa,
    url: {
      geotiff: "https://maannousu.info/api/v2"
    },
    placement: MaannousuInfoLayerIndex.Bottom,
    opacity: 1,
    enabled: false
  },
  museovirasto: {
    dataSource: MuseovirastoDataSource.PMTiles,
    selectedLayers: [
      MuseovirastoLayer.Muinaisjaannokset_piste,
      MuseovirastoLayer.Muinaisjaannokset_alue,
      MuseovirastoLayer.Suojellut_rakennukset_piste,
      MuseovirastoLayer.Suojellut_rakennukset_alue,
      MuseovirastoLayer.RKY_alue,
      MuseovirastoLayer.RKY_piste,
      MuseovirastoLayer.RKY_viiva,
      MuseovirastoLayer.Maailmanperinto_piste,
      MuseovirastoLayer.Maailmanperinto_alue,
      MuseovirastoLayer.Muu_kulttuuriperintokohde_alue,
      MuseovirastoLayer.Muu_kulttuuriperintokohde_piste,
      MuseovirastoLayer.VARK_alueet,
      MuseovirastoLayer.VARK_pisteet,
      MuseovirastoLayer.Löytöpaikka_piste,
      MuseovirastoLayer.Löytöpaikka_alue
    ],
    selectedMuinaisjaannosTypes: Object.values(MuinaisjaannosTyyppi),
    selectedMuinaisjaannosDatings: Object.values(MuinaisjaannosAjoitus),
    url: {
      wms: "https://geoserver.museovirasto.fi/geoserver/ows",
      wfs: "https://geoserver.museovirasto.fi/geoserver/ows",
      worker: window.location.origin
    },
    opacity: 1.0,
    enabled: true
  },
  ahvenanmaa: {
    selectedLayers: Object.values(AhvenanmaaLayer),
    url: {
      export:
        "https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/Fornminnen/MapServer",
      identify:
        "https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/Fornminnen/MapServer/identify",
      find: "https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/Fornminnen/MapServer/find",
      typeAndDating:
        "https://opendata.arcgis.com/datasets/4fa828b46a0740b18960cf3e91d35431_2.geojson"
    },
    opacity: 0.7,
    enabled: true
  },
  models: {
    url: {
      geojson: "./3d/3d.json"
    },
    enabled: true
  },
  maisemanMuisti: {
    url: {
      geojson: "./maisemanmuisti/maisemanmuisti.json"
    },
    enabled: true
  },
  parishes1938: { enabled: false, opacity: 0.9, showNames: true },
  viabundus: {
    selectedYear: 1650,
    url: {
      geojson: "./viabundus/Viabundus-finland.geojson"
    },
    opacity: 1,
    enabled: false
  },
  gtk: {
    selectedLayers: [GtkLayer.muinaisrannat],
    url: {
      export:
        "https://gtkdata.gtk.fi/arcgis/rest/services/Rajapinnat/GTK_Maapera_WMS/MapServer"
    },
    opacity: 0.7,
    enabled: false
  },
  turku: {
    selectedLayer: TurkuHistoricalMap.aerial_1939,
    url: { wms: "https://turku.asiointi.fi/TeklaOGCWeb/WMS.ashx" },
    opacity: 1,
    enabled: false
  },
  historicalAtlases: {
    url: {
      kalmberg: "https://geoserver.lounaistieto.fi/geoserver/vsl_rasterit/ows",
      senate: "https://geoserver.lounaistieto.fi/geoserver/senaatinkartat/wms"
    },
    selectedLayer: historicalAtlasMaps.Kalmberg,
    opacity: 1,
    enabled: false
  },
  landscapeHistory: {
    url: {
      map: "https://geoserver.lounaistieto.fi/geoserver/maisemahistoria/ows",
      coverage: "https://geoserver.lounaistieto.fi/geoserver/maisema/ows"
    },
    selectedLayers: [landscapeHistoryLayers.Map],
    opacity: 1,
    enabled: false
  },
  mip: {
    selectedLayers: Object.values(inventoryLayers.mip),
    opacity: 1,
    enabled: false
  },
  kioski: {
    selectedLayers: Object.values(inventoryLayers.kioski),
    opacity: 1,
    enabled: false
  },
  esku: {
    selectedLayers: Object.values(inventoryLayers.esku),
    opacity: 1,
    enabled: false
  },
  etelaPohjanmaa: {
    selectedLayers: Object.values(inventoryLayers.etelaPohjanmaa),
    opacity: 1,
    enabled: false
  },
  pohjoisSavo: {
    selectedLayers: Object.values(inventoryLayers.pohjoisSavo),
    opacity: 1,
    enabled: false
  },
  pirkanmaa: {
    selectedLayers: Object.values(inventoryLayers.pirkanmaa),
    opacity: 1,
    enabled: false
  },
  pohjanmaa: {
    selectedLayers: Object.values(inventoryLayers.pohjanmaa),
    opacity: 1,
    enabled: false
  },
  lappi: {
    selectedLayers: Object.values(inventoryLayers.lappi),
    opacity: 1,
    enabled: false
  },
  keskiPohjanmaa: {
    selectedLayers: Object.values(inventoryLayers.keskiPohjanmaa),
    opacity: 1,
    enabled: false
  },
  kainuu: {
    selectedLayers: Object.values(inventoryLayers.kainuu),
    opacity: 1,
    enabled: false
  },
  pohjoisKarjala: {
    selectedLayers: Object.values(inventoryLayers.pohjoisKarjala),
    opacity: 1,
    enabled: false
  },
  etelaKarjala: {
    selectedLayers: Object.values(inventoryLayers.etelaKarjala),
    opacity: 1,
    enabled: false
  },
  kymenlaakso: {
    selectedLayers: Object.values(inventoryLayers.kymenlaakso),
    opacity: 1,
    enabled: false
  },
  pohjoisPohjanmaa: {
    selectedLayers: Object.values(inventoryLayers.pohjoisPohjanmaa),
    opacity: 1,
    enabled: false
  },
  paijatHame: {
    selectedLayers: Object.values(inventoryLayers.paijatHame),
    opacity: 1,
    enabled: false
  },
  uusimaaHeritage: {
    selectedLayers: Object.values(inventoryLayers.uusimaaHeritage),
    opacity: 1,
    enabled: false
  },
  alandHeritage: {
    selectedLayers: Object.values(inventoryLayers.alandHeritage),
    opacity: 1,
    enabled: false
  },
  kantaHame: {
    selectedLayers: Object.values(inventoryLayers.kantaHame),
    opacity: 1,
    enabled: false
  },
  uusimaa: {
    selectedLayers: Object.values(UusimaaLayer),
    opacity: 1,
    enabled: false
  },
  satakuntaHeritage: {
    url: "https://geoserver.lounaistieto.fi/geoserver/satakunta/ows",
    selectedLayers: [satakuntaLayers.Areas, satakuntaLayers.Settlements, satakuntaLayers.Sites],
    opacity: 1,
    enabled: false
  },
  espoo: {
    selectedLayer: EspooHistoricalMap.Kartta_1958,
    url: { wms: "https://kartat.espoo.fi/teklaogcweb/WMS.ashx" },
    opacity: 1,
    enabled: false
  },
  vantaa: {
    selectedLayer: VantaaHistoricalMap.kuninkaankartta,
    url: { wms: "https://gis.vantaa.fi/geoserver/wms" },
    opacity: 1,
    enabled: false
  },
  helsinki: {
    historicalMap: HelsinkiHistoricalMap.Pitajakuvauskartta_1749,
    historicalMapEnabled: false,
    selectedLayers: Object.values([
      HelsinkiFortificationLayer.Maalinnoitus_karttatekstit,
      HelsinkiFortificationLayer.Maalinnoitus_kohteet,
      HelsinkiFortificationLayer.Maalinnoitus_yksikot
    ]),
    url: {
      wms: "https://kartta.hel.fi/ws/geoserver/avoindata/wms"
    },
    opacity: 1,
    enabled: true
  }
}
