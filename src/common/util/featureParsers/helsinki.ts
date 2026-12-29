import type { TFunction } from "i18next"
import { HelsinkiFortificationLayer } from "../../layers.types"
import {
  isMaalinnoitusKohdeFeature,
  isMaalinnoitusRajausFeature,
  isMaalinnoitusYksikkoFeature
} from "../../maalinnoitusHelsinki.types"
import type { GeoJSONFeature } from "../../mapFeature.types"
import type { ParsedFeature } from "./types"

const typeName = (type: string) => (t: TFunction) =>
  `${t("data.featureType.maalinnoitus")}, ${t(`data.helsinki.featureType.${type}`)}`

export function parseHelsinki(
  feature: GeoJSONFeature
): ParsedFeature | undefined {
  if (isMaalinnoitusYksikkoFeature(feature)) {
    const { id, laji, lajinumero, yksikko } = feature.properties
    return {
      layer: HelsinkiFortificationLayer.Maalinnoitus_yksikot,
      registerId: String(id),
      uniqueId: String(id),
      typeName: typeName("yksikkö"),
      name: (t) => {
        const fallback = t(`data.helsinki.yksikkoLaji.${laji}`, {
          defaultValue: laji
        })
        return `${lajinumero} ${t(`data.helsinki.yksikko.${yksikko}`, { defaultValue: yksikko ?? fallback })}`.trim()
      }
    }
  }
  if (isMaalinnoitusKohdeFeature(feature)) {
    const { id, tukikohtanumero, kohdetyyppi } = feature.properties
    return {
      layer: HelsinkiFortificationLayer.Maalinnoitus_kohteet,
      registerId: String(id),
      uniqueId: String(id),
      typeName: typeName("kohde"),
      name: (t) =>
        `${tukikohtanumero} ${t(`data.helsinki.kohdetyyppi.${kohdetyyppi}`, { defaultValue: kohdetyyppi })}`
    }
  }
  if (isMaalinnoitusRajausFeature(feature)) {
    const { id, tukikohtanumero, lajinumero, rajaustyyppi } = feature.properties
    return {
      layer: HelsinkiFortificationLayer.Maalinnoitus_rajaukset,
      registerId: String(id),
      uniqueId: String(id),
      typeName: typeName("rajaus"),
      name: (t) =>
        `${lajinumero ?? tukikohtanumero} ${t(`data.helsinki.rajaustyyppi.${rajaustyyppi}`, { defaultValue: rajaustyyppi })}`
    }
  }
}
