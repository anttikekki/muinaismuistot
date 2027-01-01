import { expect, test } from "@playwright/test"
import { kantaHameReport } from "../src/map/layer/kantaHameReport"
import { uusimaaReport } from "../src/map/layer/uusimaaReport"
import { readLappiFeatures } from "../src/map/layer/lappiReport"
import { readKeskiPohjanmaaFeature } from "../src/map/layer/keskiPohjanmaaReport"
import { addKainuuReport } from "../src/map/layer/kainuuReport"
import { addPohjoisKarjalaReport } from "../src/map/layer/pohjoisKarjalaReport"
import { addEtelaKarjalaReport } from "../src/map/layer/etelaKarjalaReport"
import { addKymenlaaksoReport } from "../src/map/layer/kymenlaaksoReport"
import { addPohjoisPohjanmaaReport } from "../src/map/layer/pohjoisPohjanmaaReport"
import { paijatHameCard } from "../src/common/paijatHameCard"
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

test("Åland distinguishes identical inventory codes and preserves Swedish descriptions", () => {
  const read = (
    id: number,
    properties: Record<string, unknown>,
    layer = Layer.AlandEnvironments
  ) =>
    readInventoryFeature(
      {
        type: "Feature",
        id,
        geometry: { type: "Polygon", coordinates: [] },
        properties
      },
      layer
    )[0]
  const village = read(1, {
    Kommun: "Finström",
    By_: "Bartsgårda",
    KmID: "Fi 2.1",
    InveteringsAr: 1980,
    Beskrivning: "Villa<br>Uthus",
    Värdering: "Välbevarad"
  })
  expect(village.properties).toMatchObject({
    name: "Bartsgårda",
    municipality: "Finström",
    siteId: "Fi 2.1",
    aland: {
      inventoryYear: "1980",
      description: "Villa\nUthus",
      assessment: "Välbevarad"
    }
  })
  expect(read(2, { KmID: "Fi 2.1" }).id).not.toBe(village.id)
  expect(read(151, { KmID: "Fö 4.1" }).properties.name).toBe("Fö 4.1")
  const church = read(
    1,
    {
      Kommun: 35,
      Benamning: "S:t Jakobs kapell",
      Skyddsform: "Kyrkolagen",
      SkyddetsOmfattning: "Exteriör",
      SkyddadDatum: "28.02.2005"
    },
    Layer.AlandChurches
  )
  expect(church.id).not.toBe(village.id)
  expect(church.properties).toMatchObject({
    name: "S:t Jakobs kapell",
    municipality: "Brändö",
    aland: {
      protectionType: "Kyrkolagen",
      protectionScope: "Exteriör",
      protectionDate: "28.02.2005"
    }
  })
})

test("Uusimaa keeps descriptions, optional hectares and matching PDF pages", () => {
  const name = "Russarön majakka ja linnoituslaitteet"
  for (const area of [145.92079583367897, null]) {
    const [record] = readInventoryFeature(
      {
        type: "Feature",
        id: 1,
        geometry: { type: "Polygon", coordinates: [] },
        properties: {
          Nimi: name,
          Kunta: "Hanko",
          Kuvaus: "Majakka ja merilinnoitteita.",
          Perustelut: "Merenkulun historia.",
          Pinta_ala_ha: area
        }
      },
      Layer.UusimaaHeritageAreas
    )
    expect(record.properties).toMatchObject({
      name,
      municipality: "Hanko",
      summary: "Majakka ja merilinnoitteita.",
      rationale: "Merenkulun historia.",
      areaHa: area ?? undefined,
      reports: []
    })
  }
  expect(uusimaaReport(name)).toMatch(/\.pdf#page=51$/)
  expect(uusimaaReport("I maailmansodan linnoitteet - Katajaluoto")).toMatch(
    /\.pdf#page=102$/
  )
  expect(uusimaaReport("Helsingin edustan merimaisema")).toBeUndefined()
})

test("Päijät-Häme uses the survey ID for cards and cleans municipality suffixes", () => {
  const [record] = readInventoryFeature(
    {
      type: "Feature",
      id: 700,
      geometry: { type: "Polygon", coordinates: [] },
      properties: {
        ALUE_NIMI: "Veljeskylän asuinalue",
        ALUE_ID: 33,
        SIJAINTI: "Heinola1",
        ALUETYYPPI: "asuinalue"
      }
    },
    Layer.PaijatHameAreas
  )
  expect(record.properties).toMatchObject({
    name: "Veljeskylän asuinalue",
    municipality: "Heinola",
    type: "asuinalue",
    siteId: "33",
    card: expect.stringMatching(/Heinola\.pdf#page=23$/)
  })
  const cards = Array.from({ length: 210 }, (_, i) => paijatHameCard(i + 1))
  expect(cards).not.toContain(undefined)
  expect(new Set(cards).size).toBe(210)
  expect(paijatHameCard(56)).toMatch(/Hollola\.pdf#page=30$/)
  expect(paijatHameCard(175)).toMatch(/Orimattila\.pdf#page=52$/)
  expect(paijatHameCard(211)).toBeUndefined()
})

test("North Ostrobothnia matches surveyed areas by ID and name", () => {
  const [area] = readInventoryFeature(
    {
      type: "Feature",
      id: 1,
      geometry: { type: "Polygon", coordinates: [] },
      properties: { ALUENIMI: "Tavastkenkä", ID: 20114, Shape__Area: 15335054 }
    },
    Layer.PohjoisPohjanmaaAreas
  )
  addPohjoisPohjanmaaReport(area)
  expect(area.properties).toMatchObject({
    municipality: "Pyhäntä",
    village: "Tavastkenkä",
    type: "agraarimaisema",
    areaHa: 1533.5054,
    significance: "maakunnallisesti arvokas",
    reports: [expect.stringMatching(/4053\.pdf#page=5$/)]
  })
  const changed = {
    ...area,
    properties: { ...area.properties, name: "Uusi alue", reports: [] }
  }
  addPohjoisPohjanmaaReport(changed)
  expect(changed.properties.reports).toEqual([])
})

test("North Ostrobothnia road sections must match the surveyed stretch", () => {
  for (const length of [4952.27, 8520]) {
    const [route] = readInventoryFeature(
      {
        type: "Feature",
        id: 1,
        geometry: { type: "LineString", coordinates: [] },
        properties: { NIMI: "Saviselkä - Piippola mus", Shape__Length: length }
      },
      Layer.PohjoisPohjanmaaRoutes
    )
    addPohjoisPohjanmaaReport(route)
    expect(route.properties.name).toBe("Saviselkä–Piippola-museotie")
    expect(route.properties.lengthM).toBe(length)
    if (length === 4952.27) {
      expect(route.properties.municipality).toBe("Kärsämäki")
      expect(route.properties.reports?.[0]).toMatch(/3524\.pdf#page=112$/)
    } else expect(route.properties.reports).toBeUndefined()
  }
})

test("Kymenlaakso separates themes from prose and identifies both parsonages", () => {
  for (const [id, municipality, page] of [
    [147, "Hamina", 106],
    [152, "Kotka", 103]
  ] as const) {
    const [site] = readInventoryFeature(
      {
        type: "Feature",
        id,
        geometry: { type: "Point", coordinates: [0, 0] },
        properties: {
          kaavaMerkL: "ma/km",
          kohteenNimi: "Kappalaisen pappila\n",
          kuvaus: "Uskonnolliset kohteet: Pappila: päärakennus ja pihapiiri."
        }
      },
      Layer.KymenlaaksoSites
    )
    addKymenlaaksoReport(site)
    expect(site.properties).toMatchObject({
      name: "Kappalaisen pappila",
      type: "Uskonnolliset kohteet",
      summary: "Pappila: päärakennus ja pihapiiri.",
      municipality,
      reportPage: page
    })
    expect(site.properties.reports?.[0]).toContain("#page=" + page)
  }
})

test("Kymenlaakso excludes unrelated plan entries and avoids uncertain links", () => {
  const feature: import("geojson").Feature = {
    type: "Feature",
    id: 1,
    geometry: { type: "Polygon", coordinates: [] },
    properties: {
      kaavaMerkL: "ma/km",
      kohteenNimi: "Paalasenmäki-Kotkantie",
      kuvaus: "Kuvaus: vanha puukaupunki."
    }
  }
  const [area] = readInventoryFeature(feature, Layer.KymenlaaksoAreas)
  addKymenlaaksoReport(area)
  expect(area.properties.summary).toBe("Kuvaus: vanha puukaupunki.")
  expect(area.properties.type).toBeUndefined()
  expect(area.properties.reports).toBeUndefined()
  const other = {
    ...feature,
    properties: { ...feature.properties, kaavaMerkL: "ma/kv" }
  }
  expect(readInventoryFeature(other, Layer.KymenlaaksoAreas)).toEqual([])
})

test("South Karelia limits plan features to regional heritage and trusted register links", () => {
  const card =
    "https://www.kyppi.fi/palveluikkuna/rapea/read/asp/r_kohde_det.aspx?KOHDE_ID=201511"
  const feature: import("geojson").Feature = {
    type: "Feature",
    id: 43,
    geometry: { type: "Point", coordinates: [536147, 6785463] },
    properties: {
      kaavaMerkL: "mky",
      kohteenNimi: "Olkkolan kartano",
      kohdeTunnus: "m09004pi43",
      Lisatieto: card
    }
  }
  const [site] = readInventoryFeature(feature, Layer.EtelaKarjalaSites)
  addEtelaKarjalaReport(site)
  expect(site.properties).toMatchObject({
    municipality: "Savitaipale",
    siteId: "m09004pi43",
    reports: [expect.stringMatching(/Osa-5B_.*\.pdf#page=10$/)],
    card
  })
  const [untrusted] = readInventoryFeature(
    {
      ...feature,
      properties: { ...feature.properties, Lisatieto: "https://example.com/" }
    },
    Layer.EtelaKarjalaSites
  )
  expect(untrusted.properties.card).toBeUndefined()
  expect(
    readInventoryFeature(
      { ...feature, properties: { ...feature.properties, kaavaMerkL: "vky" } },
      Layer.EtelaKarjalaSites
    )
  ).toEqual([])
})

test("South Karelia preserves area and route measurements without guessing reports", () => {
  const [area] = readInventoryFeature(
    {
      type: "Feature",
      id: 3248,
      geometry: { type: "Polygon", coordinates: [] },
      properties: {
        kaavaMerkL: "mky",
        kohteenNimi: "Tykin alue ja Armilan koulukeskus",
        Shape__Area: 179270
      }
    },
    Layer.EtelaKarjalaAreas
  )
  addEtelaKarjalaReport(area)
  expect(area.properties.areaHa).toBe(17.927)
  expect(area.properties.reports?.[0]).toMatch(/Osa-5A_.*\.pdf#page=5$/)
  const [road] = readInventoryFeature(
    {
      type: "Feature",
      id: 2554,
      geometry: { type: "LineString", coordinates: [] },
      properties: {
        kaavaMerkL: "mky",
        kohteenNimi: "Miettiläntie",
        Shape__Length: 13555
      }
    },
    Layer.EtelaKarjalaRoutes
  )
  addEtelaKarjalaReport(road)
  expect(road.properties.lengthM).toBe(13555)
  expect(road.properties.municipality).toBe("Rautjärvi")
  expect(road.properties.reports).toBeUndefined()
})

test("North Karelia matches regional cards by plan ID and original name", () => {
  function site(kohteenNim: string, kaavaMerkL = "ma/km") {
    return readInventoryFeature(
      {
        type: "Feature",
        id: 1,
        geometry: { type: "Point", coordinates: [0, 0] },
        properties: { kaavaMerkL, kohteenNim, kohdeTunnu: "m11006pi1212" }
      },
      Layer.PohjoisKarjalaSites
    )
  }
  const name = "SOK:n vanha konttori- ja varastorakennus"
  const [record] = site(name + "_Joensuu")
  addPohjoisKarjalaReport(record)
  expect(record.properties).toMatchObject({
    name,
    municipality: "Joensuu",
    dating: "1937",
    type: "Myymälä- ja liikerakennukset",
    reports: [expect.stringMatching(/Kohdekortit-Joensuu\.pdf#page=3$/)]
  })
  const [changed] = site("Toinen kohde")
  addPohjoisKarjalaReport(changed)
  expect(changed.properties.reports).toBeUndefined()
  expect(site(name, "vky")).toEqual([])
})

test("North Karelia uses the separate Heinävesi appendix for Palokki", () => {
  const [area] = readInventoryFeature(
    {
      type: "Feature",
      id: 2,
      geometry: { type: "Polygon", coordinates: [] },
      properties: {
        kaavaMerkL: "ma/km",
        kohteenNim: "Palokin sahan alue ja koulu",
        kohdeTunnu: "m11007oa33",
        Shape__Area: 15000
      }
    },
    Layer.PohjoisKarjalaAreas
  )
  addPohjoisKarjalaReport(area)
  expect(area.properties).toMatchObject({
    municipality: "Heinävesi",
    areaHa: 1.5,
    reports: [expect.stringMatching(/Heinaveden-.*\.pdf#page=14$/)]
  })
})

test("Kainuu matches the 2018 survey only for known plan IDs and names", () => {
  function read(kohdeTunnus: string, kohteenNimi: string, kaavaMerkL: string) {
    return readInventoryFeature(
      {
        type: "Feature",
        id: "Pisteet.338",
        geometry: { type: "Point", coordinates: [571415, 7173111, 0] },
        properties: { kohdeTunnus, kohteenNimi, kaavaMerkL }
      },
      Layer.KainuuSites
    )
  }
  const name = "Kivio, metsanhoitajan virkatalo"
  const [site] = read("m18001pi337", name, "rh/m")
  addKainuuReport(site)
  expect(site.properties).toMatchObject({
    name: "Kiviö, metsänhoitajan virkatalo",
    municipality: "Hyrynsalmi",
    type: "Metsätalous",
    values: "H",
    reports: [expect.stringMatching(/_2018\.pdf#page=24$/)]
  })
  const [changed] = read("m18001pi337", "Uusi nimi", "rh/m")
  addKainuuReport(changed)
  expect(changed.properties.reports).toBeUndefined()
  const [extra] = read("m18005pi419", "Jonkerin kivi", "mkh")
  addKainuuReport(extra)
  expect(extra.properties.municipality).toBe("Kuhmo")
  expect(extra.properties.reports).toBeUndefined()
  expect(read("m18001pi337", name, "rh/v")).toEqual([])
})

test("Central Ostrobothnia checks plan IDs and locations before linking unnamed WFS features", () => {
  const area: import("geojson").Feature = {
    type: "Feature",
    geometry: { type: "MultiPolygon", coordinates: [] },
    bbox: [329588, 7035502, 341300, 7057300],
    properties: {
      kaavaTunnus: "m16004",
      kohdeTunnus: "m16004os50",
      kuvaus: "Maakunnallisesti tai seudullisesti arvokas maisema-alue",
      SHAPE_Area: 45600000
    }
  }
  const layer = Layer.KeskiPohjanmaaAreas
  const [record] = readKeskiPohjanmaaFeature(area, layer)
  expect(record.properties).toMatchObject({
    name: "Perhonjoen kulttuurimaisema",
    municipality: "Kaustinen, Veteli",
    areaHa: 4560,
    reports: [expect.stringMatching(/#page=48$/), expect.stringMatching(/#page=51$/)]
  })
  expect(readKeskiPohjanmaaFeature({ ...area, bbox: [0, 0, 1, 1] }, layer)).toEqual([])
  expect(readKeskiPohjanmaaFeature({
    ...area,
    properties: { ...area.properties, kuvaus: "Valtakunnallisesti arvokas maisema-alue" }
  }, layer)).toEqual([])
})

test("Lapland keeps distinct sites at one point and checks the plan and designation", () => {
  function point(kohdeTunnus: string, kaavaMerkL: string, merkLisati: string): import("geojson").Feature {
    return {
      type: "Feature",
      geometry: { type: "Point", coordinates: [519379, 7399719] },
      properties: {
        kaavanNimi: "Rovaniemen ja Itä-Lapin maakuntakaava",
        kohdeTunnus,
        kaavaMerkL,
        merkLisati
      }
    }
  }
  const sites = readLappiFeatures([
    point("m19012pi573", "SR1", "3121"),
    point("m19012pi900", "SR", "3167"),
    point("m19012pi900", "SR", "3168"),
    point("m19007pi30", "SR", "3080"),
    point("m19012pi936", "ma", "5785")
  ], Layer.LappiSites)
  expect(sites.map(s => s.properties.name)).toEqual([
    "Kemijärven kirkon tapuli",
    "Kemijärven kirkko",
    "Rovaniemi · ma 5785"
  ])
  expect(sites[0].properties.reports?.[0]).toMatch(/Aluekuvaukset\.pdf#page=122$/)
  expect(sites[2].properties.reports).toEqual([])
})

test("Lapland collapses only repeated area geometries for the same designation", () => {
  function area(kohdeTunnus: string, x: number): import("geojson").Feature {
    return {
      type: "Feature",
      geometry: {
        type: "MultiPolygon",
        coordinates: [[[[x, 0], [x, 1], [x + 1, 0], [x, 0]]]]
      },
      properties: {
        kaavanNimi: "Rovaniemen ja Itä-Lapin maakuntakaava",
        kohdeTunnus,
        kaavaMerkL: "ma",
        merkLisati: "5935",
        SHAPE_Area: 12500
      }
    }
  }
  const areas = readLappiFeatures([
    area("m19012os1103", 1),
    area("m19012os1104", 1),
    area("m19012os1105", 2)
  ], Layer.LappiAreas)
  expect(areas).toHaveLength(2)
  expect(areas[0].properties).toMatchObject({
    name: "Riutukan uittotukikohta",
    municipality: "Salla",
    areaHa: 1.25
  })
})

test("Pirkanmaa core areas retain the landscape and verified survey pages", () => {
  function read(Kunta: string, Kulttuurimaiseman_nimi: string, Kuvaus?: string) {
    return readInventoryFeature({
      type: "Feature",
      id: 1,
      geometry: { type: "Polygon", coordinates: [] },
      properties: { Kunta, Kulttuurimaiseman_nimi, Kuvaus, Ydinkohde: " ", Shape__Area: 12500 }
    }, Layer.PirkanmaaCoreAreas)[0].properties
  }
  expect(read("Urjala", "Tarpianjoen km")).toMatchObject({
    name: "Tarpianjoen kulttuurimaisema",
    areaHa: 1.25,
    reports: ["https://maakuntakaava2040.pirkanmaa.fi/sites/default/files/B_osa_Akaa_0.pdf#page=15"],
    reportPage: 15
  })
  expect(read("Lempäälä", "Perälän-Tanhuanpäänvainion km").reportPage).toBe(17)
  expect(read("Urjala", "Kokon km", "https://maakuntakaava2040.pirkanmaa.fi/sites/default/files/Urjala_Valkeakoski_0.pdff#page=9").reports)
    .toEqual(["https://maakuntakaava2040.pirkanmaa.fi/sites/default/files/Urjala_Valkeakoski_0.pdf#page=9"])
  expect(read("Urjala", "Kokon km", "https://example.com/report.pdf").reports).toEqual([])
})
