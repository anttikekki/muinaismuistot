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
  [Layer.EtelaPohjanmaaRoads]: "#73301b"
}

export type InventoryFeature = Feature<
  Geometry,
  {
    inventoryLayer: Layer
    name: string
    municipality?: string
    village?: string
    identifier?: string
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
    image?: string
    card?: string
    mainValue?: string
    rationale?: string
    reports?: string[]
  }
> &
  FeatureSupplementaryData & { id: string }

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

// The three ArcGIS layers use different field names, including truncated names.
function readEtelaPohjanmaa(
  feature: Feature,
  inventoryLayer: Layer
): InventoryFeature[] {
  const p = feature.properties
  if (!p || feature.id == null || !feature.geometry) return []
  const text = (...fields: unknown[]) =>
    fields
      .map((value) => (typeof value === "string" ? value.trim() : ""))
      .find((value) => value && value.toLowerCase() !== "null")
  const name = text(p.kohteenNimi, p.kohteenNim, p.kohteenN_1)
  if (!name) return []
  const reports = [
    p.linkkiSelvitys,
    p.linkkiSelvitys1,
    p.linkkiSe_1,
    p.Linkki2_U,
    p.linkkiSelv,
    p.linkki
  ]
    .map((value) => text(value)?.replace(/\.pdff(?=#|$)/i, ".pdf"))
    .filter(
      (url): url is string =>
        !!url &&
        /^https:\/\/(?:epliitto\.fi|www\.obotnia\.fi)\/[^?#]+\.pdf(?:#page=\d+)?$/i.test(
          url
        )
    )
  const photo = text(p.kuvanURL, p.kuvanURL_U, p.Kuva)
  const rationale = [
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
        type: text(p.Aluetyyppi, p.Aluetyyp_1),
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
  if (isEtelaPohjanmaaLayer(inventoryLayer))
    return readEtelaPohjanmaa(feature, inventoryLayer)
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
