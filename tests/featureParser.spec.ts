import { expect, test } from "@playwright/test"
import { createInstance } from "i18next"
import fi from "../src/common/translations/fi.json"
import sv from "../src/common/translations/sv.json"
import en from "../src/common/translations/en.json"
import {
  AhvenanmaaLayer,
  InventoryLayer,
  HelsinkiFortificationLayer,
  Language,
  MuseovirastoLayer,
  ViabundusLayer
} from "../src/common/layers.types"
import { readInventoryFeature } from "../src/common/inventory"
import type { MapFeature } from "../src/common/mapFeature.types"
import type { MuseovirastoFeature } from "../src/common/museovirasto.types"
import {
  getFeatureLayer,
  getFeatureLocation,
  getFeatureRegisterName,
  getLayerRegisterName,
  getFeatureMunicipality,
  getFeatureName,
  getFeatureRegisterID,
  getFeatureRegisterURL,
  getFeatureTypeName,
  getFeatureUniqueLayerID,
  splitMuinaisjaannosAjoitus,
  splitMuinaisjaannosAlatyyppi,
  splitMuinaisjaannosTyyppi
} from "../src/common/util/featureParser"

const i18n = createInstance()
test.beforeAll(async () => {
  await i18n.init({
    lng: "cimode",
    fallbackLng: false,
    resources: {
      fi: { translation: fi },
      sv: { translation: sv },
      en: { translation: en }
    }
  })
})

// Keep only the registry fields relevant to each test.
function point(id: string, properties: object): MapFeature {
  return {
    type: "Feature",
    id,
    geometry: { type: "Point", coordinates: [0, 0] },
    properties,
    models: [],
    maisemanMuisti: []
  } as MapFeature
}

test("all Museovirasto feature ID prefixes map to their own layers", () => {
  for (const layer of Object.values(MuseovirastoLayer)) {
    const prefix = layer.split(":")[1]
    const feature = point(`${prefix}.42`, {})
    expect(getFeatureLayer(feature)).toBe(layer)
    for (const language of ["fi", "sv", "en"]) {
      const t = i18n.getFixedT(language)
      const labels = [
        getFeatureTypeName(t, feature),
        getFeatureRegisterName(t, feature),
        getLayerRegisterName(t, layer)
      ]
      for (const label of labels) {
        expect(label, `${layer} (${language})`).toBeTruthy()
        expect(label, `${layer} (${language})`).not.toMatch(/^(data|details)\./)
      }
    }
  }
})

test("archaeological points distinguish register and object IDs and preserve compound terms", () => {
  const feature = point("muinaisjaannos_piste.42", {
    mjtunnus: 123,
    OBJECTID: 42,
    kohdenimi: "  Linna ",
    kunta: "Turku",
    tyyppi: "taide, muistomerkit, asuinpaikat",
    alatyyppi: "ei määritelty, rajamerkit, puu",
    ajoitus: "keskiaikainen, ei määritelty"
  }) as MuseovirastoFeature
  expect(getFeatureRegisterID(feature)).toBe("123")
  expect(getFeatureUniqueLayerID(feature)).toBe("42")
  expect(getFeatureName(i18n.t, feature)).toBe("Linna")
  expect(getFeatureMunicipality(feature)).toBe("Turku")
  expect(getFeatureRegisterURL(feature, Language.SV)).toContain(
    "rsv_kohde_det.aspx?KOHDE_ID=123"
  )
  expect(splitMuinaisjaannosTyyppi(feature)).toEqual([
    "taide, muistomerkit",
    "asuinpaikat"
  ])
  expect(splitMuinaisjaannosAlatyyppi(feature)).toEqual(["rajamerkit, puu"])
  expect(splitMuinaisjaannosAjoitus(feature)).toEqual(["keskiaikainen"])
})

test("VARK uses its own ID and both dating fields", () => {
  const feature = point("vark_alueet.5", {
    VARK_ID: 18,
    VARK_nimi: "Kylä",
    Ajoitus: "rautakautinen",
    Ajoitus2: "keskiaikainen"
  }) as MuseovirastoFeature
  expect(getFeatureRegisterID(feature)).toBe("18")
  expect(getFeatureUniqueLayerID(feature)).toBe("18")
  expect(splitMuinaisjaannosAjoitus(feature)).toEqual([
    "rautakautinen",
    "keskiaikainen"
  ])
})

test("RKY, protected buildings and world heritage use their own fields and links", () => {
  const rky = point("rky_viiva.5", {
    ID: 7,
    OBJECTID: 5,
    url: "https://www.rky.fi/r_kohde_det.aspx"
  })
  expect(getFeatureRegisterID(rky)).toBe("7")
  expect(getFeatureRegisterURL(rky, Language.SV)).toBe(
    "https://www.kulturmiljo.fi/rsv_kohde_det.aspx"
  )
  const building = point("suojellut_rakennukset_alue.9", {
    KOHDEID: 77,
    OBJECTID: 9
  })
  expect(getFeatureRegisterID(building)).toBe("77")
  expect(getFeatureUniqueLayerID(building)).toBe("9")
  const area = point("maailmanperinto_alue.6", {
    OBJECTID: 6,
    Nimi: "Rauma",
    URL: "https://example.org/#rauma"
  })
  expect(getFeatureName(i18n.t, area)).toBe("Rauma")
  expect(getFeatureRegisterURL(area, Language.SV)).toContain(
    "varldsarvet-i-finland#rauma"
  )
})

test("Ahvenanmaa uses ESRI attributes and omits Null names", () => {
  const feature = {
    layerName: AhvenanmaaLayer.Fornminnen,
    attributes: {
      FornlämningsID: "Su 12.27",
      OBJECTID: "1401",
      Kommun: "Sund",
      Namn: "Null",
      typeAndDating: [{ Und_typ: "grav" }]
    }
  } as MapFeature
  expect(getFeatureRegisterID(feature)).toBe("Su 12.27")
  expect(getFeatureUniqueLayerID(feature)).toBe("1401")
  expect(getFeatureMunicipality(feature)).toBe("Sund")
  expect(getFeatureName(i18n.t, feature)).toBe(
    "Su 12.27 data.ahvenanmaa.subType.grav"
  )
})

test("Helsinki, Viabundus and Maiseman muisti keep distinct identifiers", () => {
  const unit = point("Maalinnoitus_yksikot.1", { id: 20 })
  expect(getFeatureLayer(unit)).toBe(
    HelsinkiFortificationLayer.Maalinnoitus_yksikot
  )
  expect(getFeatureRegisterID(unit)).toBe("20")
  const town = point("1", { type: "townOutline", nodesid: 123, name: "Rauma" })
  expect(getFeatureLayer(town)).toBe(ViabundusLayer.Viabundus)
  expect(getFeatureRegisterID(town)).toBe("townOutline-123")
  const memory = point("2", {
    id: 42,
    number: 7,
    name: "Linna",
    registerName: "Vanha linna"
  })
  expect(getFeatureRegisterID(memory)).toBe("42")
  expect(getFeatureUniqueLayerID(memory)).toBe("7")
  expect(getFeatureName(i18n.t, memory)).toBe("Linna, Vanha linna")
})

test("Viabundus places prioritize towns over fairs and preserve zero IDs", () => {
  const town = point("1", {
    type: "place",
    id: 0,
    Is_Town: true,
    Is_Fair: true
  })
  expect(getFeatureRegisterID(town)).toBe("place-0")
  expect(getFeatureTypeName(i18n.t, town)).toBe(
    "data.viabundus.place.town, data.featureType.viabundus"
  )
  const road = point("2", { type: "road", id: 0, roadType: "winter" })
  expect(getFeatureRegisterID(road)).toBe("road-0")
  expect(getFeatureName(i18n.t, road)).toBe("data.viabundus.road.winter")
})

test("maritime sites use MfornID and do not invent municipality or registry links", () => {
  const wreck = {
    layerName: AhvenanmaaLayer.MaritimaFornminnen,
    attributes: { MfornID: "M1 Ha 445.1", OBJECTID: "234", Namn: "ROTTERDAM" }
  } as MapFeature
  expect(getFeatureName(i18n.t, wreck)).toBe("M1 Ha 445.1 ROTTERDAM")
  expect(getFeatureRegisterID(wreck)).toBe("M1 Ha 445.1")
  expect(getFeatureMunicipality(wreck)).toBeUndefined()
  expect(getFeatureRegisterURL(wreck, Language.FI)).toBeUndefined()
})

test("Helsinki map labels have a layer but no register identity", () => {
  const label = point("Maalinnoitus_karttatekstit.123", { id: 123 })
  expect(getFeatureLayer(label)).toBe(
    HelsinkiFortificationLayer.Maalinnoitus_karttatekstit
  )
  expect(() => getFeatureRegisterID(label)).toThrow("Tuntematon feature")
  expect(getFeatureName(i18n.t, label)).toBe("")
})

test("archaeological point labels include the primary type in the selected language", () => {
  const feature = point("muinaisjaannos_piste.42", {
    tyyppi: "asuinpaikat, hautapaikat"
  })
  expect(getFeatureTypeName(i18n.getFixedT("fi"), feature)).toBe(
    "Kiinteä muinaisjäännös, asuinpaikat"
  )
  expect(getFeatureTypeName(i18n.getFixedT("sv"), feature)).toBe(
    "Fast fornlämning, boplatser"
  )
  expect(getFeatureTypeName(i18n.getFixedT("en"), feature)).toBe(
    "Fixed ancient monument, settlement sites"
  )
})

test("unspecified is retained when it is the only classification and Null is ignored", () => {
  const feature = point("vark_pisteet.1", {
    Tyyppi: " Null ",
    Alatyyppi: "ei määritelty",
    Ajoitus: "ei määritelty",
    Ajoitus2: null
  }) as MuseovirastoFeature
  expect(splitMuinaisjaannosTyyppi(feature)).toEqual([])
  expect(splitMuinaisjaannosAlatyyppi(feature)).toEqual(["ei määritelty"])
  expect(splitMuinaisjaannosAjoitus(feature)).toEqual(["ei määritelty"])
  const area = point("muinaisjaannos_alue.1", {}) as MuseovirastoFeature
  expect(splitMuinaisjaannosAjoitus(area)).toEqual([])
})

test("legacy world heritage links retain the destination anchor in Finnish and Swedish", () => {
  const feature = point("maailmanperinto_piste.1", {
    nimi: "Vanha Rauma",
    url: "http://www.nba.fi/fi/ajankohtaista/kansainvalinen_toiminta/maailmanperintokohteet_suomessa#rauma"
  })
  expect(getFeatureName(i18n.t, feature)).toBe("Vanha Rauma")
  expect(getFeatureRegisterURL(feature, Language.FI)).toMatch(
    /^https:\/\/www\.museovirasto\.fi\/fi\/.*#rauma$/
  )
  expect(getFeatureRegisterURL(feature, Language.SV)).toMatch(
    /^https:\/\/www\.museovirasto\.fi\/sv\/.*#rauma$/
  )
})

test("Helsinki boundaries prefer the unit number and fall back to the base number", () => {
  const t = i18n.getFixedT("fi")
  const boundary = (lajinumero: string | null) =>
    point("Maalinnoitus_rajaukset.1", {
      lajinumero,
      tukikohtanumero: "XV",
      rajaustyyppi: "testirajaus"
    })
  expect(getFeatureName(t, boundary("XV:2"))).toBe("XV:2 testirajaus")
  expect(getFeatureName(t, boundary(null))).toBe("XV testirajaus")
  const site = point("Maalinnoitus_kohteet.2", {
    tukikohtanumero: "IV",
    kohdetyyppi: "testikohde"
  })
  expect(getFeatureName(t, site)).toBe("IV testikohde")
})

test("GeoJSON and Ahvenanmaa ESRI polygons give the same map location", () => {
  const rings: [number, number][][] = [
    [
      [10, 20],
      [10, 40],
      [50, 40],
      [50, 20],
      [10, 20]
    ]
  ]
  const polygon = {
    ...point("muinaisjaannos_alue.1", {}),
    geometry: { type: "Polygon", coordinates: rings }
  } as MapFeature
  const esri = {
    layerName: AhvenanmaaLayer.Fornminnen,
    attributes: {},
    geometryType: "esriGeometryPolygon",
    geometry: { rings }
  } as MapFeature
  expect(getFeatureLocation(polygon)).toEqual([30, 30])
  expect(getFeatureLocation(esri)).toEqual([30, 30])
  expect(getFeatureLocation(point("muinaisjaannos_piste.1", {}))).toEqual([
    0, 0
  ])
})

test("Åland heritage types follow the current language and keep compound terms intact", () => {
  const [feature] = readInventoryFeature(
    {
      type: "Feature",
      id: 1,
      geometry: { type: "Polygon", coordinates: [] },
      properties: {
        By_: "Bartsgårda",
        Objektets_art: "By, odlings-, hag-, betesmark, väg"
      }
    },
    InventoryLayer.AlandEnvironments
  )
  const label = (lang: string) => getFeatureTypeName(i18n.getFixedT(lang), feature)
  expect(label("fi")).toContain("Kylä, viljely-, haka- ja laidunmaa, tie")
  expect(label("en")).toContain("Village, farmland, wood pasture and grazing land, road")
  expect(label("sv")).toContain("By, odlings-, hag-, betesmark, väg")
  feature.properties.type = "Bebvggelse, odlingslandskap,\nlövängar"
  expect(label("fi")).toContain("Asutus, viljelymaisema, lehdesniityt")
  feature.properties.type = "Kyrka, ny typ"
  expect(label("en")).toContain("Church, ny typ")
})
