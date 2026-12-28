import { initializeMap } from "./map"
import { createStore } from "./store"
import { actions } from "./store/settingsSlice"
import { createUI } from "./ui"
import { registerURLListener } from "./url"
import { getSettingsFromURL } from "./url/parseURL"

const preloadedState = getSettingsFromURL()
const store = createStore(preloadedState)

initializeMap(store)
createUI(store)
registerURLListener(store.startListening)

// Päivitetään vain linkitetty kohde, kun käyttäjä muuttaa käsin hash-osaa URLista.
window.onhashchange = () => {
  const { linkedFeature } = getSettingsFromURL()
  store.dispatch(actions.setLinkedFeature(linkedFeature))
}
