import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit"
import { rootReducer } from "./settingsSlice"
import type { Settings } from "./storeTypes"

export function createStore(preloadedState: Settings) {
  const listeners = createListenerMiddleware<Settings>()
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listeners.middleware)
  })
  return { ...store, startListening: listeners.startListening }
}

export type AppStore = ReturnType<typeof createStore>
export type AppDispatch = AppStore["dispatch"]
export type StartListening = AppStore["startListening"]
