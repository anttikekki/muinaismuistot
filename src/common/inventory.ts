import { paijatHameCard } from "./paijatHameCard"
import type { Feature, Geometry } from "geojson"
import type { FeatureSupplementaryData } from "./featureSupplementaryData.types"
import { InventoryLayer as Layer } from "./layers.types"

export const inventoryColors = {
  [Layer.MipSites]: "#af397a",
  [Layer.MipAreas]: "#206699",
  [Layer.MipValueAreas]: "#a35408",
  [Layer.KioskiSites]: "#00786e",
  [Layer.KioskiAreas]: "#006256",
  [Layer.EskuSites]: "#7845af",
  [Layer.EskuAreas]: "#603488",
  [Layer.EtelaPohjanmaaSites]: "#b04612",
  [Layer.EtelaPohjanmaaAreas]: "#9d3e12",
  [Layer.EtelaPohjanmaaRoads]: "#73301b",
  [Layer.PohjoisSavoModern]: "#a43756",
  [Layer.PohjoisSavoOrthodox]: "#3348a1",
  [Layer.PirkanmaaCoreAreas]: "#006c78",
  [Layer.PirkanmaaAreas]: "#985110",
  [Layer.AlandMonuments]: "#8d313e",
  [Layer.AlandChurches]: "#6443ac",
  [Layer.AlandEnvironments]: "#036586",
  [Layer.AlandLandscapes]: "#456d39",
  [Layer.PohjanmaaAreas]: "#347128",
  [Layer.LappiSites]: "#81458b",
  [Layer.LappiRoutes]: "#a34228",
  [Layer.LappiAreas]: "#096b71",
  [Layer.KeskiPohjanmaaSites]: "#704317",
  [Layer.KeskiPohjanmaaRoutes]: "#9d4418",
  [Layer.KeskiPohjanmaaAreas]: "#346d4b",
  [Layer.KainuuSites]: "#784094",
  [Layer.PohjoisKarjalaSites]: "#903838",
  [Layer.PohjoisKarjalaAreas]: "#14627b",
  [Layer.EtelaKarjalaSites]: "#9d3f66",
  [Layer.EtelaKarjalaRoutes]: "#914811",
  [Layer.EtelaKarjalaAreas]: "#03695d",
  [Layer.KymenlaaksoSites]: "#9d3e13",
  [Layer.KymenlaaksoAreas]: "#306b82",
  [Layer.PohjoisPohjanmaaAreas]: "#75518f",
  [Layer.PohjoisPohjanmaaRoutes]: "#b54814",
  [Layer.PaijatHameAreas]: "#87580d",
  [Layer.HelsinkiLaajasalo]: "#006b82",
  [Layer.HelsinkiLauttasaari]: "#a14c00",
  [Layer.HelsinkiMunkkiniemi]: "#553e9c",
  [Layer.HelsinkiPohjoisHaaga]: "#13744e",
  [Layer.UusimaaHeritageAreas]: "#a32e68",
  [Layer.KantaHameSites]: "#086ca0",
  [Layer.KantaHameRoutes]: "#433b89",
  [Layer.KantaHameAreas]: "#12546e"
}

export type InventoryDetail =
  | string
  | { tag: "br" | "hr" }
  | { tag: "a"; href: string; children: InventoryDetail[] }
  | {
      tag: "p" | "ul" | "ol" | "li" | "strong" | "i"
      children: InventoryDetail[]
    }

export type InventoryFeature = Feature<
  Geometry,
  {
    inventoryLayer: Layer
    name: string
    municipality?: string
    areaHa?: number
    lengthM?: number
    village?: string
    identifier?: string
    siteId?: string
    type?: string
    dating?: string
    significance?: string
    values?: string
    summary?: string
    history?: string
    landscape?: string
    current?: string
    project?: string
    inventoryDate?: string
    building?: Record<string, string>
    aland?: {
      inventoryYear?: string
      description?: string
      assessment?: string
      protectionType?: string
      protectionDecision?: string
      protectionDate?: string
      protectionScope?: string
      notes?: string
    }
    image?: string
    card?: string
    mainValue?: string
    rationale?: string
    reports?: string[]
    reportPage?: number
    details?: InventoryDetail[]
  }
> &
  FeatureSupplementaryData & { id: string }

export function isKeskiPohjanmaaLayer(layer: Layer) {
  return (
    layer === Layer.KeskiPohjanmaaSites ||
    layer === Layer.KeskiPohjanmaaRoutes ||
    layer === Layer.KeskiPohjanmaaAreas
  )
}

export function isLappiLayer(layer: Layer) {
  return (
    layer === Layer.LappiSites ||
    layer === Layer.LappiRoutes ||
    layer === Layer.LappiAreas
  )
}

export function isInventoryFeature(
  feature: Feature
): feature is InventoryFeature {
  return Object.values(Layer).includes(feature.properties?.inventoryLayer)
}

// Some ESKU fields contain UTF-8 bytes interpreted as Latin-1.
function decodeText(value: string) {
  if (!/[ÃÂ]/.test(value) || /[^\u0000-\u00ff]/.test(value)) return value
  const decoded = new TextDecoder().decode(
    Uint8Array.from(value, (c) => c.charCodeAt(0))
  )
  return decoded.includes("�") ? value : decoded
}

export function isEtelaPohjanmaaLayer(layer: Layer) {
  return (
    layer === Layer.EtelaPohjanmaaSites ||
    layer === Layer.EtelaPohjanmaaAreas ||
    layer === Layer.EtelaPohjanmaaRoads
  )
}

const southOstrobothnia =
  "https://services-eu1.arcgis.com/xM2WJiK1dblL5hkv/arcgis/rest/services"
const hame =
  "https://services3.arcgis.com/FKyxmRjVML9mBaTR/arcgis/rest/services"
const aland =
  "https://kartor.regeringen.ax/arcgis/rest/services/Kulturarv/ByggnadsarvKulturmiljo/MapServer"
const alandServices = {
  [Layer.AlandMonuments]: aland + "/2",
  [Layer.AlandChurches]: aland + "/3",
  [Layer.AlandEnvironments]: aland + "/4",
  [Layer.AlandLandscapes]: aland + "/5"
}
const pohjoisPohjanmaa =
  "https://services3.arcgis.com/NqGokVvI0NQ6O9Jf/arcgis/rest/services/Pohjois_Pohjanmaan_maakuntakaava_maiskultymp/FeatureServer"

const kymenlaakso =
  "https://services-eu1.arcgis.com/b0Clqcq2fVZuSYp2/arcgis/rest/services/kaava2060_luonnos/FeatureServer"

const kymenlaaksoThemes = new Set([
  "Oppilaitokset",
  "Kokoontumistilat ja hallintorakennukset",
  "Kartanot",
  "Liikenneympäristöt",
  "Tanssilavat",
  "Sotahistorialliset kohteet",
  "Vesitornit",
  "Uskonnolliset kohteet",
  "Liikerakennukset",
  "Asuinrakennukset",
  "Teollisuusympäristöt",
  "Muut kohteet"
])

export function isKymenlaaksoLayer(layer: Layer) {
  return layer === Layer.KymenlaaksoSites || layer === Layer.KymenlaaksoAreas
}

const etelaKarjala =
  "https://services-eu1.arcgis.com/SQ1Ia83RjrWo1L7w/arcgis/rest/services/EKMK20240LuonnosAGOLIIN_12_2026/FeatureServer"

export function isEtelaKarjalaLayer(layer: Layer) {
  return (
    layer === Layer.EtelaKarjalaSites ||
    layer === Layer.EtelaKarjalaAreas ||
    layer === Layer.EtelaKarjalaRoutes
  )
}

const pohjoisKarjala =
  "https://services-eu1.arcgis.com/CgK8YL98yyUw8PlU/arcgis/rest/services/Maakuntakaavayhdistelmä/FeatureServer"

export function isPohjoisKarjalaLayer(layer: Layer) {
  return (
    layer === Layer.PohjoisKarjalaSites || layer === Layer.PohjoisKarjalaAreas
  )
}

export const arcgisServices = {
  [Layer.PohjoisKarjalaSites]: pohjoisKarjala + "/1",
  [Layer.PohjoisKarjalaAreas]: pohjoisKarjala + "/3",
  [Layer.EtelaKarjalaSites]: etelaKarjala + "/2",
  [Layer.EtelaKarjalaAreas]: etelaKarjala + "/3",
  [Layer.EtelaKarjalaRoutes]: etelaKarjala + "/4",
  [Layer.KymenlaaksoSites]: kymenlaakso + "/1",
  [Layer.KymenlaaksoAreas]: kymenlaakso + "/3",
  [Layer.PohjoisPohjanmaaAreas]: pohjoisPohjanmaa + "/36",
  [Layer.PohjoisPohjanmaaRoutes]: pohjoisPohjanmaa + "/37",
  ...alandServices,
  [Layer.PirkanmaaCoreAreas]:
    "https://services-eu1.arcgis.com/Wd6XGXvnPuLuEzzr/arcgis/rest/services/Rakennuskulttuurin_ydinalueet_kulttuurimaisema_alueilla__Pirkanmaan_liitto_2016_/FeatureServer/7",
  [Layer.PirkanmaaAreas]:
    "https://services-eu1.arcgis.com/Wd6XGXvnPuLuEzzr/arcgis/rest/services/MKY__Maakunnallisesti_arvokkaat_rakennetut_kulttuuriympäristöt_PL_2016/FeatureServer/9",
  [Layer.UusimaaHeritageAreas]:
    "https://kartta.uudenmaanliitto.fi/arcgis/rest/services/AvoimetAineistot/Kulttuuriympäristöt/MapServer/1",
  [Layer.PaijatHameAreas]:
    "https://services3.arcgis.com/FKyxmRjVML9mBaTR/arcgis/rest/services/Maakunnallisesti_merkittävä_rakennettu_kulttuuriympäristö_PH/FeatureServer/0",
  [Layer.PohjanmaaAreas]:
    "https://services-eu1.arcgis.com/z24C2b6GIPePq4fS/arcgis/rest/services/Kulturmiljöobjektens_områdesavgränsning/FeatureServer/0",
  [Layer.KantaHameSites]: hame + "/KH_MRKY_2019_pisteet/FeatureServer/0",
  [Layer.KantaHameRoutes]: hame + "/KH_MRKY_2019_viiva/FeatureServer/0",
  [Layer.KantaHameAreas]: hame + "/KH_MRKY_2019_alueet/FeatureServer/0",
  [Layer.EtelaPohjanmaaSites]: southOstrobothnia + "/MKY_piste/FeatureServer/0",
  [Layer.EtelaPohjanmaaAreas]: southOstrobothnia + "/MKY_ALUE2/FeatureServer/0",
  [Layer.EtelaPohjanmaaRoads]: southOstrobothnia + "/MKY_viiva/FeatureServer/0"
}
export function isArcGISLayer(
  layer: Layer
): layer is keyof typeof arcgisServices {
  return layer in arcgisServices
}

// The building and church layers use Finnish municipality codes.
const alandMunicipalities: Record<number, string> = {
  35: "Brändö",
  43: "Eckerö",
  60: "Finström",
  62: "Föglö",
  65: "Geta",
  76: "Hammarland",
  170: "Jomala",
  295: "Kumlinge",
  318: "Kökar",
  417: "Lemland",
  438: "Lumparland",
  478: "Mariehamn",
  736: "Saltvik",
  766: "Sottunga",
  771: "Sund",
  941: "Vårdö"
}

function readAlandProperties(
  p: NonNullable<Feature["properties"]>,
  inventoryLayer: Layer
): InventoryFeature["properties"] | undefined {
  const text = (value: unknown) =>
    typeof value === "string"
      ? value.replace(/<br\s*\/?>/gi, "\n").trim() || undefined
      : undefined
  const siteId = text(p.KmID)
  const village = text(p.By_)
  const name =
    text(p.Benamning) ?? text(p.Namn) ?? text(p.Ortsnamn) ?? village ?? siteId
  if (!name) return
  return {
    inventoryLayer,
    name,
    municipality:
      typeof p.Kommun === "number"
        ? alandMunicipalities[p.Kommun]
        : text(p.Kommun),
    village: village === name ? undefined : village,
    siteId,
    identifier: text(p.Fastighet),
    type: text(p.Objekt) ?? text(p.Objektets_art),
    project: text(p.Inventering),
    aland: {
      inventoryYear:
        p.InveteringsAr != null ? String(p.InveteringsAr) : undefined,
      description: text(p.Beskrivning),
      assessment: text(p.Värdering),
      protectionType: text(p.Skyddsform),
      protectionDecision: text(p.Beslut),
      protectionDate: text(p.SkyddadDatum),
      protectionScope: text(p.SkyddetsOmfattning),
      notes: text(p.Ovrigt)
    }
  }
}

// These cross-municipal landscapes are in the Akaa volume. The seven
// features on the Lempäälä and Urjala sides have no link in the service.
function pirkanmaaReport(municipality?: string, landscape?: string) {
  const volume = "https://maakuntakaava2040.pirkanmaa.fi/sites/default/files/B_osa_Akaa_0.pdf"
  if (municipality === "Lempäälä" && landscape === "Perälän-Tanhuanpäänvainion kulttuurimaisema")
    return volume + "#page=17"
  if (municipality === "Urjala" && landscape === "Tarpianjoen kulttuurimaisema")
    return volume + "#page=15"
}

// ArcGIS layers use different field names, including truncated names.
function readArcGIS(
  feature: Feature,
  inventoryLayer: Layer
): InventoryFeature[] {
  const p = feature.properties
  if (!p || feature.id == null || !feature.geometry) return []
  if (inventoryLayer in alandServices) {
    const properties = readAlandProperties(p, inventoryLayer)
    if (!properties) return []
    return [
      {
        type: "Feature",
        id: `${inventoryLayer}.${feature.id}`,
        geometry: feature.geometry,
        models: [],
        maisemanMuisti: [],
        properties
      }
    ]
  }
  const text = (...fields: unknown[]) =>
    fields
      .map((value) => (typeof value === "string" ? value.trim() : ""))
      .find((value) => value && value.toLowerCase() !== "null")
  if (isEtelaKarjalaLayer(inventoryLayer)) {
    const name = text(p.kohteenNimi)
    if (!name || p.kaavaMerkL !== "mky") return []
    const info = text(p.Lisatieto)
    const source = text(p.lahde)
    const card =
      info &&
      /^https:\/\/www\.kyppi\.fi\/palveluikkuna\/rapea\/read\/asp\/r_kohde_det\.aspx\?KOHDE_ID=\d+$/.test(
        info
      )
        ? info
        : undefined
    const description = text(p.kuvaus)
    return [
      {
        type: "Feature",
        id: `${inventoryLayer}.${feature.id}`,
        geometry: feature.geometry,
        models: [],
        maisemanMuisti: [],
        properties: {
          inventoryLayer,
          name,
          siteId: text(p.kohdeTunnus),
          project: source?.startsWith("EK Museo/ Kioski")
            ? "Etelä-Karjalan museo"
            : source
                ?.replace("EKMK 2011", "Etelä-Karjalan maakuntakaava 2011")
                .replace("2008/ ", "2008, ")
                .replace("2022-2024", "2022–2024"),
          summary: description?.startsWith("Rakennussuojelukohde")
            ? description
            : info?.startsWith("Saimaa Geopark")
              ? info
              : undefined,
          areaHa:
            inventoryLayer === Layer.EtelaKarjalaAreas && p.Shape__Area > 0
              ? p.Shape__Area / 10000
              : undefined,
          lengthM:
            inventoryLayer === Layer.EtelaKarjalaRoutes && p.Shape__Length > 0
              ? p.Shape__Length
              : undefined,
          card
        }
      }
    ]
  }
  if (isPohjoisKarjalaLayer(inventoryLayer)) {
    const name = text(p.kohteenNim)?.replace(/\s+/g, " ")
    if (!name || p.kaavaMerkL !== "ma/km") return []
    return [
      {
        type: "Feature",
        id: `${inventoryLayer}.${feature.id}`,
        geometry: feature.geometry,
        models: [],
        maisemanMuisti: [],
        properties: {
          inventoryLayer,
          name,
          siteId: text(p.kohdeTunnu),
          areaHa:
            inventoryLayer === Layer.PohjoisKarjalaAreas && p.Shape__Area > 0
              ? p.Shape__Area / 10000
              : undefined
        }
      }
    ]
  }
  if (isKymenlaaksoLayer(inventoryLayer)) {
    const name = text(p.kohteenNimi)?.replace(/\s+/g, " ")
    if (!name || p.kaavaMerkL !== "ma/km") return []
    const description = text(p.kuvaus)
    // A description can be a theme alone, a theme followed by a colon,
    // or free text. Preserve colons within the actual description.
    const [prefix, ...rest] = description?.split(":") ?? []
    const type = kymenlaaksoThemes.has(prefix) ? prefix : undefined
    const summary = type ? text(rest.join(":")) : description
    return [
      {
        type: "Feature",
        id: `${inventoryLayer}.${feature.id}`,
        geometry: feature.geometry,
        models: [],
        maisemanMuisti: [],
        properties: { inventoryLayer, name, type, summary }
      }
    ]
  }
  const isRoute = inventoryLayer === Layer.PohjoisPohjanmaaRoutes
  if (isRoute || inventoryLayer === Layer.PohjoisPohjanmaaAreas) {
    const name = text(isRoute ? p.NIMI : p.ALUENIMI)
    if (!name) return []
    return [
      {
        type: "Feature",
        id: `${inventoryLayer}.${feature.id}`,
        geometry: feature.geometry,
        models: [],
        maisemanMuisti: [],
        properties: {
          inventoryLayer,
          name:
            isRoute &&
            /^(Saviselkä - Piippola mus|Piippola-Saviselkä museo)$/.test(name)
              ? "Saviselkä–Piippola-museotie"
              : name,
          siteId: !isRoute && Number.isInteger(p.ID) ? String(p.ID) : undefined,
          // The source has a negative Pinta_ala for Lamujokivarsi.
          areaHa:
            !isRoute && p.Shape__Area > 0 ? p.Shape__Area / 10000 : undefined,
          lengthM: isRoute && p.Shape__Length > 0 ? p.Shape__Length : undefined
        }
      }
    ]
  }
  if (inventoryLayer === Layer.PaijatHameAreas) {
    const name = text(p.ALUE_NIMI)
    if (!name) return []
    return [
      {
        type: "Feature",
        id: `${inventoryLayer}.${feature.id}`,
        geometry: feature.geometry,
        models: [],
        maisemanMuisti: [],
        properties: {
          inventoryLayer,
          name,
          municipality: text(p.SIJAINTI)?.replace(/1$/, ""),
          type: text(p.ALUETYYPPI),
          siteId: Number.isInteger(p.ALUE_ID) ? String(p.ALUE_ID) : undefined,
          card: paijatHameCard(p.ALUE_ID)
        }
      }
    ]
  }
  const isCoreArea = inventoryLayer === Layer.PirkanmaaCoreAreas
  const landscape = isCoreArea
    ? text(p.Kulttuurimaiseman_nimi)?.replace(/ (km|kulttuurimaisem)$/, " kulttuurimaisema")
    : undefined
  const fi = isCoreArea
    ? text(p.Ydinkohde, landscape)
    : text(p.kohteenNimi, p.kohteenNim, p.kohteenN_1, p.NIMI, p.Nimi)
  const sv = text(p.objektsNamn)
  const name = fi && sv && fi !== sv ? fi + " / " + sv : fi || sv
  if (!name) return []
  const isUusimaa = inventoryLayer === Layer.UusimaaHeritageAreas
  const reports = [
    p.linkkiSelvitys,
    p.linkkiSelvitys1,
    p.linkkiSe_1,
    p.Linkki2_U,
    p.linkkiSelv,
    p.linkki,
    inventoryLayer === Layer.PirkanmaaAreas || isCoreArea ? p.Kuvaus : undefined,
    isCoreArea && !text(p.Kuvaus) ? pirkanmaaReport(text(p.Kunta), landscape) : undefined
  ]
    .map((value) => text(value)?.replace(/\.pdf(?:f|\.pdf)(?=#|$)/i, ".pdf"))
    .filter(
      (url): url is string =>
        !!url &&
        /^https:\/\/(?:epliitto\.fi|www\.obotnia\.fi|maakuntakaava2040\.pirkanmaa\.fi)\/[^?#]+\.pdf(?:#page=\d+)?$/i.test(
          url
        )
    )
  const photo = text(p.kuvanURL, p.kuvanURL_U, p.Kuva)
  const rationale = [
    isUusimaa ? p.Perustelut : undefined,
    p.arvojenPerustelu,
    p.ArvojenPerustelu,
    p.arvojenP_1,
    p.ArvojenP_2,
    p.ArvojenP_3
  ]
    .map((value) => text(value))
    .filter(Boolean)
    .join(" ")
  return [
    {
      type: "Feature",
      id: `${inventoryLayer}.${feature.id}`,
      geometry: feature.geometry,
      models: [],
      maisemanMuisti: [],
      properties: {
        inventoryLayer,
        name,
        municipality: text(p.KUNTA, p.Kunta, p.CONCATENAT),
        landscape: landscape !== name ? landscape : undefined,
        areaHa:
          isCoreArea && p.Shape__Area > 0
            ? p.Shape__Area / 10000
            : isUusimaa && Number.isFinite(p.Pinta_ala_ha)
            ? p.Pinta_ala_ha
            : undefined,
        summary: isUusimaa ? text(p.Kuvaus) : undefined,
        siteId: text(p.kohdeTunnus, p.Numero),
        project: text(p.Selvitys),
        type: text(p.Aluetyyppi, p.Aluetyyp_1, p.kuvaus),
        mainValue: text(
          p.Tarkein_arvoperuste,
          p.Paa_arvo_U,
          p.Paa_arvotusperuste
        ),
        values: text(p.Arvot, p.Arvot_U),
        rationale:
          rationale && p.arvojenP_1 && !/[.!?…]$/.test(rationale)
            ? rationale + "…"
            : rationale,
        reports: [...new Set(reports)],
        reportPage: isCoreArea ? Number(reports[0]?.split("#page=")[1]) || undefined : undefined,
        image:
          photo &&
          /^https:\/\/etelapohjanmaa\.maps\.arcgis\.com\/sharing\/rest\/content\/items\/[a-f0-9]{32}\/data$/i.test(
            photo
          )
            ? photo
            : undefined
      }
    }
  ]
}

export function readInventoryFeature(
  feature: Feature,
  inventoryLayer: Layer
): InventoryFeature[] {
  const p = feature.properties
  if (!p) return []
  if (isArcGISLayer(inventoryLayer)) return readArcGIS(feature, inventoryLayer)
  if (inventoryLayer === Layer.KainuuSites) {
    const name = p.kohteenNimi?.trim()
    const siteId = p.kohdeTunnus?.trim()
    if (
      !name ||
      !siteId ||
      feature.geometry?.type !== "Point" ||
      !["rh/m", "mkh"].includes(p.kaavaMerkL)
    ) return []
    return [
      {
        type: "Feature",
        id: `${inventoryLayer}.${siteId}`,
        geometry: feature.geometry,
        models: [],
        maisemanMuisti: [],
        properties: { inventoryLayer, name, siteId }
      }
    ]
  }
  const geometry = p.aluerajaus ?? feature.geometry
  const id = p.id ?? p.kohdetunnu ?? p.aluetunnus
  if (!geometry?.coordinates?.length || id == null) return []
  const text = (value: unknown) =>
    typeof value === "string" ? decodeText(value.trim()) : undefined
  const name = text(p.nimi ?? p.NIMI)
  const identifier = text(p.kiinteistotunnus)
  const image = text(p.kuva_url)
  const card = text(p.lue_lisaa)?.replace(/^http:/, "https:")
  return [
    {
      type: "Feature",
      id: `${inventoryLayer}.${id}`,
      geometry,
      models: [],
      maisemanMuisti: [],
      properties: {
        inventoryLayer,
        name: name || identifier || text(p.kuntakyla) || String(id),
        municipality: text(p.kunta ?? p.kuntakyla),
        village: text(p.kyla),
        identifier,
        type: text(p.tyyppi ?? p.aluetyyppi),
        dating: text(p.ajoitus || p.ajanjakso),
        significance: text(p.arvoluokka ?? p.arvotus),
        values: text(p.kulttuurihistorialliset_arvot),
        summary: text(p.yhteenveto ?? p.tiivistelm),
        history: text(p.historia),
        landscape: text(p.maisema),
        current: text(p.nykytila),
        project: text(p.hanketieto),
        inventoryDate: text(p.inventoint),
        image: image?.startsWith("https://rest-mip.turku.fi/api/raportti/kuva/")
          ? image
          : undefined,
        card: card?.startsWith("https://www.esku.fi/asp/") ? card : undefined
      }
    }
  ]
}
