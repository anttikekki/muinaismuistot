import type { FeatureCollection } from "geojson"
import type MapView from "ol/Map"
import type { Pixel } from "ol/pixel"
import Feature from "ol/Feature"
import GeoJSON from "ol/format/GeoJSON"
import LayerGroup from "ol/layer/Group"
import VectorLayer from "ol/layer/Vector"
import VectorSource from "ol/source/Vector"
import { bbox } from "ol/loadingstrategy"
import { Fill, Stroke, Style, RegularShape } from "ol/style"
import {
  isInventoryFeature,
  inventoryColors,
  readInventoryFeature,
  type InventoryFeature
} from "../../common/inventory"
import {
  inventoryLayers,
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
const names = {
  [Layer.MipSites]:
    "mip_julkaisut:Rakennetun ympäristön kohdeinventoinnit Varsinais-Suomessa kiinteisto",
  [Layer.MipAreas]: municipalLayers("alue"),
  [Layer.MipValueAreas]: municipalLayers("arvoalue"),
  [Layer.KioskiSites]: "RKY:Inventointipisteet_Keski_Suomi_points",
  [Layer.KioskiAreas]: "RKY:Inventointialueet_Keski_Suomi",
  [Layer.EskuSites]: "RKY:Inventointipisteet_Etela_Savo_points",
  [Layer.EskuAreas]: "RKY:Inventointialueet_Etela_Savo"
}
const format = new GeoJSON()

async function fetchInventory(
  layer: Layer,
  filter: Record<string, string>,
  signal?: AbortSignal
) {
  const host = names[layer].startsWith("mip_julkaisut:")
    ? "kartat-mip.turku.fi"
    : "geoserver.museovirasto.fi"
  const params = new URLSearchParams({
    service: "WFS",
    version: "1.0.0",
    request: "GetFeature",
    typeName: names[layer],
    outputFormat: "application/json",
    srsName: "EPSG:3067",
    ...filter
  })
  const timeout = AbortSignal.timeout(30000)
  const response = await fetch(`https://${host}/geoserver/ows?${params}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout
  })
  if (!response.ok) throw new Error(response.statusText)
  const data: FeatureCollection = await response.json()
  const records = data.features.flatMap((item) =>
    readInventoryFeature(item, layer)
  )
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
    onLoading: (loading: boolean) => void
  ) {
    // Draw the points above the area polygons.
    for (const layer of Object.values(inventoryLayers[region]).reverse()) {
      const loadByExtent = layer === Layer.MipSites
      const source: VectorSource = new VectorSource({
        strategy: loadByExtent ? bbox : undefined,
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
        extent:
          region === "mip" ? [155000, 6600000, 345000, 6820000] : undefined,
        maxResolution: loadByExtent ? 12 : undefined
      })
      this.layers.set(layer, vector)
      this.group.getLayers().push(vector)
    }
    this.updateLayerVisibility(settings)
    this.opacityChanged(settings)
  }

  private load(layer: Layer) {
    const cached = this.records.get(layer)
    if (cached) return cached
    const request = fetchInventory(layer, {}).catch((error) => {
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
    this.group.setVisible(enabled && selectedLayers.length > 0)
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
          .filter((item) => item.properties.name.toLowerCase().includes(query))
          .slice(0, 50)
      })
    const results = await Promise.allSettled(requests)
    return results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : []
    )
  }
}
