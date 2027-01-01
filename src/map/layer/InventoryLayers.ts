import type { FeatureCollection } from "geojson"
import type MapView from "ol/Map"
import type { Pixel } from "ol/pixel"
import Feature from "ol/Feature"
import GeoJSON from "ol/format/GeoJSON"
import LayerGroup from "ol/layer/Group"
import VectorLayer from "ol/layer/Vector"
import VectorSource from "ol/source/Vector"
import { bbox } from "ol/loadingstrategy"
import { intersects } from "ol/extent"
import { Fill, Stroke, Style, RegularShape } from "ol/style"
import {
  isInventoryFeature,
  arcgisServices,
  isArcGISLayer,
  isLappiLayer,
  isKeskiPohjanmaaLayer,
  isKymenlaaksoLayer,
  isPohjoisKarjalaLayer,
  isEtelaKarjalaLayer,
  inventoryColors,
  readInventoryFeature,
  type InventoryFeature
} from "../../common/inventory"
import {
  inventoryLayers,
  isHelsinkiBuildingLayer,
  InventoryLayer as Layer,
  type InventoryGroup
} from "../../common/layers.types"
import type { Settings } from "../../store/storeTypes"

const towns =
  "Aura Kaarina Kemiönsaari KoskiTl Kustavi Laitila Lieto Loimaa Marttila Masku Mynämäki Naantali Nousiainen Oripää Paimio Parainen Pyhäranta Pöytyä Raisio Rusko Salo Sauvo Somero Taivassalo Turku Uusikaupunki Vehmaa".split(
    " "
  )
const municipalLayers = (suffix: string) =>
  towns
    .map((town) => `mip_julkaisut:${town}_rakennusinventoinnit_${suffix}`)
    .join(",")
const wfsNames = {
  [Layer.LappiSites]: "hame_lappi:lappi_yhdelma_pisteet",
  [Layer.LappiRoutes]: "hame_lappi:lappi_yhdelma_viivat",
  [Layer.LappiAreas]: "hame_lappi:lappi_yhdelma_osa_alueet",
  [Layer.KeskiPohjanmaaSites]:
    "hame_keski_pohjanmaa:keski_pohjanmaa_yhdelma_pisteet",
  [Layer.KeskiPohjanmaaRoutes]:
    "hame_keski_pohjanmaa:keski_pohjanmaa_yhdelma_viivat",
  [Layer.KeskiPohjanmaaAreas]:
    "hame_keski_pohjanmaa:keski_pohjanmaa_yhdelma_osa_alueet",
  [Layer.KainuuSites]: "hame_kainuu:Pisteet",
  [Layer.MipSites]:
    "mip_julkaisut:Rakennetun ympäristön kohdeinventoinnit Varsinais-Suomessa kiinteisto",
  [Layer.MipAreas]: municipalLayers("alue"),
  [Layer.MipValueAreas]: municipalLayers("arvoalue"),
  [Layer.KioskiSites]: "RKY:Inventointipisteet_Keski_Suomi_points",
  [Layer.KioskiAreas]: "RKY:Inventointialueet_Keski_Suomi",
  [Layer.EskuSites]: "RKY:Inventointipisteet_Etela_Savo_points",
  [Layer.EskuAreas]: "RKY:Inventointialueet_Etela_Savo"
}
// Limit requests for local surveys to districts intersecting the map.
const inventoryExtents: Partial<Record<Layer, number[]>> = {
  [Layer.MipSites]: [155000, 6600000, 345000, 6820000],
  [Layer.HelsinkiLaajasalo]: [389600, 6670200, 394500, 6673900],
  [Layer.HelsinkiLauttasaari]: [380500, 6669400, 383200, 6672400],
  [Layer.HelsinkiMunkkiniemi]: [380600, 6673600, 383100, 6677400],
  [Layer.HelsinkiPohjoisHaaga]: [382800, 6678100, 384100, 6679300]
}
const format = new GeoJSON()

function inventoryUrl(layer: Layer, filter: Record<string, string>) {
  if (layer === Layer.PohjoisSavoModern || layer === Layer.PohjoisSavoOrthodox)
    throw new Error("Pohjois-Savo uses a shared web map")
  if (isHelsinkiBuildingLayer(layer)) return `./helsinki/${layer}.json`
  if (isArcGISLayer(layer)) {
    const service = arcgisServices[layer]
    const isKymenlaakso = isKymenlaaksoLayer(layer)
    const params = new URLSearchParams({
      where:
        isKymenlaakso || isPohjoisKarjalaLayer(layer)
          ? "kaavaMerkL='ma/km'"
          : isEtelaKarjalaLayer(layer)
            ? "kaavaMerkL='mky'"
            : "1=1",
      outFields: isKymenlaakso ? "OBJECTID,kohteenNimi,kaavaMerkL,kuvaus" : "*",
      outSR: "3067",
      f: "geojson"
    })
    return `${service}/query?${params}`
  }
  const typeName = wfsNames[layer]
  const host = typeName.startsWith("mip_julkaisut:")
    ? "kartat-mip.turku.fi"
    : "geoserver.museovirasto.fi"
  const params = new URLSearchParams({
    service: "WFS",
    version: "1.0.0",
    request: "GetFeature",
    typeName,
    outputFormat: "application/json",
    srsName: "EPSG:3067",
    ...filter
  })
  if (isLappiLayer(layer)) {
    params.set(
      "cql_filter",
      "kaavaMerkL IN ('SR','SR1','SRV','Sa-SR','Sa-SR1','Sa-SRV','Sa-ma','ma','maS','mas','maV','sma','Sa-maV','museotie')"
    )
    return `https://geoserver.lounaistieto.fi/geoserver/hame_lappi/ows?${params}`
  }
  if (isKeskiPohjanmaaLayer(layer)) {
    params.set("cql_filter", "kaavaTunnus='m16004' AND kuvaus LIKE 'Maakun%'")
    return `https://geoserver.lounaistieto.fi/geoserver/hame_keski_pohjanmaa/ows?${params}`
  }
  if (layer === Layer.KainuuSites) {
    params.set("cql_filter", "kaavaMerkL IN ('rh/m','mkh')")
    return `https://geoserver.lounaistieto.fi/geoserver/hame_kainuu/ows?${params}`
  }
  return `https://${host}/geoserver/ows?${params}`
}

async function fetchInventory(
  layer: Layer,
  filter: Record<string, string>,
  signal?: AbortSignal
) {
  const timeout = AbortSignal.timeout(30000)
  const response = await fetch(inventoryUrl(layer, filter), {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout
  })
  if (!response.ok) throw new Error(response.statusText)
  const data: FeatureCollection = await response.json()
  if (!Array.isArray(data.features))
    throw new Error(`Invalid inventory response for ${layer}`)
  if (isHelsinkiBuildingLayer(layer)) {
    return data.features.filter(isInventoryFeature).map(feature => ({
      ...feature, models: [], maisemanMuisti: []
    }))
  }
  if (isLappiLayer(layer)) {
    const { readLappiFeatures } = await import("./lappiReport")
    return readLappiFeatures(data.features, layer)
  }
  const read = isKeskiPohjanmaaLayer(layer)
    ? (await import("./keskiPohjanmaaReport")).readKeskiPohjanmaaFeature
    : readInventoryFeature
  const records = data.features.flatMap((item) => read(item, layer))
  return [...new Map(records.map((record) => [record.id, record])).values()]
}

function inventoryStyle(layer: Layer) {
  const color = inventoryColors[layer]
  return new Style({
    image: new RegularShape({
      points: 4,
      angle: Math.PI / 4,
      radius: 7,
      fill: new Fill({ color }),
      stroke: new Stroke({ color: "#fff", width: 1.5 })
    }),
    stroke: new Stroke({ color, width: 2 }),
    fill: new Fill({ color: color + "30" })
  })
}

export class InventoryLayers {
  private readonly group = new LayerGroup()
  private readonly layers = new Map<Layer, VectorLayer<VectorSource>>()
  private readonly records = new Map<Layer, Promise<InventoryFeature[]>>()

  constructor(
    private readonly region: InventoryGroup,
    settings: Settings,
    private readonly onLoading: (loading: boolean) => void
  ) {
    this.updateLayerVisibility(settings)
    this.opacityChanged(settings)
  }

  private createLayers() {
    const { region, onLoading } = this
    // Draw the points above the area polygons.
    for (const layer of Object.values(inventoryLayers[region]).reverse()) {
      const loadByExtent = layer === Layer.MipSites
      const coverage = inventoryExtents[layer]
      const source: VectorSource = new VectorSource({
        strategy: loadByExtent
          ? bbox
          : coverage
            ? (extent) => intersects(extent, coverage) ? [coverage] : []
            : undefined,
        loader: async (extent) => {
          try {
            const records = loadByExtent
              ? await fetchInventory(layer, {
                  bbox: extent.join(",") + ",EPSG:3067"
                })
              : await this.load(layer)
            return format.readFeatures({
              type: "FeatureCollection",
              features: records
            })
          } catch (error) {
            source.removeLoadedExtent(extent)
            throw error
          }
        }
      })
      source.on("featuresloadstart", () => onLoading(true))
      source.on(["featuresloadend", "featuresloaderror"], () =>
        onLoading(false)
      )
      const vector = new VectorLayer({
        source,
        style: inventoryStyle(layer),
        extent: coverage,
        maxResolution: loadByExtent ? 12 : undefined
      })
      this.layers.set(layer, vector)
      this.group.getLayers().push(vector)
    }
  }

  private webMap?: Promise<Map<Layer, InventoryFeature[]>>

  private async fetchLayer(layer: Layer) {
    if (
      layer === Layer.PohjoisSavoModern ||
      layer === Layer.PohjoisSavoOrthodox
    ) {
      this.webMap ??= import("./pohjoisSavo")
        .then(({ fetchPohjoisSavo }) => fetchPohjoisSavo())
        .catch((error) => {
          this.webMap = undefined
          throw error
        })
      return (await this.webMap).get(layer) ?? []
    }
    if (layer === Layer.KainuuSites) {
      const [records, { addKainuuReport }] = await Promise.all([
        fetchInventory(layer, {}),
        import("./kainuuReport")
      ])
      for (const record of records) addKainuuReport(record)
      return records
    }
    if (this.region === "pohjoisKarjala") {
      const [records, { addPohjoisKarjalaReport }] = await Promise.all([
        fetchInventory(layer, {}),
        import("./pohjoisKarjalaReport")
      ])
      for (const record of records) addPohjoisKarjalaReport(record)
      return records
    }
    if (this.region === "etelaKarjala") {
      const [records, { addEtelaKarjalaReport }] = await Promise.all([
        fetchInventory(layer, {}),
        import("./etelaKarjalaReport")
      ])
      for (const record of records) addEtelaKarjalaReport(record)
      return records
    }
    if (this.region === "kymenlaakso") {
      const [records, { addKymenlaaksoReport }] = await Promise.all([
        fetchInventory(layer, {}),
        import("./kymenlaaksoReport")
      ])
      for (const record of records) addKymenlaaksoReport(record)
      return records
    }
    if (this.region === "pohjoisPohjanmaa") {
      const [records, { addPohjoisPohjanmaaReport }] = await Promise.all([
        fetchInventory(layer, {}),
        import("./pohjoisPohjanmaaReport")
      ])
      for (const record of records) addPohjoisPohjanmaaReport(record)
      return records
    }
    if (layer === Layer.UusimaaHeritageAreas) {
      const [records, { uusimaaReport }] = await Promise.all([
        fetchInventory(layer, {}),
        import("./uusimaaReport")
      ])
      for (const { properties } of records) {
        const report = uusimaaReport(properties.name)
        if (report) properties.reports = [report]
      }
      return records
    }
    if (this.region === "kantaHame") {
      const [records, { kantaHameReport }] = await Promise.all([
        fetchInventory(layer, {}),
        import("./kantaHameReport")
      ])
      for (const { properties } of records) {
        const report = kantaHameReport(properties.municipality, properties.name)
        if (report) properties.reports = [report]
      }
      return records
    }
    return fetchInventory(layer, {})
  }

  private load(layer: Layer) {
    const cached = this.records.get(layer)
    if (cached) return cached
    const request = this.fetchLayer(layer).catch((error) => {
      this.records.delete(layer)
      throw error
    })
    this.records.set(layer, request)
    return request
  }

  getLayer() {
    return this.group
  }

  updateLayerVisibility(settings: Settings) {
    const {
      enabled,
      selectedLayers
    }: { enabled: boolean; selectedLayers: Layer[] } = settings[this.region]
    const visible = enabled && selectedLayers.length > 0
    if (visible && !this.layers.size) this.createLayers()
    this.group.setVisible(visible)
    for (const [key, layer] of this.layers)
      layer.setVisible(selectedLayers.includes(key))
  }

  opacityChanged(settings: Settings) {
    this.group.setOpacity(settings[this.region].opacity)
  }

  identify(map: MapView, pixel: Pixel): InventoryFeature[] {
    if (!this.group.getVisible() || !this.group.getOpacity()) return []
    const layers = this.group.getLayers().getArray()
    return map
      .getFeaturesAtPixel(pixel, {
        hitTolerance: 12,
        layerFilter: (layer) => layers.includes(layer)
      })
      .filter((feature) => feature instanceof Feature)
      .map((feature) => format.writeFeatureObject(feature))
      .filter(isInventoryFeature)
      .map((feature) => ({ ...feature, models: [], maisemanMuisti: [] }))
  }

  async search(text: string, signal: AbortSignal) {
    if (!this.group.getVisible()) return []
    const query = text.trim().toLowerCase()
    const requests = [...this.layers]
      .filter(([, layer]) => layer.getVisible())
      .map(async ([key]) => {
        if (key === Layer.MipSites) {
          if (/[%_]/.test(query)) return []
          const pattern = query.replaceAll("'", "''")
          return fetchInventory(
            key,
            {
              cql_filter: `nimi ILIKE '%${pattern}%' OR kiinteistotunnus = '${pattern}'`,
              maxFeatures: "50"
            },
            signal
          )
        }
        const records = await this.load(key)
        return records
          .filter(
            (item) =>
              item.properties.name.toLowerCase().includes(query) ||
              item.properties.siteId?.toLowerCase() === query ||
              item.properties.building?.address?.toLowerCase().includes(query) ||
              ((this.region === "alandHeritage" ||
                this.region === "keskiPohjanmaa" ||
                this.region === "lappi" ||
                this.region === "kainuu" ||
                this.region === "pohjoisKarjala" ||
                this.region === "etelaKarjala" ||
                this.region === "kymenlaakso" ||
                this.region === "pohjoisPohjanmaa") &&
                [
                  item.properties.municipality,
                  item.properties.village,
                  item.properties.identifier
                ].some((value) => value?.toLowerCase().includes(query)))
          )
          .slice(0, 50)
      })
    const results = await Promise.allSettled(requests)
    return results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : []
    )
  }
}
