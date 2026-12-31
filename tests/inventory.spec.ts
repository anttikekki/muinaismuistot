import { expect, test } from "@playwright/test"
import { kantaHameReport } from "../src/map/layer/kantaHameReport"
import { readInventoryFeature } from "../src/common/inventory"
import { InventoryLayer as Layer } from "../src/common/layers.types"

test("Regional reports keep page numbers and accept only trusted PDF links", () => {
  const feature: import("geojson").Feature = {
    type: "Feature",
    id: 8,
    geometry: { type: "Polygon", coordinates: [] },
    properties: {
      kohteenNimi: "Kovjoen asema",
      objektsNamn: "Kovjoki station",
      kohdeTunnus: "m15004pi0008",
      linkki: "https://www.obotnia.fi/assets/report.pdf.pdf#page=8"
    }
  }
  const [record] = readInventoryFeature(feature, Layer.PohjanmaaAreas)
  expect(record.properties).not.toHaveProperty("sourceUrl")
  expect(record.properties).toMatchObject({
    name: "Kovjoen asema / Kovjoki station",
    siteId: "m15004pi0008",
    reports: ["https://www.obotnia.fi/assets/report.pdf#page=8"]
  })
  const report =
    "https://maakuntakaava2040.pirkanmaa.fi/sites/default/files/raku_27052016.pdf#page=118"
  for (const url of [
    report,
    "https://example.org/report.pdf",
    "javascript:alert(1)"
  ]) {
    const [area] = readInventoryFeature(
      {
        ...feature,
        properties: {
          NIMI: "Kajantilan kylän ympäristö",
          KUNTA: "Pälkäne",
          Kuvaus: url
        }
      },
      Layer.PirkanmaaAreas
    )
    expect(area.properties).not.toHaveProperty("sourceUrl")
    expect(area.properties.reports).toEqual(url === report ? [report] : [])
  }
})

test("Kanta-Häme links only to matching municipal descriptions in the report", () => {
  expect(kantaHameReport("Hämeenlinna", "Alastalo, Sappee, Hauho")).toMatch(
    /\.pdf#page=61$/
  )
  expect(kantaHameReport("Hämeenlinna", "Rukoushuone, Kasarmikatu 18")).toMatch(
    /\.pdf#page=47$/
  )
  expect(kantaHameReport("Hämeenlinna", "Hämeen Härkätie")).toMatch(
    /\.pdf#page=51$/
  )
  expect(kantaHameReport("Loppi", "Hämeen Härkätie")).toBeUndefined()
  expect(kantaHameReport("Hämeenlinna", "Hämeen linna")).toBeUndefined()
  expect(kantaHameReport(undefined, "Hämeen Härkätie")).toBeUndefined()
})
