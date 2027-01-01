import { inventoryColors } from "../../../../common/inventory"
import {
  AhvenanmaaLayer,
  FeatureLayer,
  HelsinkiFortificationLayer,
  LounaistietoLayer,
  LounaistietoHistoricalMap,
  MaisemanMuistiLayer,
  ModelLayer,
  MuseovirastoLayer,
  InventoryLayer,
  UusimaaLayer,
  ViabundusLayer
} from "../../../../common/layers.types"

export interface IconStyle {
  type:
    | "square"
    | "circle"
    | "star"
    | "line"
    | "pentagon"
    | "cross"
    | "circledCross"
    | "anchor"
    | "fishing"
  fillColor?: string
  fillPattern?: "crosshatch" | "slash" | "rings"
  patternColor?: string
  fillOpacity?: number
  strokeColor: string
  dashed?: boolean
}

function circle(fillColor: string): IconStyle {
  return { type: "circle", fillColor, strokeColor: "#000000" }
}

function square(fillColor: string, strokeColor = "#000000"): IconStyle {
  return { type: "square", fillColor, strokeColor }
}

function area(fillColor: string, strokeColor = fillColor): IconStyle {
  return { ...square(fillColor, strokeColor), fillPattern: "crosshatch" }
}

// Uudenmaan liitto, Kuninkaan_kartasto/MapServer layers 1–3.
// Each renderer uses TYYPPI. For example, rakennuskeskittymä is asutus.
const atlasStyles: Record<UusimaaLayer, Record<string, IconStyle>> = {
  [UusimaaLayer.Places]: {
    kaupunki: circle("#000000"),
    autio: circle("#5ef25e"),
    kirkko: circle("#a900e6"),
    puolustus: circle("#0070ff"),
    teollisuus: circle("#9c9c9c"),
    infrastruktuuri: circle("#c96747"),
    asutus: circle("#38a800")
  },
  [UusimaaLayer.Roads]: {
    päätie: { type: "line", strokeColor: "#000000" },
    sivutie: { type: "line", strokeColor: "#4e4e4e" }
  },
  [UusimaaLayer.Areas]: {
    kaupunki: square("#730000", "none"),
    niitty: square("#e6e600", "none"),
    pelto: square("#e69800", "none")
  }
}

export function getAtlasIconStyle(layer: UusimaaLayer, type: string) {
  return atlasStyles[layer][type.trim()] ?? layerIconStyles[layer]
}

// Mallit koostuvat useasta kuvakkeesta ja Viabundus käyttää kuvaa.
type SvgLayer = Exclude<FeatureLayer, ModelLayer | ViabundusLayer>

export const layerIconStyles: Record<SvgLayer, IconStyle | null> = {
  [InventoryLayer.MipSites]: square(inventoryColors[InventoryLayer.MipSites], "#fff"),
  [InventoryLayer.MipAreas]: square(inventoryColors[InventoryLayer.MipAreas], "#fff"),
  [InventoryLayer.MipValueAreas]: square(inventoryColors[InventoryLayer.MipValueAreas], "#fff"),
  [InventoryLayer.KioskiSites]: square(inventoryColors[InventoryLayer.KioskiSites], "#fff"),
  [InventoryLayer.KioskiAreas]: square(inventoryColors[InventoryLayer.KioskiAreas], "#fff"),
  [InventoryLayer.EskuSites]: square(inventoryColors[InventoryLayer.EskuSites], "#fff"),
  [InventoryLayer.EskuAreas]: square(inventoryColors[InventoryLayer.EskuAreas], "#fff"),
  [InventoryLayer.EtelaPohjanmaaSites]: square(inventoryColors[InventoryLayer.EtelaPohjanmaaSites], "#fff"),
  [InventoryLayer.KantaHameSites]: square(inventoryColors[InventoryLayer.KantaHameSites], "#fff"),
  [InventoryLayer.PohjoisSavoOrthodox]: square(inventoryColors[InventoryLayer.PohjoisSavoOrthodox], "#fff"),
  [InventoryLayer.PohjoisSavoModern]: square(inventoryColors[InventoryLayer.PohjoisSavoModern], "#fff"),
  [InventoryLayer.EtelaPohjanmaaAreas]: square(inventoryColors[InventoryLayer.EtelaPohjanmaaAreas]),
  [InventoryLayer.KantaHameAreas]: square(inventoryColors[InventoryLayer.KantaHameAreas]),
  [InventoryLayer.AlandMonuments]: square(inventoryColors[InventoryLayer.AlandMonuments]),
  [InventoryLayer.AlandChurches]: square(inventoryColors[InventoryLayer.AlandChurches]),
  [InventoryLayer.AlandEnvironments]: square(inventoryColors[InventoryLayer.AlandEnvironments]),
  [InventoryLayer.AlandLandscapes]: square(inventoryColors[InventoryLayer.AlandLandscapes]),
  [InventoryLayer.PohjanmaaAreas]: square(inventoryColors[InventoryLayer.PohjanmaaAreas]),
  [InventoryLayer.LappiRoutes]: { type: "line", strokeColor: inventoryColors[InventoryLayer.LappiRoutes] },
  [InventoryLayer.LappiSites]: square(inventoryColors[InventoryLayer.LappiSites], "#fff"),
  [InventoryLayer.LappiAreas]: square(inventoryColors[InventoryLayer.LappiAreas]),
  [InventoryLayer.KeskiPohjanmaaRoutes]: { type: "line", strokeColor: inventoryColors[InventoryLayer.KeskiPohjanmaaRoutes] },
  [InventoryLayer.KeskiPohjanmaaSites]: square(inventoryColors[InventoryLayer.KeskiPohjanmaaSites], "#fff"),
  [InventoryLayer.KeskiPohjanmaaAreas]: square(inventoryColors[InventoryLayer.KeskiPohjanmaaAreas]),
  [InventoryLayer.KainuuSites]: square(inventoryColors[InventoryLayer.KainuuSites], "#fff"),
  [InventoryLayer.PohjoisKarjalaSites]: square(inventoryColors[InventoryLayer.PohjoisKarjalaSites], "#fff"),
  [InventoryLayer.PohjoisKarjalaAreas]: square(inventoryColors[InventoryLayer.PohjoisKarjalaAreas]),
  [InventoryLayer.EtelaKarjalaRoutes]: { type: "line", strokeColor: inventoryColors[InventoryLayer.EtelaKarjalaRoutes] },
  [InventoryLayer.EtelaKarjalaSites]: square(inventoryColors[InventoryLayer.EtelaKarjalaSites], "#fff"),
  [InventoryLayer.EtelaKarjalaAreas]: square(inventoryColors[InventoryLayer.EtelaKarjalaAreas]),
  [InventoryLayer.KymenlaaksoSites]: square(inventoryColors[InventoryLayer.KymenlaaksoSites], "#fff"),
  [InventoryLayer.KymenlaaksoAreas]: square(inventoryColors[InventoryLayer.KymenlaaksoAreas]),
  [InventoryLayer.PohjoisPohjanmaaRoutes]: { type: "line", strokeColor: inventoryColors[InventoryLayer.PohjoisPohjanmaaRoutes] },
  [InventoryLayer.PohjoisPohjanmaaAreas]: square(inventoryColors[InventoryLayer.PohjoisPohjanmaaAreas]),
  [InventoryLayer.PaijatHameAreas]: square(inventoryColors[InventoryLayer.PaijatHameAreas]),
  [InventoryLayer.HelsinkiLaajasalo]: square(inventoryColors[InventoryLayer.HelsinkiLaajasalo], "#fff"),
  [InventoryLayer.HelsinkiLauttasaari]: square(inventoryColors[InventoryLayer.HelsinkiLauttasaari], "#fff"),
  [InventoryLayer.HelsinkiMunkkiniemi]: square(inventoryColors[InventoryLayer.HelsinkiMunkkiniemi], "#fff"),
  [InventoryLayer.HelsinkiPohjoisHaaga]: square(inventoryColors[InventoryLayer.HelsinkiPohjoisHaaga], "#fff"),
  [InventoryLayer.UusimaaHeritageAreas]: square(inventoryColors[InventoryLayer.UusimaaHeritageAreas]),
  [InventoryLayer.PirkanmaaCoreAreas]: square(inventoryColors[InventoryLayer.PirkanmaaCoreAreas]),
  [InventoryLayer.PirkanmaaAreas]: square(inventoryColors[InventoryLayer.PirkanmaaAreas]),
  [InventoryLayer.EtelaPohjanmaaRoads]: { type: "line", strokeColor: inventoryColors[InventoryLayer.EtelaPohjanmaaRoads] },
  [InventoryLayer.KantaHameRoutes]: { type: "line", strokeColor: inventoryColors[InventoryLayer.KantaHameRoutes] },
  [UusimaaLayer.Places]: circle("#222222"),
  [UusimaaLayer.Roads]: { type: "line", strokeColor: "#222222" },
  [UusimaaLayer.Areas]: square("#dfc77b"),
  [LounaistietoLayer.HeritageAreas]: {
    type: "square",
    strokeColor: "#c82828",
    fillPattern: "slash",
    patternColor: "#c82828"
  },
  [LounaistietoLayer.HeritageSites]: circle("#28c855"),
  [LounaistietoLayer.HeritageSettlements]: square("#828282"),
  [LounaistietoHistoricalMap.LandscapeHistory]: null,
  [MuseovirastoLayer.Muinaisjaannokset_piste]: circle("#ff0000"),
  [MuseovirastoLayer.Muinaisjaannokset_alue]: area("#ff0000"),
  [MuseovirastoLayer.Muu_kulttuuriperintokohde_piste]: circle("#b67f4a"),
  [MuseovirastoLayer.Muu_kulttuuriperintokohde_alue]: area("#b67f4a"),
  [MuseovirastoLayer.RKY_alue]: area("#006fff"),
  [MuseovirastoLayer.RKY_viiva]: { type: "line", strokeColor: "#006fff" },
  [MuseovirastoLayer.RKY_piste]: square("#006fff"),
  [MuseovirastoLayer.Maailmanperinto_alue]: area("#ffa901"),
  [MuseovirastoLayer.Maailmanperinto_piste]: {
    type: "pentagon",
    fillColor: "#ffa901",
    strokeColor: "#ffa901"
  },
  [MuseovirastoLayer.Suojellut_rakennukset_alue]: area("#37a800"),
  [MuseovirastoLayer.Suojellut_rakennukset_piste]: square("#37a800"),
  [MuseovirastoLayer.VARK_pisteet]: circle("#8401a8"),
  [MuseovirastoLayer.VARK_alueet]: area("#8401a8"),
  [MuseovirastoLayer.Löytöpaikka_piste]: circle("#ff7f02"),
  [MuseovirastoLayer.Löytöpaikka_alue]: area("#ff7f02"),
  [MuseovirastoLayer.Havaintokohde_piste]: square("#ff0000", "#ff0000"),
  [MuseovirastoLayer.Havaintokohde_alue]: square("#aaaaaa"),
  [MuseovirastoLayer.Luonnonmuodostuma_piste]: circle("#00c6ff"),
  [MuseovirastoLayer.Luonnonmuodostuma_alue]: area("#00c6ff"),
  [MuseovirastoLayer.Mahdollinen_muinaisjäännös_piste]: circle("#cb00ff"),
  [MuseovirastoLayer.Mahdollinen_muinaisjäännös_alue]: area("#cb00ff"),
  [MuseovirastoLayer.Muu_kohde_piste]: circle("#ffffff"),
  [MuseovirastoLayer.Muu_kohde_alue]: area("#c0c0c0", "#000000"),
  [MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösPiste]: circle("#908e8e"),
  [MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösAlue]: area("#908e8e"),
  [MuseovirastoLayer.Alakohde_piste]: {
    type: "star",
    fillColor: "#ff0000",
    fillPattern: "crosshatch",
    strokeColor: "#000000"
  },
  [AhvenanmaaLayer.Fornminnen]: square("#5b8846", "#010101"),
  [AhvenanmaaLayer.MaritimaFornminnen]: square("#5b8846", "#010101"),
  [MaisemanMuistiLayer.MaisemanMuisti]: {
    type: "star",
    fillColor: "#f1615b",
    strokeColor: "#f1615b"
  },
  [HelsinkiFortificationLayer.Maalinnoitus_yksikot]: circle("#000000"),
  [HelsinkiFortificationLayer.Maalinnoitus_kohteet]: {
    type: "line",
    strokeColor: "#934539"
  },
  [HelsinkiFortificationLayer.Maalinnoitus_rajaukset]: square("#eeecea"),
  [HelsinkiFortificationLayer.Maalinnoitus_karttatekstit]: null
}
