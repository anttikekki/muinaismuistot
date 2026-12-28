import type { TFunction } from "i18next"
import type { FeatureLayer, Language } from "../../layers.types"

export interface ParsedFeature {
  layer: FeatureLayer
  // Several geometries can represent the same registry entry.
  registerId: string
  uniqueId: string
  name: (t: TFunction) => string
  typeName: (t: TFunction) => string
  municipality?: string
  registerName?: string
  registerUrl?: (lang: Language) => string
}
