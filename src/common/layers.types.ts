export enum Language {
  FI = "fi",
  SV = "sv",
  EN = "en"
}

export enum LayerGroup {
  MMLPohjakartta = "MMLPohjakartta",
  MMLVanhatKartat = "MMLVanhatKartat",
  GTK = "GTK",
  MaannousuInfo = "MaannousuInfo",
  Museovirasto = "Museovirasto",
  Ahvenanmaa = "Ahvenanmaa",
  HistoricalAtlases = "HistoricalAtlases",
  LandscapeHistory = "LandscapeHistory",
  Mip = "mip",
  Kioski = "kioski",
  Esku = "esku",
  EtelaPohjanmaa = "etelaPohjanmaa",
  PohjoisSavo = "pohjoisSavo",
  Pirkanmaa = "pirkanmaa",
  Pohjanmaa = "pohjanmaa",
  Lappi = "lappi",
  KeskiPohjanmaa = "keskiPohjanmaa",
  Kainuu = "kainuu",
  PohjoisKarjala = "pohjoisKarjala",
  EtelaKarjala = "etelaKarjala",
  Kymenlaakso = "kymenlaakso",
  PohjoisPohjanmaa = "pohjoisPohjanmaa",
  PaijatHame = "paijatHame",
  UusimaaHeritage = "uusimaaHeritage",
  AlandHeritage = "alandHeritage",
  KantaHame = "kantaHame",
  Uusimaa = "Uusimaa",
  SatakuntaHeritage = "SatakuntaHeritage",
  Helsinki = "Helsinki",
  Espoo = "Espoo",
  Vantaa = "Vantaa",
  Turku = "Turku",
  Models = "Models",
  MaisemanMuisti = "MaisemanMuisti",
  Parishes1938 = "Parishes1938",
  Viabundus = "Viabundus"
}

export enum MMLPohjakarttaLayer {
  Maastokartta = "maastokartta",
  Taustakartta = "taustakartta",
  Ortokuva = "ortokuva",
  Korkeusmalli25m = "mml_korkeusmalli_25m_2000"
}

export enum MMLVanhatKartatLayer {
  Venäläinen_topografinen_kartta_1871_1919 = "mml_ven_topo_21k_1871_1919",
  Venäläinen_topografinen_kartta_1870_1944 = "mml_ven_topo_42k_1870_1944",
  Venäläinen_topografinen_kartta_192x = "mml_ven_topo_42k_192x",
  Venäläinen_topografinen_kartta_1916_1917 = "mml_ven_topo_84k_1916-1917",
  Yleiskartta_1863_1879 = "mml_yleiskartta_400k_1863-1879",
  Yleiskartta_1880_1899 = "mml_yleiskartta_400k_1880-1899",
  Yleiskartta_1900_1919 = "mml_yleiskartta_400k_1900-1919",
  Yleiskartta_1920_1939 = "mml_yleiskartta_400k_1920-1939",
  Yleiskartta_1940_1972 = "mml_yleiskartta_400k_1940-1972",
  Yleiskartta_1954_1975 = "mml_yleiskartta_400k_1954-1975",
  Yleiskartta_1983_1992 = "mml_yleiskartta_400k_1983-1992",
  Yleiskartta_1996 = "mml_yleiskartta_500k_1996",
  Yleiskartta_2000 = "mml_yleiskartta_500k_2000",
  Pitäjäkartta_1912_1968 = "mml_pitajakartta_20k_1912-1968",
  Taloudellinen_kartta_1911_1970 = "mml_taloudellinen_100k_1911-1970",
  Maasto_perus_topografinen_kartta_100k_1928_1947 = "mml_topo_100k_1928_1947",
  Maasto_perus_topografinen_kartta_100k_1948_1989 = "mml_topo_100k_1948_1989",
  Maasto_perus_topografinen_kartta_20k_1924_1948 = "mml_topo_20k_1924-1948",
  Maasto_perus_topografinen_kartta_20k_1947_1959 = "mml_topo_20k_1947-1959",
  Maasto_perus_topografinen_kartta_20k_1960_1969 = "mml_topo_20k_1960-1969",
  Maasto_perus_topografinen_kartta_20k_1970_1979 = "mml_topo_20k_1970-1979",
  Maasto_perus_topografinen_kartta_20k_1980_1997 = "mml_topo_20k_1980-1997",
  Maasto_perus_topografinen_kartta_50k_1922_1946 = "mml_topo_50k_1922-1946",
  Maasto_perus_topografinen_kartta_50k_1964_2006 = "mml_topo_50k_1964-2006",
  Maasto_perus_topografinen_kartta_50k_2005_2020 = "mml_topo_50k_2005-2020"
}

export enum MaannousuInfoLayer {
  Vuosi10000eaa = "-10000",
  Vuosi9750eaa = "-9750",
  Vuosi9500eaa = "-9500",
  Vuosi9250eaa = "-9250",
  Vuosi9000eaa = "-9000",
  Vuosi8750eaa = "-8750",
  Vuosi8500eaa = "-8500",
  Vuosi8250eaa = "-8250",
  Vuosi8000eaa = "-8000",
  Vuosi7750eaa = "-7750",
  Vuosi7500eaa = "-7500",
  Vuosi7250eaa = "-7250",
  Vuosi7000eaa = "-7000",
  Vuosi6750eaa = "-6750",
  Vuosi6500eaa = "-6500",
  Vuosi6250eaa = "-6250",
  Vuosi6000eaa = "-6000",
  Vuosi5750eaa = "-5750",
  Vuosi5500eaa = "-5500",
  Vuosi5250eaa = "-5250",
  Vuosi5000eaa = "-5000",
  Vuosi4750eaa = "-4750",
  Vuosi4500eaa = "-4500",
  Vuosi4250eaa = "-4250",
  Vuosi4000eaa = "-4000",
  Vuosi3750eaa = "-3750",
  Vuosi3500eaa = "-3500",
  Vuosi3250eaa = "-3250",
  Vuosi3000eaa = "-3000",
  Vuosi2750eaa = "-2750",
  Vuosi2500eaa = "-2500",
  Vuosi2250eaa = "-2250",
  Vuosi2000eaa = "-2000",
  Vuosi1750eaa = "-1750",
  Vuosi1500eaa = "-1500",
  Vuosi1400eaa = "-1400",
  Vuosi1300eaa = "-1300",
  Vuosi1200eaa = "-1200",
  Vuosi1100eaa = "-1100",
  Vuosi1000eaa = "-1000",
  Vuosi900eaa = "-900",
  Vuosi800eaa = "-800",
  Vuosi700eaa = "-700",
  Vuosi600eaa = "-600",
  Vuosi500eaa = "-500",
  Vuosi400eaa = "-400",
  Vuosi300eaa = "-300",
  Vuosi200eaa = "-200",
  Vuosi100eaa = "-100",
  Vuosi0eaa = "0",
  Vuosi100aa = "100",
  Vuosi200aa = "200",
  Vuosi300aa = "300",
  Vuosi400aa = "400",
  Vuosi500aa = "500",
  Vuosi600aa = "600",
  Vuosi700aa = "700",
  Vuosi800aa = "800",
  Vuosi900aa = "900",
  Vuosi1000aa = "1000",
  Vuosi1100aa = "1100",
  Vuosi1200aa = "1200",
  Vuosi1300aa = "1300",
  Vuosi1400aa = "1400",
  Vuosi1500aa = "1500",
  Vuosi1600aa = "1600",
  Vuosi1700aa = "1700",
  Vuosi1800aa = "1800",
  Vuosi1900aa = "1900"
}

export enum MaannousuInfoGlacialLayer {
  Vuosi10000eaa = "-10000",
  Vuosi9750eaa = "-9750",
  Vuosi9500eaa = "-9500",
  Vuosi9250eaa = "-9250",
  Vuosi9000eaa = "-9000",
  Vuosi8750eaa = "-8750",
  Vuosi8500eaa = "-8500",
  Vuosi8250eaa = "-8250"
}

export enum MaannousuInfoLayerIndex {
  Top = "top",
  Bottom = "bottom"
}

export enum MuseovirastoLayer {
  Muinaisjaannokset_piste = "rajapinta_suojellut:muinaisjaannos_piste",
  Muinaisjaannokset_alue = "rajapinta_suojellut:muinaisjaannos_alue",
  Suojellut_rakennukset_piste = "rajapinta_suojellut:suojellut_rakennukset_piste",
  Suojellut_rakennukset_alue = "rajapinta_suojellut:suojellut_rakennukset_alue",
  RKY_alue = "rajapinta_suojellut:rky_alue",
  RKY_piste = "rajapinta_suojellut:rky_piste",
  RKY_viiva = "rajapinta_suojellut:rky_viiva",
  Maailmanperinto_piste = "rajapinta_suojellut:maailmanperinto_piste",
  Maailmanperinto_alue = "rajapinta_suojellut:maailmanperinto_alue",
  Muu_kulttuuriperintokohde_alue = "rajapinta_suojellut:muu_kulttuuriperintokohde_alue",
  Muu_kulttuuriperintokohde_piste = "rajapinta_suojellut:muu_kulttuuriperintokohde_piste",
  VARK_alueet = "rajapinta_suojellut:vark_alueet",
  VARK_pisteet = "rajapinta_suojellut:vark_pisteet",
  Löytöpaikka_piste = "rajapinta:rajapinta_loytopaikka_piste",
  Löytöpaikka_alue = "rajapinta:rajapinta_loytopaikka_alue",
  Alakohde_piste = "rajapinta:alakohde_piste",
  Havaintokohde_piste = "rajapinta:rajapinta_havaintokohde_piste",
  Havaintokohde_alue = "rajapinta:rajapinta_havaintokohde_alue",
  Luonnonmuodostuma_piste = "rajapinta:rajapinta_luonnonmuodostuma_piste",
  Luonnonmuodostuma_alue = "rajapinta:rajapinta_luonnonmuodostuma_alue",
  Mahdollinen_muinaisjäännös_piste = "rajapinta:rajapinta_mahdollinen_muinaisjaannos_piste",
  Mahdollinen_muinaisjäännös_alue = "rajapinta:rajapinta_mahdollinen_muinaisjaannos_alue",
  Muu_kohde_piste = "rajapinta:rajapinta_muu_kohde_piste",
  Muu_kohde_alue = "rajapinta:rajapinta_muu_kohde_alue",
  PoistettuKiinteäMuijaisjäännösPiste = "rajapinta:rajapinta_poistettu_kiintea_muinaisjaannos_piste",
  PoistettuKiinteäMuijaisjäännösAlue = "rajapinta:rajapinta_poistettu_kiintea_muinaisjaannos_alue"
}

export enum AhvenanmaaLayer {
  Fornminnen = "Fornminnen",
  MaritimaFornminnen = "Maritima fornminnen"
}

export enum ModelLayer {
  ModelLayer = "ModelLayer"
}

export enum MaisemanMuistiLayer {
  MaisemanMuisti = "MaisemanMuisti"
}

/**
 * https://gtkdata.gtk.fi/arcgis/rest/services/Rajapinnat/GTK_Maapera_WMS/MapServer/WMSServer?
 */
export enum GtkLayer {
  muinaisrannat = "muinaisrannat",
  maapera_200k_maalaji = "maapera_200k_maalaji"
}

export enum TurkuHistoricalMap {
  address_1945 = "Turun Osoitekartta 1945",
  address_1950 = "Turun Osoitekartta 1950",
  address_1954 = "Turun Osoitekartta 1954",
  address_1958 = "Turun Osoitekartta 1958",
  address_1962 = "Turun Osoitekartta 1962",
  address_1968 = "Turun Osoitekartta 1968",
  address_1972 = "Turun Osoitekartta 1972",
  address_1974 = "Turun Osoitekartta 1974",
  address_1977 = "Turun Osoitekartta 1977",
  address_1979 = "Turun Osoitekartta 1979",
  address_1984 = "Turun Osoitekartta 1984",
  office_1950_54 = "Virastokartta 1950-54",
  office_1958_61 = "Virastokartta 1958-61",
  office_1980_89 = "Virastokartta 1980-89",
  master_1951 = "Vanha yleiskaava Turku 1951",
  master_1976 = "Vanha yleiskaava Turku 1976",
  aerial_1939 = "Turku ilmakuva 1939",
  aerial_1948 = "Turku ilmakuva 1948",
  aerial_1956 = "Turku ilmakuva 1956",
  aerial_1958 = "Turku ilmakuva 1958",
  aerial_1967 = "Turku ilmakuva 1967",
  aerial_1973 = "Turku ilmakuva 1973",
  aerial_1976 = "Turku ilmakuva 1976",
  aerial_1986 = "Turku ilmakuva 1986",
  aerial_1998 = "Turku ilmakuva 1998"
}

export enum LounaistietoHistoricalMap {
  LandscapeHistory = "maisemahistoria",
  Kalmberg = "kalmberg",
  Satakunta = "satakunta_senaatinkartat",
  VarsinaisSuomi = "varsinais-suomi_senaatinkartat"
}

export enum InventoryLayer {
  MipSites = "mipSites",
  MipAreas = "mipAreas",
  MipValueAreas = "mipValueAreas",
  KioskiSites = "kioskiSites",
  KioskiAreas = "kioskiAreas",
  EskuSites = "eskuSites",
  EskuAreas = "eskuAreas",
  EtelaPohjanmaaSites = "etelaPohjanmaaSites",
  EtelaPohjanmaaAreas = "etelaPohjanmaaAreas",
  EtelaPohjanmaaRoads = "etelaPohjanmaaRoads",
  PohjoisSavoModern = "pohjoisSavoModern",
  PohjoisSavoOrthodox = "pohjoisSavoOrthodox",
  PirkanmaaCoreAreas = "pirkanmaaCoreAreas",
  PirkanmaaAreas = "pirkanmaaAreas",
  AlandMonuments = "alandMonuments",
  AlandChurches = "alandChurches",
  AlandEnvironments = "alandEnvironments",
  AlandLandscapes = "alandLandscapes",
  PohjanmaaAreas = "pohjanmaaAreas",
  LappiSites = "lappiSites",
  LappiRoutes = "lappiRoutes",
  LappiAreas = "lappiAreas",
  KeskiPohjanmaaSites = "keskiPohjanmaaSites",
  KeskiPohjanmaaRoutes = "keskiPohjanmaaRoutes",
  KeskiPohjanmaaAreas = "keskiPohjanmaaAreas",
  KainuuSites = "kainuuSites",
  PohjoisKarjalaSites = "pohjoisKarjalaSites",
  PohjoisKarjalaAreas = "pohjoisKarjalaAreas",
  EtelaKarjalaSites = "etelaKarjalaSites",
  EtelaKarjalaRoutes = "etelaKarjalaRoutes",
  EtelaKarjalaAreas = "etelaKarjalaAreas",
  KymenlaaksoSites = "kymenlaaksoSites",
  KymenlaaksoAreas = "kymenlaaksoAreas",
  PohjoisPohjanmaaRoutes = "pohjoisPohjanmaaRoutes",
  PohjoisPohjanmaaAreas = "pohjoisPohjanmaaAreas",
  PaijatHameAreas = "paijatHameAreas",
  HelsinkiLaajasalo = "helsinkiLaajasalo",
  HelsinkiLauttasaari = "helsinkiLauttasaari",
  HelsinkiMunkkiniemi = "helsinkiMunkkiniemi",
  HelsinkiPohjoisHaaga = "helsinkiPohjoisHaaga",
  UusimaaHeritageAreas = "uusimaaHeritageAreas",
  KantaHameSites = "kantaHameSites",
  KantaHameRoutes = "kantaHameRoutes",
  KantaHameAreas = "kantaHameAreas"
}

export const helsinkiBuildingLayers = {
  laajasalo: InventoryLayer.HelsinkiLaajasalo,
  lauttasaari: InventoryLayer.HelsinkiLauttasaari,
  munkkiniemi: InventoryLayer.HelsinkiMunkkiniemi,
  pohjoisHaaga: InventoryLayer.HelsinkiPohjoisHaaga,
} as const

type HelsinkiBuildingLayer = (typeof helsinkiBuildingLayers)[keyof typeof helsinkiBuildingLayers]

export function isHelsinkiBuildingLayer(layer: InventoryLayer): layer is HelsinkiBuildingLayer {
  return Object.values(helsinkiBuildingLayers).some(value => value === layer)
}

export const inventoryLayers = {
  mip: {
    sites: InventoryLayer.MipSites,
    areas: InventoryLayer.MipAreas,
    valueAreas: InventoryLayer.MipValueAreas
  },
  kioski: { sites: InventoryLayer.KioskiSites, areas: InventoryLayer.KioskiAreas },
  esku: { sites: InventoryLayer.EskuSites, areas: InventoryLayer.EskuAreas },
  etelaPohjanmaa: {
    sites: InventoryLayer.EtelaPohjanmaaSites,
    roads: InventoryLayer.EtelaPohjanmaaRoads,
    areas: InventoryLayer.EtelaPohjanmaaAreas
  },
  pohjoisSavo: {
    modern: InventoryLayer.PohjoisSavoModern,
    orthodox: InventoryLayer.PohjoisSavoOrthodox
  },
  pirkanmaa: {
    coreAreas: InventoryLayer.PirkanmaaCoreAreas,
    areas: InventoryLayer.PirkanmaaAreas
  },
  alandHeritage: {
    monuments: InventoryLayer.AlandMonuments,
    churches: InventoryLayer.AlandChurches,
    environments: InventoryLayer.AlandEnvironments,
    landscapes: InventoryLayer.AlandLandscapes
  },
  pohjanmaa: { areas: InventoryLayer.PohjanmaaAreas },
  lappi: {
    sites: InventoryLayer.LappiSites,
    routes: InventoryLayer.LappiRoutes,
    areas: InventoryLayer.LappiAreas
  },
  keskiPohjanmaa: {
    sites: InventoryLayer.KeskiPohjanmaaSites,
    routes: InventoryLayer.KeskiPohjanmaaRoutes,
    areas: InventoryLayer.KeskiPohjanmaaAreas
  },
  kainuu: { sites: InventoryLayer.KainuuSites },
  pohjoisKarjala: {
    sites: InventoryLayer.PohjoisKarjalaSites,
    areas: InventoryLayer.PohjoisKarjalaAreas
  },
  etelaKarjala: {
    sites: InventoryLayer.EtelaKarjalaSites,
    routes: InventoryLayer.EtelaKarjalaRoutes,
    areas: InventoryLayer.EtelaKarjalaAreas
  },
  kymenlaakso: {
    sites: InventoryLayer.KymenlaaksoSites,
    areas: InventoryLayer.KymenlaaksoAreas
  },
  pohjoisPohjanmaa: {
    routes: InventoryLayer.PohjoisPohjanmaaRoutes,
    areas: InventoryLayer.PohjoisPohjanmaaAreas
  },
  paijatHame: { areas: InventoryLayer.PaijatHameAreas },
  uusimaaHeritage: {
    ...helsinkiBuildingLayers,
    areas: InventoryLayer.UusimaaHeritageAreas
  },
  kantaHame: {
    sites: InventoryLayer.KantaHameSites,
    routes: InventoryLayer.KantaHameRoutes,
    areas: InventoryLayer.KantaHameAreas
  }
} as const

export const inventoryGroups = [
  LayerGroup.Mip,
  LayerGroup.Kioski,
  LayerGroup.Esku,
  LayerGroup.EtelaPohjanmaa,
  LayerGroup.PohjoisSavo,
  LayerGroup.Pirkanmaa,
  LayerGroup.Pohjanmaa,
  LayerGroup.Lappi,
  LayerGroup.KeskiPohjanmaa,
  LayerGroup.Kainuu,
  LayerGroup.PohjoisKarjala,
  LayerGroup.EtelaKarjala,
  LayerGroup.Kymenlaakso,
  LayerGroup.PohjoisPohjanmaa,
  LayerGroup.PaijatHame,
  LayerGroup.UusimaaHeritage,
  LayerGroup.AlandHeritage,
  LayerGroup.KantaHame
] as const
export type InventoryGroup = (typeof inventoryGroups)[number]

export enum UusimaaLayer {
  Places = "places",
  Roads = "roads",
  Areas = "areas"
}

export enum LounaistietoLayer {
  LandscapeCoverage = "maisemahistoria_kattavuus",
  HeritageAreas = "satakunta_kulttuuri_alueet",
  HeritageSettlements = "satakunta_kulttuuri_taajamat",
  HeritageSites = "satakunta_kulttuuri_kohteet",
  Roads = "satakunta_maantiet",
  Shoreline = "satakunta_rantaviiva_1900"
}

export const historicalAtlasMaps = {
  Kalmberg: LounaistietoHistoricalMap.Kalmberg,
  Satakunta: LounaistietoHistoricalMap.Satakunta,
  VarsinaisSuomi: LounaistietoHistoricalMap.VarsinaisSuomi
} as const

export const landscapeHistoryLayers = {
  Map: LounaistietoHistoricalMap.LandscapeHistory,
  Coverage: LounaistietoLayer.LandscapeCoverage
} as const

export const satakuntaLayers = {
  Areas: LounaistietoLayer.HeritageAreas,
  Settlements: LounaistietoLayer.HeritageSettlements,
  Sites: LounaistietoLayer.HeritageSites,
  Roads: LounaistietoLayer.Roads,
  Shoreline: LounaistietoLayer.Shoreline
} as const

export type HistoricalAtlasMap = (typeof historicalAtlasMaps)[keyof typeof historicalAtlasMaps]
export type LandscapeHistoryLayer = (typeof landscapeHistoryLayers)[keyof typeof landscapeHistoryLayers]
export type SatakuntaLayer = (typeof satakuntaLayers)[keyof typeof satakuntaLayers]

export enum EspooHistoricalMap {
  Kartta_1958 = "Kartta_1958",
  Opaskartta_1973 = "Opaskartta_1973",
  Opaskartta_1976 = "Opaskartta_1976",
  Ortokartta_1950 = "Ortokartta_1950",
  Ortokartta_1969 = "Ortokartta_1969",
  Ortokartta_1976 = "Ortokartta_1976",
  Ortokartta_1996 = "Ortokartta_1996"
}

export enum VantaaHistoricalMap {
  pitajankartta_1749 = "pitajankartta_1749",
  kuninkaankartta = "kuninkaankartta",
  senaattikartta_1872 = "senaattikartta_1872",
  pitajankartta_1933 = "pitajankartta_1933",
  Tikkurila_1950_rakennussuunnitelma = "Tikkurila_1950_rakennussuunnitelma",
  orto_1954 = "orto_1954",
  osoitekartta1958 = "osoitekartta1958",
  peruskartta_1958 = "peruskartta_1958",
  peruskartta_1967 = "peruskartta_1967",
  maalajikartta_mv = "maalajikartta_mv",
  vantaantilat_1983 = "vantaantilat_1983"
}

export enum HelsinkiHistoricalMap {
  Pitajakuvauskartta_1749 = "Pitajakuvauskartta_1749",
  Rekognosointikartta_1780_1782 = "Rekognosointikartta_1780_1782",
  Plan_ofver_Helsingfors_stad_i_borjan_af_1800_talet = "Plan_ofver_Helsingfors_stad_i_borjan_af_1800_talet",
  Asemakaavakartta_1820 = "Asemakaavakartta_1820",
  Asemakaavakartta_1838 = "Asemakaavakartta_1838",
  Senaatinkartta_1870 = "Senaatinkartta_1870",
  Asemakaavakartta_1878 = "Asemakaavakartta_1878",
  Plan_af_Helsingfors_1900 = "Plan_af_Helsingfors_1900",
  Kartta_Helsingin_kaupungista_ja_sen_alueista_1909 = "Kartta_Helsingin_kaupungista_ja_sen_alueista_1909",
  Helsingin_kaupunki_1917_1918 = "Helsingin_kaupunki_1917_1918",
  Helsingin_kaupungin_kartta_1925 = "Helsingin_kaupungin_kartta_1925",
  Helsinki_1940 = "Helsinki_1940",
  Helsingin_matkailijakartta_1952 = "Helsingin_matkailijakartta_1952",
  Helsingin_keskustan_kartta_1962 = "Helsingin_keskustan_kartta_1962",
  Helsingfors_generalplan_for_stor_helsingfors_1923 = "Helsingfors_generalplan_for_stor_helsingfors_1923",
  Helsingin_kaupungin_keskiosien_yleiskaavaehdotus_1932 = "Helsingin_kaupungin_keskiosien_yleiskaavaehdotus_1932",
  Helsingin_yleiskaavaehdotus_1960 = "Helsingin_yleiskaavaehdotus_1960",
  Tarkistettu_maankaytto_v_1980_1972 = "Tarkistettu_maankaytto_v_1980_1972",
  Helsingin_yleiskaava_1992 = "Helsingin_yleiskaava_1992",
  Opaskartta_1965 = "Opaskartta_1965",
  Opaskartta_1966 = "Opaskartta_1966",
  Opaskartta_1971 = "Opaskartta_1971",
  Opaskartta_1975 = "Opaskartta_1975",
  Opaskartta_1977 = "Opaskartta_1977",
  Opaskartta_1979 = "Opaskartta_1979",
  Opaskartta_1983 = "Opaskartta_1983",
  Opaskartta_1985 = "Opaskartta_1985",
  Opaskartta_1987 = "Opaskartta_1987",
  Opaskartta_1989 = "Opaskartta_1989",
  Opaskartta_1991 = "Opaskartta_1991",
  Opaskartta_1999 = "Opaskartta_1999",
  Ortoilmakuva_1932 = "Ortoilmakuva_1932",
  Ortoilmakuva_1943 = "Ortoilmakuva_1943",
  Ortoilmakuva_1950 = "Ortoilmakuva_1950",
  Ortoilmakuva_1954 = "Ortoilmakuva_1954",
  Ortoilmakuva_1956 = "Ortoilmakuva_1956",
  Ortoilmakuva_1961 = "Ortoilmakuva_1961",
  Ortoilmakuva_1964 = "Ortoilmakuva_1964",
  Ortoilmakuva_1969 = "Ortoilmakuva_1969",
  Ortoilmakuva_1972 = "Ortoilmakuva_1972",
  Ortoilmakuva_1976 = "Ortoilmakuva_1976",
  Ortoilmakuva_1987 = "Ortoilmakuva_1987",
  Ortoilmakuva_1988 = "Ortoilmakuva_1988",
  Ortoilmakuva_1991 = "Ortoilmakuva_1991",
  Ortoilmakuva_1993 = "Ortoilmakuva_1993",
  Ortoilmakuva_1995 = "Ortoilmakuva_1995",
  Ortoilmakuva_1996 = "Ortoilmakuva_1996",
  Ortoilmakuva_1997 = "Ortoilmakuva_1997",
  Ortoilmakuva_1998 = "Ortoilmakuva_1998"
}

export enum HelsinkiFortificationLayer {
  Maalinnoitus_yksikot = "Maalinnoitus_yksikot",
  Maalinnoitus_kohteet = "Maalinnoitus_kohteet",
  Maalinnoitus_rajaukset = "Maalinnoitus_rajaukset",
  Maalinnoitus_karttatekstit = "Maalinnoitus_karttatekstit"
}

export enum ViabundusLayer {
  Viabundus = "Viabundus"
}

export const queryableLounaistietoLayers = [
  LounaistietoLayer.HeritageSites,
  LounaistietoLayer.HeritageSettlements,
  LounaistietoLayer.HeritageAreas,
  LounaistietoHistoricalMap.LandscapeHistory
] as const

export type LounaistietoQueryLayer = (typeof queryableLounaistietoLayers)[number]

export type FeatureLayer =
  | MuseovirastoLayer
  | AhvenanmaaLayer
  | ModelLayer
  | MaisemanMuistiLayer
  | HelsinkiFortificationLayer
  | ViabundusLayer
  | InventoryLayer
  | UusimaaLayer
  | LounaistietoQueryLayer

const allFeatureLayers = [
  Object.values(MuseovirastoLayer),
  Object.values(AhvenanmaaLayer),
  Object.values(ModelLayer),
  Object.values(MaisemanMuistiLayer),
  Object.values(HelsinkiFortificationLayer),
  Object.values(InventoryLayer),
  Object.values(UusimaaLayer),
  ...queryableLounaistietoLayers,
  Object.values(ViabundusLayer)
].flat()

export const isFeatureLayer = (layer: string): layer is FeatureLayer =>
  allFeatureLayers.includes(layer as FeatureLayer)
