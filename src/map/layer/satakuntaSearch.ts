import type { FeatureCollection } from "geojson"
import { LounaistietoLayer as Layer } from "../../common/layers.types"
import { readLounaistietoFeature } from "../../common/lounaistieto"
import type { Settings } from "../../store/storeTypes"

const heritageLayers = [
  Layer.HeritageSites,
  Layer.HeritageSettlements,
  Layer.HeritageAreas
] as const

function escapeXml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
}

function like(field: string, pattern: string) {
  return `<fes:PropertyIsLike wildCard="*" singleChar="?" escapeChar="!" matchCase="false"><fes:ValueReference>${field}</fes:ValueReference><fes:Literal>${pattern}</fes:Literal></fes:PropertyIsLike>`
}

function searchFilter(query: string) {
  const pattern = `*${escapeXml(query.replace(/[!*?]/g, "!$&"))}*`
  const inventoryId = /^\d+$/.test(query)
    ? `<fes:PropertyIsEqualTo><fes:ValueReference>kohdeid</fes:ValueReference><fes:Literal>${query}</fes:Literal></fes:PropertyIsEqualTo>`
    : ""
  return `<fes:Filter xmlns:fes="http://www.opengis.net/fes/2.0"><fes:Or>${like("kohde", pattern)}${like("aluenimi", pattern)}${like("sktunnus", pattern)}${inventoryId}</fes:Or></fes:Filter>`
}

export async function searchSatakuntaHeritage(
  { enabled, selectedLayers, url: service }: Settings["satakuntaHeritage"],
  searchText: string,
  signal: AbortSignal
) {
  const query = searchText.trim()
  if (!enabled || query.length < 3) return []
  const activeLayers = heritageLayers.filter((layer) =>
    selectedLayers.includes(layer)
  )
  if (!activeLayers.length) return []

  const filter = searchFilter(query)
  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(6000)])
  const results = await Promise.allSettled(
    activeLayers.map(async (layer) => {
      const url = new URL(service)
      const params = new URLSearchParams({
        service: "WFS",
        version: "2.0.0",
        request: "GetFeature",
        typeNames: `satakunta:${layer}`,
        count: "50",
        outputFormat: "application/json",
        srsName: "EPSG:3067",
        filter
      })
      params.forEach((value, key) => url.searchParams.set(key, value))
      const response = await fetch(url, { signal: requestSignal })
      if (!response.ok)
        throw new Error(`Satakunta WFS search failed: ${response.status}`)
      const result: FeatureCollection = await response.json()
      return result.features.flatMap((feature) =>
        readLounaistietoFeature(feature, layer)
      )
    })
  )
  signal.throwIfAborted()
  return results.flatMap((result) => {
    if (result.status === "fulfilled") return result.value
    console.warn("Satakunta heritage search failed", result.reason)
    return []
  })
}
