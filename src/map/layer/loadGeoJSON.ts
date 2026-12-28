import type { Feature, FeatureCollection } from "geojson"
import GeoJSON from "ol/format/GeoJSON"
import VectorSource from "ol/source/Vector"

// Reuse pending requests and successful loads,
// including empty collections, but allow another attempt after a failure.
export function createGeoJSONLoader<T extends Feature>(
  url: string,
  apply: (source: VectorSource, features: T[]) => void,
  onLoading?: (loading: boolean) => void
) {
  let request: Promise<void> | undefined

  async function load() {
    onLoading?.(true)
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data: FeatureCollection = await response.json()
    const source = new VectorSource({
      features: new GeoJSON().readFeatures(data)
    })
    apply(source, data.features as T[])
  }

  return () => {
    request ??= load()
      .catch((error) => {
        request = undefined
        console.error(`Failed to load ${url}`, error)
      })
      .finally(() => onLoading?.(false))
    return request
  }
}
