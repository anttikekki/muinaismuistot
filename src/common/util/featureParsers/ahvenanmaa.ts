import type { TFunction } from "i18next"
import type { AhvenanmaaFeature } from "../../ahvenanmaa.types"
import { AhvenanmaaLayer } from "../../layers.types"
import type { ParsedFeature } from "./types"
import { trim } from "./trim"

export function parseAhvenanmaa(feature: AhvenanmaaFeature): ParsedFeature {
  const layer = feature.layerName
  const uniqueId = String(feature.attributes.OBJECTID)
  if (feature.layerName === AhvenanmaaLayer.MaritimaFornminnen) {
    const { MfornID, Namn } = feature.attributes
    return {
      layer,
      uniqueId,
      registerId: MfornID,
      name: () => `${trim(MfornID)} ${trim(Namn)}`,
      typeName: (t) =>
        t(
          "data.featureType.Ahvenanmaan merellisen kulttuuriperintörekisterin kohde"
        )
    }
  }
  const { FornlämningsID, Namn, Kommun, typeAndDating } = feature.attributes
  return {
    layer,
    uniqueId,
    registerId: FornlämningsID,
    municipality: Kommun,
    name: (t) => {
      const types =
        typeAndDating?.map(({ Und_typ }) =>
          t(`data.ahvenanmaa.subType.${Und_typ}`, Und_typ ?? "")
        ) ?? []
      const suffix = [trim(Namn), ...types].filter(Boolean).join(", ")
      return `${trim(FornlämningsID)} ${suffix}`
    },
    typeName: (t) =>
      t("data.featureType.Ahvenanmaan muinaisjäännösrekisterin kohde")
  }
}
/**
 * @see https://www.kartor.ax/datasets/fornminnen-typ-och-datering
 * @see https://kartor.regeringen.ax/dokument/metadata/Fornminnen-Typ%20och%20datering%20kodade%20v%C3%A4rden.xlsx
 */
export const getAhvenanmaaForminnenTypeText = (
  t: TFunction,
  typeId: number | null
): string | undefined => {
  switch (typeId) {
    case 0:
      return t(`data.ahvenanmaa.type.Uppgifter saknas`) ?? undefined
    case 1:
      return t(`data.ahvenanmaa.type.Agrara lämningar`) ?? undefined
    case 2:
      return t(`data.ahvenanmaa.type.Bebyggelselämningar`) ?? undefined
    case 3:
      return t(`data.ahvenanmaa.type.Befästningsanläggningar`) ?? undefined
    case 4:
      return t(`data.ahvenanmaa.type.Boplatser`) ?? undefined
    case 5:
      return t(`data.ahvenanmaa.type.Gravar`) ?? undefined
    case 6:
      return (
        t(`data.ahvenanmaa.type.Industriell-/produktionsplatser`) ?? undefined
      )
    case 7:
      return t(`data.ahvenanmaa.type.Jakt och fångst`) ?? undefined
    case 8:
      return (
        t(`data.ahvenanmaa.type.Kommunikations-/maritima lämningar`) ??
        undefined
      )
    case 9:
      return t(`data.ahvenanmaa.type.Kult, offer och folktro`) ?? undefined
    case 10:
      return t(`data.ahvenanmaa.type.Ristningar och minnesmärken`) ?? undefined
    case 11:
      return t(`data.ahvenanmaa.type.Övriga lämningar`) ?? undefined
    default:
      return undefined
  }
}

/**
 * @see https://www.kartor.ax/datasets/fornminnen-typ-och-datering
 * @see https://kartor.regeringen.ax/dokument/metadata/Fornminnen-Typ%20och%20datering%20kodade%20v%C3%A4rden.xlsx
 */
export const getAhvenanmaaForminneDatingText = (
  t: TFunction,
  datingId: number | null
): string | undefined => {
  switch (datingId) {
    case 0:
      return t(`data.ahvenanmaa.dating.Förhistorisk tid`) ?? undefined
    case 1:
      return t(`data.ahvenanmaa.dating.Historisk tid`) ?? undefined
    case 2:
      return t(`data.ahvenanmaa.dating.Stenålder`) ?? undefined
    case 3:
      return t(`data.ahvenanmaa.dating.Bronsålder`) ?? undefined
    case 4:
      return t(`data.ahvenanmaa.dating.Järnålder`) ?? undefined
    case 5:
      return t(`data.ahvenanmaa.dating.Medeltid`) ?? undefined
    case 6:
      return t(`data.ahvenanmaa.dating.Sentid`) ?? undefined
    case 99:
      return t(`data.ahvenanmaa.dating.Uppgifter saknas`) ?? undefined
    default:
      return undefined
  }
}
