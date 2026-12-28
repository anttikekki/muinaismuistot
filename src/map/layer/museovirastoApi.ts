import type { Geometry } from "geojson"
import { MuseovirastoLayer } from "../../common/layers.types"
import type {
  MuseovirastoFeature,
  MuseovirastoFeatureInfoResult
} from "../../common/museovirasto.types"

export interface RegisterReference {
  logicalLayerId: string
  registryId: string
}

export interface FeatureReference {
  sourceLayer: string
  featureId: string
}

interface FeatureBatchItem extends FeatureReference {
  logicalLayerId: string
  geometry: Geometry
  properties: Record<string, unknown> & {
    registryId: string | null
    name: string | null
    municipality: string | null
  }
  relatedArchaeologicalSites?: {
    registryId: string
    name: string | null
  }[]
}

interface FeatureBatchResult {
  features: FeatureBatchItem[]
  missing: FeatureReference[]
}

async function postFeatures(
  url: URL,
  features: FeatureReference[] | RegisterReference[],
  signal?: AbortSignal
): Promise<FeatureBatchResult> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ features }),
    signal
  })
  if (!response.ok) {
    throw new Error(
      `Museovirasto feature batch failed (${url.pathname}): ${response.status}`
    )
  }
  return response.json()
}

export function featureKey({ sourceLayer, featureId }: FeatureReference) {
  return `${sourceLayer}:${featureId}`
}

export async function fetchFeatureBatch(
  apiBase: string,
  references: ReadonlyMap<string, FeatureReference>,
  signal?: AbortSignal
): Promise<MuseovirastoFeatureInfoResult> {
  if (!references.size) return { type: "FeatureCollection", features: [] }
  const result = await postFeatures(
    new URL("/api/museovirasto/features/batch", apiBase),
    [...references.values()],
    signal
  )
  if (result.missing.length > 0) {
    console.warn(
      `Museovirasto details missing for ${result.missing.length} features`
    )
  }
  return {
    type: "FeatureCollection",
    features: result.features
      .filter((item) => references.has(featureKey(item)))
      .map(toMuseovirastoFeature)
  }
}

export async function findFeaturesByRegister(
  apiBase: string,
  references: RegisterReference[],
  signal?: AbortSignal
): Promise<MuseovirastoFeatureInfoResult> {
  if (!references.length) return { type: "FeatureCollection", features: [] }
  const result = await postFeatures(
    new URL("/api/museovirasto/features/by-register", apiBase),
    references,
    signal
  )
  return {
    type: "FeatureCollection",
    features: result.features.map(toMuseovirastoFeature)
  }
}

export async function searchFeatures(
  apiBase: string,
  searchText: string,
  layers: MuseovirastoLayer[],
  signal?: AbortSignal
): Promise<MuseovirastoFeatureInfoResult> {
  // Muinaisjäännösalueella on sama nimi kuin sitä edustavalla pääpisteellä.
  // Nykyinen WMS-haku jättää alueet pois, jotta sanahaku ei näytä duplikaatteja.
  const searchableLayers = layers.filter(
    (layer) => layer !== MuseovirastoLayer.Muinaisjaannokset_alue
  )
  if (searchableLayers.length === 0) {
    return { type: "FeatureCollection", features: [] }
  }
  const url = new URL("/api/museovirasto/search", apiBase)
  url.searchParams.set("q", searchText.trim())
  url.searchParams.set("layers", searchableLayers.join(","))
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Museovirasto search failed: ${response.status}`)
  }
  const search: { results: RegisterReference[] } = await response.json()
  return findFeaturesByRegister(apiBase, search.results, signal)
}

const archaeologicalKinds: Record<string, string> = {
  kiintea_muinaisjaannos: "kiinteä muinaisjäännös",
  muu_kulttuuriperintokohde: "muu kulttuuriperintökohde",
  loytopaikka: "löytöpaikka",
  havaintokohde: "havaintokohde",
  luonnonmuodostuma: "luonnonmuodostuma",
  mahdollinen_muinaisjaannos: "mahdollinen muinaisjäännös",
  muu_kohde: "muu kohde",
  poistettu_kiintea_muinaisjaannos:
    "poistettu kiinteä muinaisjäännös (ei rauhoitettu)"
}

function toMuseovirastoFeature(item: FeatureBatchItem): MuseovirastoFeature {
  const shortLayerId = item.logicalLayerId.split(":").slice(-1)[0] ?? "unknown"
  const properties = propertiesForLayer(item)
  return {
    type: "Feature",
    id: `${shortLayerId}.${item.featureId}`,
    geometry: item.geometry,
    properties,
    models: [],
    maisemanMuisti: []
  } as unknown as MuseovirastoFeature
}

function propertiesForLayer(item: FeatureBatchItem): Record<string, unknown> {
  const source = item.properties
  const objectId = Number(item.featureId)
  const registryId = source.registryId ?? ""
  const name = source.name ?? ""
  const municipality = source.municipality ?? ""
  const common = { OBJECTID: objectId }

  if (
    item.sourceLayer.startsWith("muinaisjaannokset_") ||
    item.sourceLayer === "alakohde_piste"
  ) {
    const kind = String(source.laji_key ?? "")
    return {
      ...common,
      mjtunnus: Number(registryId),
      kohdenimi: name,
      kunta: municipality,
      Laji: archaeologicalKinds[kind] ?? kind,
      tyyppi: source.types_raw ?? "",
      alatyyppi: source.subtypes_raw ?? "",
      ajoitus: source.datings_raw ?? "",
      alakohdetunnus: Number(source.subsite_id ?? 0)
    }
  }

  if (item.sourceLayer.startsWith("vark_")) {
    const linkedMjRegistryId = String(
      source.linked_mj_registry_id ?? registryId
    )
    return {
      ...common,
      VARK_ID: Number(registryId),
      VARK_nimi: name,
      Kunta: municipality,
      Tyyppi: source.types_raw ?? "",
      Alatyyppi: source.subtypes_raw ?? "",
      Ajoitus: source.datings_raw ?? "",
      relatedArchaeologicalSites: item.relatedArchaeologicalSites ?? [],
      Linkki: `https://www.kyppi.fi/palveluikkuna/VARKL/asp/v_kohde_det.aspx?KOHDE_ID=${linkedMjRegistryId}`
    }
  }

  if (item.sourceLayer.startsWith("rky_")) {
    return {
      ...common,
      ID: registryId,
      kohdenimi: name,
      nimi: source.part_name ?? "",
      url: `https://www.rky.fi/read/asp/r_kohde_det.aspx?KOHDE_ID=${registryId}`
    }
  }

  if (item.sourceLayer.startsWith("suojellut_rakennukset_")) {
    return {
      ...common,
      KOHDEID: Number(registryId),
      rakennusID: Number(source.building_id ?? 0),
      kohdenimi: name,
      rakennusnimi: source.building_name ?? "",
      kunta: municipality,
      suojeluryhmä: source.protection_groups_raw ?? "",
      suojelun_tila: source.protection_status ?? ""
    }
  }

  const worldHeritageUrl =
    "https://www.museovirasto.fi/fi/tietoa-meista/kansainvalinen-toiminta/maailmanperintokohteet-suomessa"
  return item.sourceLayer === "maailmanperinto_piste"
    ? { ...common, nimi: name, url: worldHeritageUrl }
    : {
        ...common,
        Nimi: name,
        URL: worldHeritageUrl,
        Alue: source.area_type ?? null
      }
}
