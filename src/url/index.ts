import { isAnyOf } from "@reduxjs/toolkit"
import type { StartListening } from "../store"
import { actions } from "../store/settingsSlice"
import { initialSettings } from "../store/initialSettings"
import { updateSettingsToURL } from "./stringifyToURL"

export function registerURLListener(startListening: StartListening) {
  startListening({
    matcher: isAnyOf(
      actions.changeLanguage,
      actions.changeLayerOpacity,
      actions.selectVisibleLayers,
      actions.selectHelsinkiHistoricalMap,
      actions.enableHelsinkiHistoricalMap,
      actions.enableInventoryGroups,
      actions.enableLayerGroup,
      actions.selectTypes,
      actions.selectDatings,
      actions.moveMaannousuLayer,
      actions.showParishNames,
      actions.selectViabundusYear,
      actions.setLinkedFeature,
      actions.zoomChanged,
      actions.mapCenterChanged
    ),
    effect: async (_, api) => {
      // Avoid excessive hash updates while dragging the opacity slider.
      api.cancelActiveListeners()
      await api.delay(300)
      // Kytketään hash-muutoksen kuuntelija pois päältä
      // URLin päivityksen ajaksi.
      const onhashchange = window.onhashchange
      window.onhashchange = null

      updateSettingsToURL(initialSettings, api.getState())

      // Palautetaan kuuntelija asynkronisesti URLin päivityksen jälkeen
      window.setTimeout(() => {
        window.onhashchange = onhashchange
      }, 100)
    }
  })
}
