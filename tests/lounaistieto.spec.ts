import { expect, test } from "@playwright/test"
import type { Feature } from "geojson"
import {
  LounaistietoLayer,
  LounaistietoHistoricalMap
} from "../src/common/layers.types"
import { readLounaistietoFeature } from "../src/common/lounaistieto"
import { getFeatureIdentity } from "../src/common/util/featureParser"

const hit: Feature = {
  type: "Feature",
  id: "satakunta_kulttuuri_taajamat.1",
  geometry: { type: "MultiPoint", coordinates: [[223331, 6828532]] },
  properties: {
    kohde: null,
    aluenimi: "Porin silta",
    arvoluokka: " ",
    kohdekuvau: "A\vB"
  }
}

test("heritage hits retain separate identities and omit empty fields", () => {
  const [bridge, area] = [
    hit,
    { ...hit, id: "satakunta_kulttuuri_taajamat.2" }
  ].flatMap((item) =>
    readLounaistietoFeature(item, LounaistietoLayer.HeritageSettlements)
  )
  expect(getFeatureIdentity(bridge)).not.toEqual(getFeatureIdentity(area))
  expect(bridge.properties.name).toBe("Porin silta")
  expect(bridge.properties.description).toBe("A B")
  expect(bridge.properties.significance).toBeUndefined()
})

test("landscape history uses Swedish alternatives and excludes technical fields", () => {
  const [item] = readLounaistietoFeature(
    {
      ...hit,
      id: "maisemahistoria_alue_kooste.1",
      properties: {
        nimi: "0",
        preciserin: "Lill ängen",
        källkarto: "Finnby 1786",
        path: "internal"
      }
    },
    LounaistietoHistoricalMap.LandscapeHistory
  )
  expect(item.properties.name).toBe("Lill ängen")
  expect(item.properties.sourceMap).toBe("Finnby 1786")
  expect(item.properties).not.toHaveProperty("path")
})

test("links to the full inventory when the description reaches the DBF byte limit", () => {
  const [site] = readLounaistietoFeature(
    {
      ...hit,
      properties: { kohdeid: 609034, kohdekuvau: "ä".repeat(127) }
    },
    LounaistietoLayer.HeritageSettlements
  )
  expect(site.properties.yPakki).toEqual({
    url: "https://www.y-pakki.fi/to.aspx?id=4.201937",
    direct: true,
    excerpt: true
  })
})

test("uses the Y-Pakki search page if the inventory ID does not match", () => {
  const [site] = readLounaistietoFeature(
    { ...hit, properties: { kohdeid: 123, kohdekuvau: "Short description." } },
    LounaistietoLayer.HeritageSettlements
  )
  expect(site.properties.yPakki).toEqual({
    url: "https://www.y-pakki.fi/",
    direct: false,
    excerpt: false
  })
})
