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
  [Layer.EskuAreas]: "#603488"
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

export function readInventoryFeature(
  feature: Feature,
  inventoryLayer: Layer
): InventoryFeature[] {
  const p = feature.properties
  if (!p) return []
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
