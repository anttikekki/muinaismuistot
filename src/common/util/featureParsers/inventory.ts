import type { TFunction } from "i18next"
import { InventoryLayer } from "../../layers.types"
import {
  isLappiLayer,
  isPohjoisKarjalaLayer,
  isKymenlaaksoLayer,
  type InventoryFeature
} from "../../inventory"

// Åland combines Swedish terms in one field. Commas after a hyphen
// belong to a compound such as "odlings-, hag-, betesmark".
export function getInventoryType(
  t: TFunction,
  { aland, type, inventoryLayer }: InventoryFeature["properties"]
) {
  if (isLappiLayer(inventoryLayer) && type)
    return t(`data.lappiTypes.${type}`, type)
  if (inventoryLayer === InventoryLayer.KainuuSites && type)
    return t(`data.kainuuTypes.${type}`, type)
  if (isPohjoisKarjalaLayer(inventoryLayer) && type)
    return t(`data.pohjoisKarjalaTypes.${type}`, type)
  if (isKymenlaaksoLayer(inventoryLayer) && type)
    return t(`data.kymenlaaksoTypes.${type}`, type)
  if (inventoryLayer === InventoryLayer.PohjoisPohjanmaaAreas && type)
    return t(`data.pohjoisPohjanmaaTypes.${type}`, type)
  if (inventoryLayer === InventoryLayer.PaijatHameAreas && type)
    return t(`data.paijatHameTypes.${type}`, type)
  if (!aland || !type) return type
  const translated = type
    .replace(/\s+/g, " ")
    .replace(/Kulturlandskap\. /i, "Kulturlandskap, ")
    .split(/(?<!-),\s*/)
    .map((term) => {
      const key = term
        .toLowerCase()
        .replace("inkl.", "inklusive")
        .replace("bebvggelse", "bebyggelse")
        .replace("pästgård", "prästgård")
        .replace("lövångar", "lövängar")
        .replace("odlings-beteslandskap", "odlings-, beteslandskap")
      return t(`data.alandHeritageTypes.${key}`, term)
    })
    .join(", ")
  return translated.charAt(0).toUpperCase() + translated.slice(1)
}
