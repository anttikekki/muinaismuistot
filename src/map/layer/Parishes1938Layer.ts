import Feature from "ol/Feature"
import MultiPolygon from "ol/geom/MultiPolygon"
import Point from "ol/geom/Point"
import VectorLayer from "ol/layer/Vector"
import type VectorSource from "ol/source/Vector"
import { Fill, Stroke, Style, Text } from "ol/style"
import type { Settings } from "../../store/storeTypes"
import { createGeoJSONLoader } from "./loadGeoJSON"

const url =
  "https://paituli.csc.fi/geoserver/paituli/ows?service=WFS&version=1.1.0&request=GetFeature&typeName=paituli:kotus_pitajat&outputFormat=application/json&srsName=EPSG:3067"

// Paituli returns separate records for names sharing the same boundary.
export function prepareParishes(source: VectorSource) {
  const areas = new Map<
    string,
    { geometry: MultiPolygon; names: Set<string> }
  >()
  for (const feature of source.getFeatures()) {
    const geometry = feature.getGeometry()
    if (!(geometry instanceof MultiPolygon)) continue
    const key = JSON.stringify(geometry.getCoordinates())
    let area = areas.get(key)
    if (!area) {
      area = { geometry, names: new Set() }
      areas.set(key, area)
    } else {
      source.removeFeature(feature)
    }
    const name = feature.get("NIMI")?.trim()
    if (name) area.names.add(name)
  }
  for (const { geometry, names } of areas.values()) {
    if (!names.size) continue
    // Use the widest interior segment so islands do not repeat the label.
    const [center] = geometry
      .getInteriorPoints()
      .getCoordinates()
      .sort((a, b) => b[2] - a[2])
    if (!center) continue
    const labels = [...names].map((name) =>
      name.replace(/ \(([^)]+)\)$/, (suffix, alias) =>
        names.has(alias) ? "" : suffix
      )
    )
    source.addFeature(
      new Feature({
        geometry: new Point(center.slice(0, 2)),
        label: [...new Set(labels)].join(" / ")
      })
    )
  }
}

const boundaries = [
  new Style({
    stroke: new Stroke({ color: "rgba(255,255,255,0.8)", width: 3.5 })
  }),
  new Style({ zIndex: 1, stroke: new Stroke({ color: "#683873", width: 1.6 }) })
]
const label = new Text({
  font: "600 13px sans-serif",
  fill: new Fill({ color: "#50245b" }),
  stroke: new Stroke({ color: "#fff", width: 3 }),
  padding: [2, 4, 2, 4]
})
const labelStyle = new Style({ text: label, zIndex: 2 })

export class Parishes1938Layer {
  private showNames = true
  private readonly layer = new VectorLayer({
    declutter: true,
    style: (feature, resolution) => {
      const name = feature.get("label")
      if (!name) return boundaries
      if (!this.showNames || resolution > 256) return
      label.setText(name)
      return labelStyle
    }
  })
  private readonly ensureLoaded: () => Promise<void>

  constructor(settings: Settings, onLoading: (loading: boolean) => void) {
    this.ensureLoaded = createGeoJSONLoader(
      url,
      (source) => {
        prepareParishes(source)
        this.layer.setSource(source)
      },
      onLoading
    )
    this.updateLayerVisibility(settings)
    this.opacityChanged(settings)
  }

  getLayer() {
    return this.layer
  }

  updateLayerVisibility({ parishes1938 }: Settings) {
    this.showNames = parishes1938.showNames
    this.layer.setVisible(parishes1938.enabled)
    this.layer.changed()
    if (parishes1938.enabled) void this.ensureLoaded()
  }

  opacityChanged({ parishes1938 }: Settings) {
    this.layer.setOpacity(parishes1938.opacity)
  }
}
