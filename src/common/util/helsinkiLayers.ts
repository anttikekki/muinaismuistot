import type { Settings } from "../../store/storeTypes"

export function hasVisibleHelsinkiLayers({
  enabled,
  historicalMapEnabled,
  selectedLayers
}: Settings["helsinki"]) {
  return enabled && (historicalMapEnabled || selectedLayers.length > 0)
}
