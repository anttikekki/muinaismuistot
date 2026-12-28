import type fi from "../../translations/fi.json"
import { Language, MuseovirastoLayer } from "../../layers.types"
import type { GeoJSONFeature } from "../../mapFeature.types"
import {
  type MaailmanperintoAlueFeature,
  type MaailmanperintoPisteFeature,
  isMaailmanperintoAlueFeature,
  isMaailmanperintoPisteFeature,
  isMuinaisjaannosPisteFeature,
  isMuinaisjäännörekisteriFeature,
  isRKYAlueFeature,
  isRKYPisteFeature,
  isRKYViivaFeature,
  isSuojellutRakennuksetAlueFeature,
  isSuojellutRakennuksetPisteFeature,
  isVarkAlueFeature,
  isVarkPisteFeature
} from "../../museovirasto.types"
import { splitMuinaisjaannosTyyppi } from "./archaeology"
import type { ParsedFeature } from "./types"
import { trim } from "./trim"

// GeoJSON IDs use the local layer name without the WFS namespace.
const layersByPrefix = new Map(
  Object.values(MuseovirastoLayer).map((layer) => [layer.split(":")[1], layer])
)
const typeNames: Record<MuseovirastoLayer, keyof typeof fi.data.featureType> = {
  [MuseovirastoLayer.Muinaisjaannokset_piste]: "Kiinteä muinaisjäännös",
  [MuseovirastoLayer.Muinaisjaannokset_alue]: "Kiinteä muinaisjäännös (alue)",
  [MuseovirastoLayer.Muu_kulttuuriperintokohde_piste]:
    "Muu kulttuuriperintökohde",
  [MuseovirastoLayer.Muu_kulttuuriperintokohde_alue]:
    "Muu kulttuuriperintökohde (alue)",
  [MuseovirastoLayer.Suojellut_rakennukset_piste]: "Rakennusperintökohde",
  [MuseovirastoLayer.Suojellut_rakennukset_alue]: "Rakennusperintökohde",
  [MuseovirastoLayer.RKY_alue]: "Rakennettu kulttuuriympäristö",
  [MuseovirastoLayer.RKY_piste]: "Rakennettu kulttuuriympäristö",
  [MuseovirastoLayer.RKY_viiva]: "Rakennettu kulttuuriympäristö",
  [MuseovirastoLayer.Maailmanperinto_alue]: "Maailmanperintökohde",
  [MuseovirastoLayer.Maailmanperinto_piste]: "Maailmanperintökohde",
  [MuseovirastoLayer.VARK_pisteet]: "varkPiste",
  [MuseovirastoLayer.VARK_alueet]: "varkAlue",
  [MuseovirastoLayer.Löytöpaikka_piste]: "löytöpaikkaPiste",
  [MuseovirastoLayer.Löytöpaikka_alue]: "löytöpaikkaAlue",
  [MuseovirastoLayer.Muu_kohde_piste]: "muuKohdePiste",
  [MuseovirastoLayer.Muu_kohde_alue]: "muuKohdeAlue",
  [MuseovirastoLayer.Luonnonmuodostuma_piste]: "luonnonmuodostumaPiste",
  [MuseovirastoLayer.Luonnonmuodostuma_alue]: "luonnonmuodostumaAlue",
  [MuseovirastoLayer.Havaintokohde_piste]: "havaintokohdePiste",
  [MuseovirastoLayer.Havaintokohde_alue]: "havaintokohdeAlue",
  [MuseovirastoLayer.Mahdollinen_muinaisjäännös_piste]:
    "mahdollinenMuinaisjäännösPiste",
  [MuseovirastoLayer.Mahdollinen_muinaisjäännös_alue]:
    "mahdollinenMuinaisjäännösAlue",
  [MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösPiste]:
    "poistettuKiinteäMuijaisjäännösPiste",
  [MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösAlue]:
    "poistettuKiinteäMuijaisjäännösAlue",
  [MuseovirastoLayer.Alakohde_piste]: "alakohdePiste"
}

export function parseMuseovirasto(
  feature: GeoJSONFeature
): ParsedFeature | undefined {
  const id = String(feature.id)
  const separator = id.indexOf(".")
  if (separator < 0) return
  const layer = layersByPrefix.get(id.slice(0, separator))
  if (!layer) return

  const typeName: ParsedFeature["typeName"] = (t) =>
    t(`data.featureType.${typeNames[layer]}`)
  if (isMuinaisjäännörekisteriFeature(feature)) {
    const { kohdenimi, mjtunnus, OBJECTID, kunta } = feature.properties
    return {
      layer,
      registerId: String(mjtunnus),
      uniqueId: String(OBJECTID),
      municipality: kunta,
      name: () => trim(kohdenimi),
      typeName: (t) => {
        if (!isMuinaisjaannosPisteFeature(feature)) return typeName(t)
        const [type] = splitMuinaisjaannosTyyppi(feature)
        return [
          typeName(t),
          type && t(`data.museovirasto.type.${type}`, type),
          feature.maisemanMuisti.length > 0 &&
            t("data.featureType.Valtakunnallisesti merkittävä muinaisjäännös")
        ]
          .filter(Boolean)
          .join(", ")
      },
      registerName: "fromMuinaisjaannos",
      registerUrl: (lang) => getMuinaisjaannosRegisterUrl(mjtunnus, lang)
    }
  }
  if (
    isRKYAlueFeature(feature) ||
    isRKYPisteFeature(feature) ||
    isRKYViivaFeature(feature)
  ) {
    const { ID, OBJECTID, kohdenimi, url } = feature.properties
    return {
      layer,
      registerId: String(ID),
      uniqueId: String(OBJECTID),
      name: () => trim(kohdenimi),
      typeName,
      registerName: "fromRKY",
      registerUrl: (lang) =>
        lang === Language.SV
          ? url
              .replace("www.rky.fi", "www.kulturmiljo.fi")
              .replace("r_kohde_det.aspx", "rsv_kohde_det.aspx")
          : url
    }
  }
  if (
    isMaailmanperintoAlueFeature(feature) ||
    isMaailmanperintoPisteFeature(feature)
  ) {
    // World heritage sites have no separate registry ID.
    const registerId = String(feature.properties.OBJECTID)
    return {
      layer,
      registerId,
      uniqueId: registerId,
      name: () =>
        trim(
          isMaailmanperintoPisteFeature(feature)
            ? feature.properties.nimi
            : feature.properties.Nimi
        ),
      typeName,
      registerName: "fromMaailmanperinto",
      registerUrl: (lang) => getMaailmanperintoUrl(feature, lang)
    }
  }
  if (
    isSuojellutRakennuksetAlueFeature(feature) ||
    isSuojellutRakennuksetPisteFeature(feature)
  ) {
    const { KOHDEID, OBJECTID, kohdenimi } = feature.properties
    return {
      layer,
      registerId: String(KOHDEID),
      uniqueId: String(OBJECTID),
      name: () => trim(kohdenimi),
      typeName,
      registerName: "fromRakennusperintö",
      registerUrl: () =>
        `https://www.kyppi.fi/palveluikkuna/rapea/read/asp/r_kohde_det.aspx?KOHDE_ID=${KOHDEID}`
    }
  }
  if (isVarkAlueFeature(feature) || isVarkPisteFeature(feature)) {
    const { VARK_ID, VARK_nimi, Linkki } = feature.properties
    return {
      layer,
      registerId: String(VARK_ID),
      uniqueId: String(VARK_ID),
      name: () => trim(VARK_nimi),
      typeName,
      registerName: "fromVark",
      registerUrl: () => Linkki
    }
  }
}
const getMaailmanperintoUrl = (
  feature: MaailmanperintoPisteFeature | MaailmanperintoAlueFeature,
  lang: Language
): string => {
  let url = isMaailmanperintoPisteFeature(feature)
    ? feature.properties.url
    : feature.properties.URL

  const hashStartIndex = url.indexOf("#")
  let hash = ""
  if (hashStartIndex !== -1) {
    hash = url.substring(hashStartIndex)
  }

  if (
    url.startsWith(
      "http://www.nba.fi/fi/ajankohtaista/kansainvalinen_toiminta/maailmanperintokohteet_suomessa"
    )
  ) {
    // Deprecated nba.fi url. Redirect to new page does not work. Create new working url.
    url =
      "https://www.museovirasto.fi/fi/tietoa-meista/kansainvalinen-toiminta/maailmanperintokohteet-suomessa" +
      hash
  }
  if (lang === Language.SV) {
    url =
      "https://www.museovirasto.fi/sv/om-oss/internationell-verksamhet/varldsarvet-i-finland" +
      hash
  }
  return url
}

export const getMuinaisjaannosRegisterUrl = (
  mjtunnus: string | number,
  lang: Language
): string => {
  let url = `https://www.kyppi.fi/palveluikkuna/mjreki/read/asp/r_kohde_det.aspx?KOHDE_ID=${mjtunnus}`
  if (lang === Language.SV) {
    url = url.replace("r_kohde_det.aspx", "rsv_kohde_det.aspx")
  }
  return url
}

export const getVARKRegisterUrl = (
  mjtunnus: string | number,
  lang: Language
): string => {
  let url = `https://www.kyppi.fi/palveluikkuna/VARKL/asp/v_kohde_det.aspx?KOHDE_ID=${mjtunnus}`
  if (lang === Language.SV) {
    url = url.replace("/v_kohde_det.aspx", "/sv_kohde_det.aspx")
  }
  return url
}
