import { transform } from "ol/proj"
import type { InventoryDetail, InventoryFeature } from "../../common/inventory"
import { InventoryLayer as Layer } from "../../common/layers.types"

interface MapPoint {
  attributes: { title: string; OBJECTID: number }
  geometry: { x: number; y: number; spatialReference: { latestWkid: number } }
  popupInfo?: { popupElements?: { type: string; text?: string }[] }
}

interface WebMap {
  operationalLayers: {
    title: string
    featureCollection?: {
      layers: { featureSet: { features: MapPoint[] } }[]
    }
  }[]
}

const heading =
  /^(\s*(?:Perustietoja|Lisätietoja|Historia|Lähde|Lähteet|Merkitykset|Valintaperusteet|Vaalimisperusteet|Kaavamerkintä ja suojelu|Suojelu|Peruskorjaukset):)(?=\s|$)/i
const contact = /@|\b(?:puh\.|tel:|puhelin)|\+358/i

function sourceLink(value: string) {
  const href = value
    .trim()
    .replace(/^\/\//, "https://")
    .replace(/^www\./i, "https://www.")
  if (!/^https?:\/\//i.test(href) || !URL.canParse(href)) return
  const url = new URL(href)
  if (!url.username && !url.password) return url.href
}

// Keep only supported structure and text. Never mount the source HTML or copy its attributes.
function readDetails(parent: Node): InventoryDetail[] {
  return Array.from(parent.childNodes).flatMap(
    (node, index): InventoryDetail[] => {
      const text = node.textContent ?? ""
      if (node.nodeType === Node.TEXT_NODE) {
        if (contact.test(text)) return []
        const label =
          index === 0 &&
          (parent.nodeName === "P" || parent.nodeName === "LI") &&
          text.match(heading)
        return label
          ? [
              { tag: "strong", children: [label[0]] },
              text.slice(label[0].length)
            ]
          : [text]
      }
      if (!(node instanceof Element)) return []
      const tag = node.localName
      if (tag === "br") return [{ tag }]
      if (!text.trim() || ((tag === "p" || tag === "li") && contact.test(text)))
        return []
      if (tag === "p" && /^_{3,}$/.test(text.trim())) return [{ tag: "hr" }]
      switch (tag) {
        case "p":
        case "ul":
        case "ol":
        case "li":
        case "strong":
        case "i":
          return [{ tag, children: readDetails(node) }]
        case "span":
          return readDetails(node)
        case "a": {
          const href = sourceLink(node.getAttribute("href") ?? "")
          const children = readDetails(node)
          return href ? [{ tag, href, children }] : children
        }
        default:
          return []
      }
    }
  )
}

function popupDetails(point: MapPoint) {
  const template = document.createElement("template")
  return (point.popupInfo?.popupElements ?? []).flatMap((element) => {
    if (element.type !== "text" || !element.text) return []
    template.innerHTML = element.text
    return readDetails(template.content)
  })
}

export async function fetchPohjoisSavo() {
  const response = await fetch(
    "https://www.arcgis.com/sharing/rest/content/items/1ad675be10464919867fc9f989b7283e/data?f=json",
    { signal: AbortSignal.timeout(30000) }
  )
  if (!response.ok) throw new Error(response.statusText)
  const map: WebMap = await response.json()
  const records = new Map<Layer, InventoryFeature[]>()
  for (const layer of map.operationalLayers) {
    const inventoryLayer =
      layer.title === "Ortodoksinen rakennusperintö"
        ? Layer.PohjoisSavoOrthodox
        : layer.title === "Moderni rakennettu kulttuuriympäristö"
          ? Layer.PohjoisSavoModern
          : undefined
    if (!inventoryLayer || !layer.featureCollection) continue
    const features: InventoryFeature[] = []
    for (const { featureSet } of layer.featureCollection.layers) {
      for (const point of featureSet.features) {
        const { title, OBJECTID } = point.attributes
        const { x, y, spatialReference } = point.geometry
        if (!title || OBJECTID == null || spatialReference.latestWkid !== 3857)
          continue
        const comma = title.indexOf(",")
        features.push({
          type: "Feature",
          id: inventoryLayer + "." + OBJECTID,
          geometry: {
            type: "Point",
            coordinates: transform([x, y], "EPSG:3857", "EPSG:3067")
          },
          models: [],
          maisemanMuisti: [],
          properties: {
            inventoryLayer,
            name: title.slice(comma + 1).trim(),
            municipality: comma < 0 ? undefined : title.slice(0, comma).trim(),
            // TODO: Lisää Pohjois-Savon kohdelinkki, jos lähde tarjoaa myöhemmin
            // lisätietoja. Alkuperäinen kartta näytti vain samat tiedot kuin tässä.
            details: popupDetails(point)
          }
        })
      }
    }
    records.set(inventoryLayer, features)
  }
  if (!records.size) throw new Error("Missing Pohjois-Savo map layers")
  return records
}
