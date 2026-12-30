import { useState } from "react"
import {
  LayerGroup,
  satakuntaLayers,
  type SatakuntaLayer
} from "../../../common/layers.types"
import { initialSettings } from "../../../store/initialSettings"
import { useAppDispatch, useAppSelector } from "../../../store/hooks"
import { actions } from "../../../store/settingsSlice"

// Two pairs of rows share a map layer and URL selection. Remember the
// hidden half while the other half is still visible.
function useSubset<T>(
  enabled: boolean,
  selected: T[],
  defaults: T[],
  save: (layers: T[]) => void
) {
  const [previous, setPrevious] = useState(
    selected.length ? selected : defaults
  )
  const active = enabled && selected.length > 0
  function onChange(next: boolean) {
    if (!next) setPrevious(selected)
    save(next ? previous : [])
  }
  return {
    enabled: active,
    onChange,
    selectedLayers: active ? selected : previous
  }
}

const roads: SatakuntaLayer[] = [
  satakuntaLayers.Roads,
  satakuntaLayers.Shoreline
]
const buildings = Object.values(satakuntaLayers).filter(
  (layer) => !roads.includes(layer)
)

export function useSplitLayers() {
  const dispatch = useAppDispatch()
  const helsinki = useAppSelector((s) => s.helsinki)
  const satakunta = useAppSelector((s) => s.satakuntaHeritage)

  function setEnabled(
    layerGroup: LayerGroup,
    current: boolean,
    enabled: boolean
  ) {
    if (current !== enabled)
      dispatch(actions.enableLayerGroup({ layerGroup, enabled }))
  }

  const mapsEnabled = helsinki.enabled && helsinki.historicalMapEnabled
  const fortifications = useSubset(
    helsinki.enabled,
    helsinki.selectedLayers,
    initialSettings.helsinki.selectedLayers,
    (layers) => {
      const layerGroup = LayerGroup.Helsinki
      if (!helsinki.enabled)
        dispatch(actions.enableHelsinkiHistoricalMap(false))
      if (mapsEnabled || layers.length)
        dispatch(actions.selectVisibleLayers({ layerGroup, layers }))
      setEnabled(layerGroup, helsinki.enabled, mapsEnabled || layers.length > 0)
    }
  )
  const maps = {
    enabled: mapsEnabled,
    onChange(enabled: boolean) {
      const layerGroup = LayerGroup.Helsinki
      if (!helsinki.enabled)
        dispatch(actions.selectVisibleLayers({ layerGroup, layers: [] }))
      dispatch(actions.enableHelsinkiHistoricalMap(enabled))
      setEnabled(
        layerGroup,
        helsinki.enabled,
        enabled || fortifications.enabled
      )
    }
  }

  const selected = satakunta.selectedLayers
  function update(other: SatakuntaLayer[], own: SatakuntaLayer[]) {
    const layerGroup = LayerGroup.SatakuntaHeritage
    const layers = satakunta.enabled ? [...other, ...own] : own
    if (layers.length)
      dispatch(actions.selectVisibleLayers({ layerGroup, layers }))
    setEnabled(layerGroup, satakunta.enabled, layers.length > 0)
  }
  const heritage = selected.filter((layer) => buildings.includes(layer))
  const overlays = selected.filter((layer) => roads.includes(layer))
  return {
    fortifications,
    maps,
    heritage: useSubset(satakunta.enabled, heritage, buildings, (layers) =>
      update(overlays, layers)
    ),
    overlays: useSubset(satakunta.enabled, overlays, roads, (layers) =>
      update(heritage, layers)
    )
  }
}

export interface SplitLayerProps<T> {
  enabled: boolean
  onChange: (enabled: boolean) => void
  selectedLayers: T[]
}
