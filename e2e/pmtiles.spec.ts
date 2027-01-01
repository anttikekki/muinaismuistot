import { expect, test, type Route } from "@playwright/test"
import {
  clickMapCenter,
  exportedFeature,
  openLinkedFeatureDetails,
  openSearch,
  permanentLink
} from "./map-test-helpers"

const vectorQuery = ""

test("PMTiles/D1 map, search, export, permanent link and identify", async ({ page }) => {
  const pmtilesResponse = page.waitForResponse((response) =>
    response.url().includes("/api/museovirasto/pmtiles") && response.status() === 206
  )
  await page.goto(`${vectorQuery}#center=385000%2C7200000&zoom=2`)
  await pmtilesResponse
  await expect(page.locator(".ol-viewport")).toBeVisible()

  const searchResponse = page.waitForResponse((response) =>
    response.url().includes("/api/museovirasto/search") && response.status() === 200
  )
  const detailsResponse = page.waitForResponse((response) =>
    response.url().includes("/api/museovirasto/features/by-register") && response.status() === 200
  )
  await openSearch(page, "turun")
  await Promise.all([searchResponse, detailsResponse])
  expect(await page.locator(".accordion-item").count()).toBeGreaterThan(50)

  const exported = await exportedFeature(page)
  expect(exported.geometry?.type).toBe("Polygon")
  expect(exported.geometry?.coordinates).toBeTruthy()

  const link = await permanentLink(page)
  await page.goto(link)
  const linkedResponse = page.waitForResponse((response) =>
    response.url().includes("/api/museovirasto/features/by-register") && response.status() === 200
  )
  await openLinkedFeatureDetails(page)
  await linkedResponse

  const clickTiles = page.waitForResponse((response) =>
    response.url().includes("/api/museovirasto/pmtiles") && response.status() === 206
  )
  await page.goto(`?mapClickTest=1#center=181688.6237%2C6712269.1593&zoom=14`)
  await clickTiles
  await expect(page.locator(".ol-viewport")).toBeVisible()
  await page.waitForTimeout(3_000)
  const identifyResponse = page.waitForResponse((response) =>
    response.url().includes("/api/museovirasto/features/batch") && response.status() === 200
  )
  await clickMapCenter(page)
  await identifyResponse
  await expect(page.locator(".accordion-item").first()).toBeVisible()
})

test("search and map click identify an archaeological point", async ({ page }) => {
  const registryId = "1000097130"
  const pointLayer = "rajapinta_suojellut:muinaisjaannos_piste"
  await page.goto(`${vectorQuery}#center=402431%2C6748200&zoom=12`)
  await openSearch(page, registryId)

  expect(await page.locator(".accordion-item").count()).toBe(1)
  expect((await exportedFeature(page)).properties).toEqual(expect.objectContaining({
    mjtunnus: 1000097130,
    tyyppi: expect.any(String),
    alatyyppi: expect.any(String),
    ajoitus: expect.any(String)
  }))
  const link = new URL(await permanentLink(page))
  const parameters = new URLSearchParams(link.hash.slice(1))
  expect(Number(parameters.get("x"))).toBeGreaterThan(50_000)
  expect(Number(parameters.get("x"))).toBeLessThan(800_000)
  expect(Number(parameters.get("y"))).toBeGreaterThan(6_500_000)
  expect(Number(parameters.get("y"))).toBeLessThan(7_800_000)
  expect(parameters.get("linkedFeatureLayer")).toBe(pointLayer)

  // Use the point's coordinates without opening a linked feature or enabling area layers.
  const mapParameters = new URLSearchParams({
    center: `${parameters.get("x")},${parameters.get("y")}`,
    zoom: "14",
    museovirastoLayer: pointLayer
  })
  await page.goto(`/#${mapParameters}`)
  await expect(page.locator(".ol-viewport")).toBeVisible()
  const pointDetails = page.locator(
    `.accordion-header a[href*="linkedFeatureId=${registryId}"]`
  )
  await expect(async () => {
    await clickMapCenter(page)
    await expect(pointDetails).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 30_000 })
})

test("GeoJSON export follows updated geometry for the same linked feature", async ({ page }) => {
  const logicalLayerId = "rajapinta_suojellut:muinaisjaannos_piste"
  const registryId = "123"
  const feature = {
    sourceLayer: "muinaisjaannokset_piste",
    featureId: "42",
    logicalLayerId,
    geometry: { type: "Point", coordinates: [400000, 6700000] },
    properties: { registryId, name: "Linna", municipality: "Turku", laji_key: "kiintea_muinaisjaannos" }
  }
  await page.route("**/api/museovirasto/features/by-register", route =>
    route.fulfill({ json: { features: [feature], missing: [] } })
  )
  const hash = new URLSearchParams({
    x: "400000", y: "6700000", linkedFeatureLayer: logicalLayerId,
    linkedFeatureId: registryId, linkedFeatureName: "Linna", ahvenanmaaEnabled: "false"
  })
  await page.goto(`/#${hash}`)
  await openLinkedFeatureDetails(page)
  expect((await exportedFeature(page)).geometry).toEqual(feature.geometry)

  // Keep the panel open and the React key unchanged while refreshing its data.
  feature.geometry.coordinates = [400050, 6700000]
  feature.properties.name = "Linnavuori"
  await openLinkedFeatureDetails(page)
  await expect(page.locator("a[download]").first()).toHaveAttribute("download", /Linnavuori/)
  await expect.poll(async () => (await exportedFeature(page)).geometry).toEqual(feature.geometry)
})

test("Viabundus shows local and general sources and translates town and fair descriptions", async ({ page }) => {
  // The data is a static asset. Other searchable sources are not needed here.
  await page.goto("/#lang=fi&viabundusEnabled=true&museovirastoEnabled=false&ahvenanmaaEnabled=false")
  await page.locator("#map-button-search button").click()
  await page.locator("form input[type=text]").fill("Rauma")
  const rauma = page.locator(".accordion-item").filter({
    has: page.getByRole("heading", { name: "Rauma", exact: true })
  })
  await expect(async () => {
    await page.locator("form button[type=submit]").click()
    await expect(rauma).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 30_000 })
  await rauma.locator(".accordion-button").click()

  const fair = (name: string) => rauma.getByRole("listitem").filter({ hasText: name })
  await expect(fair("Rauma winter fair:")).toContainText("Rauman kynttilänpäivän markkinat mainitaan 1585 ja 1598")
  await expect(fair("Rauma summer fair:")).toContainText("Rauman vuotuiseksi markkinapäiväksi kesällä vahvistettiin 1607 juhannus")
  await expect(rauma).toContainText("Rauman kaupungin perusti")
  const sources = rauma.locator("cite")
  await expect(sources.filter({ hasText: "Lähteenoja, Aina, Rauman kaupungin historia, 2" }).first()).toBeVisible()
  await expect(sources.filter({ hasText: "Diplomatarium Fennicum" }).first()).toBeVisible()

  await page.getByRole("button", { name: "FI", exact: true }).click()
  await page.getByText("in english (EN)", { exact: true }).click()
  await expect(rauma).toContainText("The town of Rauma was founded")
  await expect(fair("Rauma winter fair:")).toContainText("Rauma annual winter fair on Candlemas")
})

test("3D models open together without registry layers", async ({ page }) => {
  await page.route("https://sketchfab.com/**", route => route.fulfill({ body: "" }))
  const models = page.waitForResponse("**/3d/3d.json")
  await page.goto(
    "#center=240975%2C6820677&zoom=14&modelsEnabled=1&museovirastoEnabled=0&ahvenanmaaEnabled=0&maisemanMuistiEnabled=0&viabundusEnabled=0&helsinkiEnabled=0"
  )
  await models
  const panel = page.locator(".accordion-item").filter({ hasText: "Kotasaarensuo" })
  await expect(async () => {
    await clickMapCenter(page)
    await expect(panel).toBeVisible({ timeout: 2_000 })
  }).toPass({ timeout: 15_000 })
  await expect(panel.locator('iframe[src^="https://sketchfab.com/models/"][src$="/embed"]')).toHaveCount(3)
  await expect(panel.locator('a[href*="linkedFeatureId=1000031723"]')).toBeVisible()
})

test("layer visibility survives reload and resetting it clears the URL override", async ({ page }) => {
  await page.goto("/#lang=fi&museovirastoEnabled=false&ahvenanmaaEnabled=false")
  const settings = page.locator("#map-button-settings button")
  const models = page.getByRole("checkbox", { name: "Kulttuuriperintökohteiden 3D-mallit", exact: true })
  const culture = page.getByRole("button", { name: /Muinaisjäännökset ja kulttuuriperintö/ })
  await settings.click()
  await culture.click()
  await expect(models).toBeChecked()
  await models.uncheck()
  await expect(page).toHaveURL(/[&#]modelsEnabled=false(?:&|$)/)

  await page.reload()
  await settings.click()
  await culture.click()
  await expect(models).not.toBeChecked()
  await models.check()
  await expect(page).not.toHaveURL(/[&#]modelsEnabled=/)
})

test("search validates short input and updates translations when language changes", async ({ page }) => {
  await page.goto("/#lang=fi&museovirastoEnabled=false&ahvenanmaaEnabled=false")
  const search = page.locator("#map-button-search button")
  await search.click()
  await expect(page.getByRole("textbox")).toBeFocused()
  await page.getByRole("textbox").fill(" ab ")
  await page.getByRole("button", { name: "Hae", exact: true }).click()
  await expect(page.getByRole("alert")).toContainText("vähintään kolme merkkiä")

  await page.getByRole("button", { name: "FI", exact: true }).click()
  await page.getByText("på svenska (SV)", { exact: true }).click()
  await expect(page.getByRole("heading", { name: "Sök objekt" })).toBeVisible()
  await expect(page).toHaveURL(/[&#]lang=sv(?:&|$)/)
  await page.getByRole("textbox").press("Escape")
  await expect(page.getByRole("textbox")).toBeHidden()
  await search.click()
  await expect(page.getByRole("button", { name: "Sök", exact: true })).toBeVisible()
})

for (const path of ["/3d/", "/maisemanmuisti/"]) {
  test(`${path} sorts municipalities in both directions`, async ({ page }) => {
    await page.goto(path)
    const header = page.getByRole("button", { name: "Kunta", exact: true })
    const table = page.locator("table").filter({ has: header })
    const column = await header.evaluate(link => {
      const cell = link.closest("th")
      if (!cell) throw new Error("Missing municipality column")
      return cell.cellIndex + 1
    })
    const cells = table.locator(`tbody td:nth-child(${column})`)
    await expect(cells.first()).toBeVisible()
    const sorted = await cells.evaluateAll(items =>
      items.map(item => item.textContent ?? "").sort((a, b) => a.localeCompare(b))
    )
    expect(sorted[0]).not.toBe(sorted.at(-1))
    await header.click()
    await expect(cells).toHaveText(sorted)
    await expect(table.locator("th[aria-sort]")).toHaveAttribute("aria-sort", "ascending")
    await expect(header).toBeFocused()
    await header.click()
    await expect(cells).toHaveText(sorted.reverse())
    await expect(table.locator("th[aria-sort]")).toHaveAttribute("aria-sort", "descending")
  })
}

test("Maiseman muisti sorts book numbers numerically", async ({ page }) => {
  await page.goto("/maisemanmuisti/")
  const header = page.getByRole("button", { name: "Numero kirjassa" })
  const cells = page.locator("table").filter({ has: header }).locator("tbody td:first-child")
  await expect(cells.first()).toBeVisible()
  const sorted = (await cells.allTextContents()).sort((a, b) => Number(a) - Number(b))
  await header.press("Enter")
  await expect(cells).toHaveText(sorted)
  await header.press("Space")
  await expect(cells).toHaveText(sorted.reverse())
})

test("a new search cancels the previous request and keeps the latest results", async ({ page }) => {
  await page.goto("/#lang=fi&ahvenanmaaEnabled=false&viabundusEnabled=false")
  await page.locator("#map-button-search button").click()
  const input = page.getByRole("textbox")
  const submit = page.locator("form button[type=submit]")

  // Hold the first response until the second search has rendered its result.
  const first = Promise.withResolvers<Route>()
  await page.route("**/api/museovirasto/search?**", route => first.resolve(route), { times: 1 })
  await input.fill("Turku")
  await submit.click()
  const pending = await first.promise
  const cancelled = page.waitForEvent("requestfailed", request => request === pending.request())

  await input.fill("1000097130")
  await submit.click()
  const result = page.locator('.accordion-header a[href*="linkedFeatureId=1000097130"]')
  await expect(result).toBeVisible({ timeout: 30_000 })
  await pending.fulfill({ json: { results: [] } })
  expect((await cancelled).failure()?.errorText).toContain("ERR_ABORTED")
  await expect(result).toBeVisible()
  await expect(page.locator("#loading-animation")).toBeHidden()
})

test("Museovirasto group selection restores only its own layers without duplicates", async ({ page }) => {
  await page.goto("/#lang=fi")
  await page.locator("#map-button-settings button").click()
  const panel = page.locator(".layer-panel").filter({ hasText: "Museoviraston muinaisjäännökset ja kulttuuriperintökohteet" })
  await page.getByRole("button", { name: /Muinaisjäännökset ja kulttuuriperintö/ }).click()
  await panel.getByRole("button", { name: "Museoviraston muinaisjäännökset ja kulttuuriperintökohteet" }).click()
  await expect(panel.getByText(/^Museoviraston rekisterit sisältävät/)).toBeVisible()
  await expect(page.getByRole("button", { name: "Maiseman muisti (2001) – 205 merkittävää muinaisjäännöstä" })).toBeVisible()
  const worldHeritage = panel.getByRole("checkbox", { name: /Maailmanperintökohteet/ })
  const rky = panel.getByRole("checkbox", { name: /Valtakunnallisesti merkittävät rakennetut/ })

  // Both registers have an identically labelled area checkbox.
  await panel.getByText("Alue", { exact: true }).nth(1).click()
  await expect(worldHeritage).not.toBeChecked()
  await expect(rky).toBeChecked()
  await expect(page).toHaveURL(/[&#]museovirastoLayer=/)
  await worldHeritage.check()
  await expect(page).not.toHaveURL(/[&#]museovirastoLayer=/)
  await worldHeritage.uncheck()
  await expect(rky).toBeChecked()
  await expect(panel.getByRole("checkbox", { name: "Kohde", exact: true })).not.toBeChecked()
})

test("archaeological filters survive reload and respect the layer switch", async ({ page }) => {
  await page.goto("/#lang=fi")
  const settings = page.locator("#map-button-settings button")
  const panel = page.locator(".layer-panel").filter({ hasText: "Museoviraston muinaisjäännökset ja kulttuuriperintökohteet" })
  const type = panel.getByLabel("asuinpaikat", { exact: true })
  const dating = panel.getByLabel("kivikautinen", { exact: true })
  await settings.click()
  await page.getByRole("button", { name: /Muinaisjäännökset ja kulttuuriperintö/ }).click()
  await panel.getByRole("button", { name: "Museoviraston muinaisjäännökset ja kulttuuriperintökohteet" }).click()
  await type.uncheck()
  await dating.uncheck()
  await expect(page).toHaveURL(/muinaisjaannosTypes=/)
  await expect(page).toHaveURL(/muinaisjaannosDatings=/)

  await page.reload()
  await settings.click()
  await page.getByRole("button", { name: /Muinaisjäännökset ja kulttuuriperintö/ }).click()
  await panel.getByRole("button", { name: "Museoviraston muinaisjäännökset ja kulttuuriperintökohteet" }).click()
  await expect(type).not.toBeChecked()
  await expect(dating).not.toBeChecked()
  const toggle = panel.locator(".form-switch input")
  await toggle.uncheck()
  await expect(type).toBeDisabled()
  await expect(dating).toBeDisabled()
  await toggle.check()
  await panel.getByLabel("Tyyppi", { exact: true }).check()
  await panel.getByLabel("Ajoitus", { exact: true }).check()
  await expect(type).toBeChecked()
  await expect(dating).toBeChecked()
  await expect(page).not.toHaveURL(/muinaisjaannos(Types|Datings)=/)
})

test("Built heritage regions follow the selected language's alphabetical order", async ({ page }) => {
  for (const [lang, heading, order] of [
    ["fi", /^Rakennusperintö ja kulttuuriympäristöt/, "alandHeritage etelaKarjala etelaPohjanmaa esku kainuu kantaHame keskiPohjanmaa kioski kymenlaakso lappi pirkanmaa pohjanmaa pohjoisKarjala pohjoisPohjanmaa pohjoisSavo paijatHame heritage uusimaaHeritage mip"],
    ["sv", /^Byggnadsarv och kulturmiljöer/, "pirkanmaa mip kantaHame kainuu kymenlaakso lappi kioski keskiPohjanmaa pohjoisKarjala pohjoisSavo pohjoisPohjanmaa uusimaaHeritage paijatHame heritage etelaKarjala esku etelaPohjanmaa alandHeritage pohjanmaa"],
    ["en", /^Built heritage and cultural environments/, "alandHeritage kioski keskiPohjanmaa kainuu kantaHame kymenlaakso lappi pohjoisKarjala pohjoisPohjanmaa pohjoisSavo pohjanmaa paijatHame pirkanmaa heritage etelaKarjala etelaPohjanmaa esku mip uusimaaHeritage"]
  ] as const) {
    await page.goto(`/#lang=${lang}`)
    await page.reload()
    await page.locator("#map-button-settings button").click()
    await page.getByRole("button", { name: heading }).click()
    const switches = page.locator(".layer-panel-header input:visible")
    await expect(switches).toHaveCount(19)
    expect(await switches.evaluateAll(inputs => inputs.map(input => input.id)))
      .toEqual(order.split(" ").map(id => "switch-" + id))
  }
})

test("regional coats of arms fit narrow settings and open the dataset without enabling it", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.goto("/#lang=fi")
  await page.locator("#map-button-settings button").click()
  const arms = page.locator(".layer-panel-header img")
  await expect(arms).toHaveCount(0)
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  await expect(arms).toHaveCount(19)
  await expect.poll(() => arms.evaluateAll(images => images.every(image =>
    image instanceof HTMLImageElement && image.naturalWidth > 0 && image.alt === ""
  ))).toBe(true)
  expect(new Set(await arms.evaluateAll(images => images.map(image => image.getAttribute("src")))).size).toBe(19)
  const satakunta = page.getByRole("button", { name: "Satakunnan rakennusperintö", exact: true })
  await expect(satakunta.locator("img")).toHaveAttribute("src", "images/regions/satakunta.svg")
  await satakunta.locator("img").click()
  await expect(satakunta).toHaveAttribute("aria-expanded", "true")
  await expect(page.locator("#switch-heritage")).not.toBeChecked()
  const body = page.locator(".offcanvas-body")
  expect(await body.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
})

test("dataset headings expand independently of switches, one per topic", async ({ page }) => {
  await page.goto("/#lang=fi")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /Rakennusperintö/ }).click()
  const heading = page.getByRole("button", { name: "Varsinais-Suomen rakennusperintö" })
  const toggle = page.getByRole("checkbox", { name: "Varsinais-Suomen rakennusperintö" })
  const satakunta = page.getByRole("button", { name: "Satakunnan rakennusperintö" })
  const sites = page.getByLabel("Inventoidut kiinteistöt")
  await expect(heading).toHaveAttribute("aria-expanded", "false")
  await toggle.check()
  await expect(sites).toBeHidden()
  await heading.click()
  await expect(sites).toBeEnabled()
  await sites.uncheck()
  await expect(page.getByRole("button", { name: /^Rakennusperintö/ }).locator(".badge")).toHaveText("1/19")
  await toggle.uncheck()
  await expect(sites).toBeDisabled()
  await satakunta.click()
  await expect(sites).toBeHidden()
  await expect(satakunta).toHaveAttribute("aria-expanded", "true")
  const base = page.getByRole("button", { name: /^Pohjakartat/ })
  const background = page.getByRole("radio", { name: "Taustakartta", exact: true })
  await base.click()
  await expect(background).toBeVisible()
  await page.getByRole("button", { name: "Maanmittauslaitoksen pohjakartat" }).click()
  await expect(background).toBeHidden()
  await base.click()
  await base.click()
  await expect(background).toBeVisible()
  await expect(satakunta).toHaveAttribute("aria-expanded", "true")
  await satakunta.click()
  await expect(satakunta).toHaveAttribute("aria-expanded", "false")
  await page.getByRole("button", { name: /^Historiallinen asutus ja maankäyttö/ }).click()
  await page.getByRole("button", { name: "Uudenmaan maankäyttöanalyysi (Kuninkaan kartasto 1776–1805)" }).click()
  await expect(page.getByText(/Analyysi perustuu Kuninkaan kartastosta ja Kuninkaallisesta merikartastosta digitoituihin/)).toBeVisible()
})

test("settings topic counts follow independent map switches", async ({ page }) => {
  await page.goto("/#lang=fi")
  await page.locator("#map-button-settings button").click()
  const topics = page.locator(".offcanvas .accordion-header")
  await expect(topics).toHaveCount(6)
  const base = topics.filter({ hasText: "Pohjakartat" })
  const maps = topics.filter({ hasText: "Historialliset kartat ja ilmakuvat" })
  await base.getByRole("button").click()
  await maps.getByRole("button").click()
  await page.locator("#switch-MMLVanhatKartat").check()
  await page.locator("#switch-MMLPohjakartta").uncheck()
  await expect(maps.locator(".badge")).toHaveText("1/6")
  await expect(maps.locator(".badge")).toHaveAttribute("title", "Aineistoja käytössä 1, yhteensä 6")
  await expect(base.locator(".badge")).toHaveText("0/1")
  await page.locator("#switch-MMLVanhatKartat").uncheck()
  await expect(maps.locator(".badge")).toHaveText("0/6")
})

test("South Ostrobothnia loads on demand and links to the original sources", async ({ page }) => {
  const requests: string[] = []
  const photo = "https://etelapohjanmaa.maps.arcgis.com/sharing/rest/content/items/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/data"
  let photoRequests = 0
  await page.route(photo, async (route) => {
    photoRequests++
    await route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"/>' })
  })
  const report = "https://epliitto.fi/tiedostot/inventointi.pdf#page=12"
  await page.route("**/arcgis/rest/services/MKY_*/FeatureServer/0/query?*", async (route) => {
    const service = new URL(route.request().url()).pathname.split("/").at(-4) ?? ""
    requests.push(service)
    await route.fulfill({
      json: {
        type: "FeatureCollection",
        features: service === "MKY_piste" ? [{
          type: "Feature",
          id: 1,
          geometry: { type: "Point", coordinates: [344158, 6976831] },
          properties: {
            kohteenNimi: "Rantakankaan koulu",
            KUNTA: "Alajärvi",
            linkkiSelvitys: report,
            kuvanURL: photo,
            arvojenPerustelu: "Hirsirunkoinen koulu."
          }
        }] : []
      }
    })
  })
  await page.goto("/#lang=fi&center=344158,6976831&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  await page.getByRole("button", { name: "Etelä-Pohjanmaan rakennusperintö" }).click()
  const toggle = page.locator("#switch-etelaPohjanmaa")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["MKY_ALUE2", "MKY_piste", "MKY_viiva"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  expect(photoRequests).toBe(0)
  await clickMapCenter(page)
  await expect(page.getByText("Hirsirunkoinen koulu.")).toBeVisible()
  const image = page.getByRole("img", { name: "Rantakankaan koulu" })
  await expect(image).toBeVisible()
  await expect(image).toHaveAttribute("src", photo)
  await expect(page.locator("figcaption a")).toHaveText("Kuvan lähde – Etelä-Pohjanmaan liitto")
  await expect(page.locator("figcaption a")).toHaveAttribute("href", photo)
  expect(photoRequests).toBe(1)
  const links = page.locator(".external-service-alert a")
  await expect(links.first()).toHaveAttribute("href", report)
  await expect(links.last()).toHaveAttribute("href", "https://epliitto.fi/kulttuuriympariston-teemakartta/")
  expect(requests).toHaveLength(3)
})

test("Helsinki and Satakunta switches preserve independent visibility across reload", async ({ page }) => {
  await page.goto("/#lang=fi&helsinkiEnabled=false")
  const settings = page.locator("#map-button-settings button")
  await settings.click()
  for (const topic of ["Historialliset kartat", "Historiallinen asutus"]) {
    await page.getByRole("button", { name: new RegExp(topic) }).click()
  }
  await page.locator("#switch-helsinkiMaps").check()
  await page.locator("#switch-overlays").check()
  await expect(page).toHaveURL(/satakuntaHeritageLayer=/)
  await page.reload()
  await settings.click()
  for (const topic of ["Historialliset kartat", "Historiallinen asutus", "Rakennusperintö", "Muinaisjäännökset ja kulttuuriperintö"]) {
    await page.getByRole("button", { name: new RegExp(topic) }).click()
  }
  await expect(page.locator("#switch-helsinkiMaps")).toBeChecked()
  await expect(page.locator("#switch-fortifications")).not.toBeChecked()
  await expect(page.locator("#switch-overlays")).toBeChecked()
  await expect(page.locator("#switch-heritage")).not.toBeChecked()
})

test("geolocation respects a linked destination until the user recenters", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"])
  await context.setGeolocation({ latitude: 61, longitude: 27 })
  await page.goto("/#x=385000&y=6700000&zoom=10&museovirastoEnabled=false&ahvenanmaaEnabled=false")
  const center = () => new URLSearchParams(new URL(page.url()).hash.slice(1))
    .get("center")?.split(",").map(Number)
  await expect.poll(center).toEqual([385000, 6700000])
  await page.locator("#map-button-position button").click()
  // Longitude 27 is the central meridian of EPSG:3067.
  await expect.poll(() => center()?.[0]).toBeCloseTo(500000, 0)
  await page.locator("#map-button-zoom-in button").click()
  await expect(page).toHaveURL(/[&#]zoom=11(?:&|$)/)
})

test("the first position centers a map opened without a destination", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"])
  await context.setGeolocation({ latitude: 61, longitude: 27 })
  await page.goto("/#museovirastoEnabled=false&ahvenanmaaEnabled=false")
  await expect.poll(() => {
    const params = new URLSearchParams(new URL(page.url()).hash.slice(1))
    return Number(params.get("center")?.split(",")[0])
  }).toBeCloseTo(500000, 0)
})

test("North Savo shares a single web map and displays popup text safely", async ({ page }) => {
  let requests = 0
  await page.route("**/items/1ad675be10464919867fc9f989b7283e/data?*", async (route) => {
    requests++
    const point = {
      geometry: { x: 3083612.29, y: 9117454.08, spatialReference: { latestWkid: 3857 } },
      attributes: { title: "Siilinjärvi, Lehmitien käkikellotalot", OBJECTID: 22 },
      popupInfo: { popupElements: [
        { type: "text", text: `
          <p><strong>Asuintalo 3 ja sauna</strong></p>
          <ul><li>Rakennusvuosi: 1970</li></ul>
          <p>Historia:<br>Korjattu vuonna 1990.</p>
          <p>Lähteet: <a href="www.kiuruvesi.fi/selvitys" onclick="alert(1)">Selvitys</a></p>
          <ol><li><i>Ensimmäinen</i></li><li>Toinen</li></ol>
          <p>test@example.com</p><img id="unsafe-image">
          <p><a href="javascript:alert(1)">Virheellinen linkki</a></p>
        ` }
      ] }
    }
    await route.fulfill({ json: {
      operationalLayers: ["Moderni rakennettu kulttuuriympäristö", "Ortodoksinen rakennusperintö"].map((title, index) => ({
        title,
        featureCollection: { layers: [{ featureSet: { features: index ? [] : [point] } }] }
      }))
    } })
  })
  await page.goto("/#lang=fi&center=535400,6993590&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  for (const group of ["pohjoisSavo", "pirkanmaa", "pohjanmaa", "kantaHame"])
    await expect(page.locator("#switch-" + group)).not.toBeChecked()
  expect(requests).toBe(0)
  await page.locator("#switch-pohjoisSavo").check()
  await expect.poll(() => requests).toBe(1)
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  const details = page.locator('.offcanvas-body div[lang="fi"]').filter({ hasText: "Asuintalo 3 ja sauna" }).last()
  await expect(details.locator("strong")).toHaveText(["Asuintalo 3 ja sauna", "Historia:", "Lähteet:"])
  await expect(details.locator("ul li")).toHaveText("Rakennusvuosi: 1970")
  await expect(details.locator("p br")).toHaveCount(1)
  await expect(details.locator("ol li")).toHaveText(["Ensimmäinen", "Toinen"])
  await expect(details.locator("ol i")).toHaveText("Ensimmäinen")
  const source = details.getByRole("link", { name: "Selvitys" })
  await expect(source).toHaveAttribute("href", "https://www.kiuruvesi.fi/selvitys")
  await expect(source).not.toHaveAttribute("onclick")
  await expect(details.getByRole("link")).toHaveCount(1)
  await expect(page.getByText("test@example.com")).toHaveCount(0)
  await expect(page.locator("#unsafe-image")).toHaveCount(0)
  await expect(page.locator(".external-service-alert a")).toHaveCount(0)
  expect(requests).toBe(1)
})

test("Åland heritage only loads on activation and is independent of archaeology", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/ByggnadsarvKulturmiljo/MapServer/*/query?*", async route => {
    const layer = new URL(route.request().url()).pathname.split("/").at(-2) ?? ""
    requests.push(layer)
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: layer === "4" ? [{
        type: "Feature",
        id: 1,
        geometry: { type: "Polygon", coordinates: [[[111700,6703500],[111770,6703500],[111770,6703570],[111700,6703570],[111700,6703500]]] },
        properties: { By_: "Bartsgårda", Kommun: "Finström", KmID: "Fi 2.1", Objektets_art: "Sommarstugor", Beskrivning: "Villa<br>Uthus" }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=111735,6703535&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  await page.getByRole("button", { name: "Ahvenanmaan rakennusperintö" }).click()
  await expect(page.locator("#options-alandHeritage fieldset input:checked")).toHaveCount(4)
  const toggle = page.locator("#switch-alandHeritage")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["2", "3", "4", "5"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Villa Uthus")).toBeVisible()
  await expect(page.getByText("Kesämökit", { exact: true })).toBeVisible()
  await expect(page.getByText(/Ahvenanmaan rakennusperintö · Kesämökit/)).toBeVisible()
  await expect(page.getByText("Fi 2.1", { exact: true })).toBeVisible()
  expect(requests).toHaveLength(4)
})

test("Uusimaa heritage loads on activation and links to the area description", async ({ page }) => {
  let requests = 0
  await page.route("**/AvoimetAineistot/Kulttuuriymp*/MapServer/1/query?*", async route => {
    requests++
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: [{
        type: "Feature",
        id: 1,
        geometry: { type: "Polygon", coordinates: [[[272200,6632800],[272340,6632800],[272340,6632930],[272200,6632930],[272200,6632800]]] },
        properties: {
          Nimi: "Russarön majakka ja linnoituslaitteet",
          Kunta: "Hanko",
          Kuvaus: "Majakka ja merilinnoitteita.",
          Perustelut: "Merenkulun historia.",
          Pinta_ala_ha: 145.92079583367897
        }
      }]
    } })
  })
  await page.goto("/#lang=fi&center=272270,6632863&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-uusimaaHeritage")
  await expect(toggle).not.toBeChecked()
  expect(requests).toBe(0)
  await toggle.check()
  await expect.poll(() => requests).toBe(1)
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("145,92 ha", { exact: true })).toBeVisible()
  await expect(page.getByText("Majakka ja merilinnoitteita.")).toBeVisible()
  await expect(page.getByText("Merenkulun historia.")).toBeVisible()
  await expect(page.locator(".external-service-alert a")).toHaveAttribute("href", /\.pdf#page=51$/)
  expect(requests).toBe(1)
})

test("Päijät-Häme heritage loads on activation and links to the area description", async ({ page }) => {
  let requests = 0
  await page.route("**/FKyxmRjVML9mBaTR/arcgis/rest/services/*_PH/FeatureServer/0/query?*", async route => {
    requests++
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: [{
        type: "Feature",
        id: 1,
        geometry: { type: "Polygon", coordinates: [[[272200,6632800],[272340,6632800],[272340,6632930],[272200,6632930],[272200,6632800]]] },
        properties: {
          ALUE_NIMI: "Savisuon uudisasutusalue",
          ALUE_ID: 80,
          SIJAINTI: "Iitti",
          ALUETYYPPI: "agraari"
        }
      }]
    } })
  })
  await page.goto("/#lang=fi&center=272270,6632863&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-paijatHame")
  await expect(toggle).not.toBeChecked()
  expect(requests).toBe(0)
  await toggle.check()
  await expect.poll(() => requests).toBe(1)
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Maatalous", { exact: true })).toBeVisible()
  await expect(page.locator(".external-service-alert a")).toHaveAttribute("href", /Iitti\.pdf#page=37$/)
  expect(requests).toBe(1)
})

test("North Ostrobothnia loads both layers on activation and links to the survey", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/Pohjois_Pohjanmaan_maakuntakaava_maiskultymp/FeatureServer/*/query?*", async route => {
    const layer = new URL(route.request().url()).pathname.split("/").at(-2) ?? ""
    requests.push(layer)
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: layer === "36" ? [{
        type: "Feature",
        id: 1,
        geometry: { type: "Polygon", coordinates: [[[473300,7115800],[473500,7115800],[473500,7116000],[473300,7116000],[473300,7115800]]] },
        properties: { ALUENIMI: "Tavastkenkä", ID: 20114, Shape__Area: 15335054 }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=473404,7115894&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-pohjoisPohjanmaa")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["36", "37"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Agraarimaisema", { exact: true })).toBeVisible()
  await expect(page.getByText("Maakunnallisesti arvokas", { exact: true })).toBeVisible()
  await expect(page.locator(".external-service-alert a")).toHaveAttribute("href", /4053\.pdf#page=5$/)
  expect(requests).toHaveLength(2)
})

test("Kymenlaakso loads only regional heritage and displays the PDF page", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/kaava2060_luonnos/FeatureServer/*/query?*", async route => {
    const url = new URL(route.request().url())
    expect(url.searchParams.get("where")).toBe("kaavaMerkL='ma/km'")
    const layer = url.pathname.split("/").at(-2) ?? ""
    requests.push(layer)
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: layer === "1" ? [{
        type: "Feature",
        id: 34,
        geometry: { type: "Point", coordinates: [494533,6711323] },
        properties: { kaavaMerkL: "ma/km", kohteenNimi: "Korkeakosken kivi- ja puukoulu", kuvaus: "Oppilaitokset:Puukoulu vuodelta 1911." }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=494533,6711323&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-kymenlaakso")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["1", "3"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Oppilaitokset", { exact: true })).toBeVisible()
  await expect(page.getByText("Puukoulu vuodelta 1911.")).toBeVisible()
  const link = page.locator(".external-service-alert a")
  await expect(link).toHaveText("Lataa selvitys (PDF, s. 50)")
  await expect(link).toHaveAttribute("href", /2026#page=50$/)
  expect(requests).toHaveLength(2)
})

test("South Karelia loads the three regional layers on demand and shows source links", async ({ page }) => {
  const requests: string[] = []
  const card = "https://www.kyppi.fi/palveluikkuna/rapea/read/asp/r_kohde_det.aspx?KOHDE_ID=201511"
  await page.route("**/EKMK20240LuonnosAGOLIIN_12_2026/FeatureServer/*/query?*", async route => {
    const url = new URL(route.request().url())
    expect(url.searchParams.get("where")).toBe("kaavaMerkL='mky'")
    const layer = url.pathname.split("/").at(-2) ?? ""
    requests.push(layer)
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: layer === "2" ? [{
        type: "Feature",
        id: 43,
        geometry: { type: "Point", coordinates: [536147,6785463] },
        properties: { kaavaMerkL: "mky", kohteenNimi: "Olkkolan kartano", Lisatieto: card, lahde: "EKMK 2011" }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=536147,6785463&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-etelaKarjala")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["2", "3", "4"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Savitaipale", { exact: true })).toBeVisible()
  await expect(page.getByText("Kohdetiedon lähde", { exact: true })).toBeVisible()
  const links = page.locator(".external-service-alert a")
  await expect(links).toHaveText(["Avaa vuoden 2008 selvitys (PDF)", "Avaa rakennusperintörekisterissä"])
  await expect(links.first()).toHaveAttribute("href", /Osa-5B_.*\.pdf#page=10$/)
  await expect(links.last()).toHaveAttribute("href", card)
  expect(requests).toHaveLength(3)
})

test("all building datasets can be toggled together without changing Satakunta overlays", async ({ page }) => {
  await page.route("https://**/*", route => route.abort())
  await page.goto("/#lang=fi")
  const settings = page.locator("#map-button-settings button")
  const buildings = page.getByRole("button", { name: /^Rakennusperintö/ })
  const badge = buildings.locator(".badge")
  const all = page.getByLabel("Kaikki aineistot", { exact: true })
  const history = page.getByRole("button", { name: /^Historiallinen asutus/ })
  const overlays = page.locator("#switch-overlays")
  await settings.click()
  await history.click()
  await overlays.check()
  await buildings.click()
  await page.locator("#switch-mip").check()
  await page.getByRole("button", { name: "Varsinais-Suomen rakennusperintö" }).click()
  const sites = page.getByLabel("Inventoidut kiinteistöt")
  await sites.uncheck()
  await expect(all).not.toBeChecked()
  await all.check()
  await expect(badge).toHaveText("19/19")
  await expect(sites).not.toBeChecked()
  await expect(page).toHaveURL(/pohjoisKarjalaEnabled=/)
  await page.reload()
  await settings.click()
  await buildings.click()
  await expect(all).toBeChecked()
  await all.uncheck()
  await expect(badge).toHaveText("0/19")
  await expect(page.locator("#switch-heritage")).not.toBeChecked()
  await history.click()
  await expect(overlays).toBeChecked()
  await expect(page).not.toHaveURL(/pohjoisKarjalaEnabled=/)
})

test("North Karelia loads only regional heritage and displays the PDF page", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/CgK8YL98yyUw8PlU/arcgis/rest/services/*/FeatureServer/*/query?*", async route => {
    const url = new URL(route.request().url())
    expect(url.searchParams.get("where")).toBe("kaavaMerkL='ma/km'")
    const layer = url.pathname.split("/").at(-2) ?? ""
    requests.push(layer)
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: layer === "1" ? [{
        type: "Feature",
        id: 34,
        geometry: { type: "Point", coordinates: [660829,6968008] },
        properties: { kaavaMerkL: "ma/km", kohteenNim: "Valliniemi", kohdeTunnu: "m11006pi976" }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=660829,6968008&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-pohjoisKarjala")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["1", "3"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Joensuu", { exact: true })).toBeVisible()
  await expect(page.locator(".external-service-alert a")).toHaveAttribute(
    "href", /Rakennettu-kulttuuriymparisto-osa-2-sivut-47-102.pdf#page=24$/
  )
})

test("Kainuu loads regional WFS points on demand and translates the survey criteria", async ({ page }) => {
  let requests = 0
  await page.route("**/geoserver/hame_kainuu/ows?*", async route => {
    const params = new URL(route.request().url()).searchParams
    expect(params.get("typeName")).toBe("hame_kainuu:Pisteet")
    expect(params.get("cql_filter")).toBe("kaavaMerkL IN ('rh/m','mkh')")
    requests++
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: [{
        type: "Feature",
        id: "Pisteet.334",
        geometry: { type: "Point", coordinates: [571415, 7173111, 0] },
        properties: {
          kohdeTunnus: "m18001pi333",
          kohteenNimi: "Hyrynsalmen kunnantalo",
          kaavaMerkL: "rh/m"
        }
      }]
    } })
  })
  await page.goto("/#lang=fi&center=571415,7173111&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-kainuu")
  await expect(toggle).not.toBeChecked()
  expect(requests).toBe(0)
  await toggle.check()
  await expect.poll(() => requests).toBe(1)
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Rakennushistoriallinen arvo", { exact: true })).toBeVisible()
  await expect(page.getByText("Visuaalinen arvo sekä identiteetti- ja symbolimerkitykset")).toBeVisible()
  await expect(page.locator(".external-service-alert a")).toHaveAttribute("href", /_2018\.pdf#page=23$/)
})

test("Central Ostrobothnia loads three regional layers on demand and links to the plan", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/geoserver/hame_keski_pohjanmaa/ows?*", async route => {
    const params = new URL(route.request().url()).searchParams
    const name = params.get("typeName")?.split("yhdelma_")[1] ?? ""
    requests.push(name)
    expect(params.get("cql_filter")).toBe("kaavaTunnus='m16004' AND kuvaus LIKE 'Maakun%'")
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: name === "pisteet" ? [{
        type: "Feature",
        geometry: { type: "Point", coordinates: [316503, 7085232] },
        bbox: [316503, 7085232, 316503, 7085232],
        properties: {
          kaavaTunnus: "m16004",
          kohdeTunnus: "m16004pi529",
          kuvaus: "Maakunnallisesti tai seudullisesti merkittävä rakennettu kulttuuriympäristö"
        }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=316503,7085232&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-keskiPohjanmaa")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["osa_alueet", "pisteet", "viivat"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Räbbin taloryhmä", { exact: true }).first()).toBeVisible()
  await expect(page.getByText(/Sigma Konsultit/)).toBeVisible()
  const link = page.locator(".external-service-alert a")
  await expect(link).toHaveText("Avaa kaavaselostus (PDF, s. 49)")
  await expect(link).toHaveAttribute("href", /vahvistettu22062016.pdf#page=49$/)
})

test("Lapland loads on demand and links to the corresponding area description", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/geoserver/hame_lappi/ows?*", async route => {
    const params = new URL(route.request().url()).searchParams
    const name = params.get("typeName")?.split("yhdelma_")[1] ?? ""
    requests.push(name)
    expect(params.get("cql_filter")).toContain("'Sa-maV'")
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: name === "pisteet" ? [{
        type: "Feature",
        geometry: { type: "Point", coordinates: [255226, 7668504] },
        properties: {
          kaavanNimi: "Tunturi-Lapin maakuntakaava",
          kohdeTunnus: "m19007pi30",
          kohteenNimi: "Aluetunnus SR 3080",
          kaavaMerkL: "SR",
          merkLisati: "3080"
        }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=255226,7668504&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  const toggle = page.locator("#switch-lappi")
  await expect(toggle).not.toBeChecked()
  expect(requests).toEqual([])
  await toggle.check()
  await expect.poll(() => [...requests].sort()).toEqual(["osa_alueet", "pisteet", "viivat"])
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Kilpisjärven matkailuhotelli", { exact: true }).first()).toBeVisible()
  await expect(page.getByText("Enontekiö", { exact: true })).toBeVisible()
  const link = page.locator(".external-service-alert a")
  await expect(link).toHaveAttribute("href", /Tunturi-Lapin-.*\.pdf#page=186$/)
})

test("map attribution opens settings with contact details and version history", async ({ page }) => {
  await page.goto("/#lang=fi")
  await expect(page.locator("#map-button-info")).toHaveCount(0)
  await page.locator("#map-attribution .dropdown-toggle").click()
  await expect(page.locator(".map-attribution-sources").getByRole("link", { name: "Maanmittauslaitos" }))
    .toHaveAttribute("href", /maanmittauslaitos.fi.*tuotekuvaukset/)
  await page.getByText("Aineistot ja lisenssit asetuksissa").click()
  const footer = page.locator(".settings-footer")
  await expect(footer.locator("details[open]")).toHaveCount(0)
  await footer.getByText("Palaute ja yhteystiedot").click()
  await expect(footer.locator("a[href^='mailto:']")).toBeVisible()
  await footer.getByText("Versiohistoria").click()
  const december = footer.locator("section").filter({ hasText: "12/2026" })
  await expect(december.getByRole("listitem").first()).toContainText("19 maakunnasta")
  await expect(footer.getByText("10/2015")).toBeVisible()
})

test("dataset terms and publication dates appear on demand", async ({ page }) => {
  let requests = 0
  await page.route("**/api/museovirasto/meta", route => {
    requests++
    return route.fulfill({ json: { publishedAt: "2026-03-16T12:00:00Z" } })
  })
  await page.goto("/#lang=fi")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Maannousu,/ }).click()
  await page.locator('[aria-controls="options-GTK"]').click()
  const gtk = page.locator("#options-GTK .dataset-info")
  await expect(gtk.getByRole("link", { name: "Geologian tutkimuskeskus" }))
    .toHaveAttribute("href", /www\.gtk\.fi\/palvelut\/.*maapera/)
  await expect(gtk.getByText("GTK:n peruslisenssi")).toHaveAttribute("href", "https://www.gtk.fi/peruslisenssi/")
  await expect(gtk).toContainText("15.1.2021")
  await expect(gtk.getByText("CC BY 4.0")).toHaveAttribute("href", /licenses\/by\/4.0/)
  await page.getByRole("button", { name: /^Muinaisjäännökset ja/ }).click()
  expect(requests).toBe(0)
  await page.locator('[aria-controls="options-Museovirasto"]').click()
  await expect(page.locator("#options-Museovirasto .dataset-info")).toContainText("16.3.2026")
})

test("Pirkanmaa core areas load on demand and open the landscape survey", async ({ page }) => {
  const requests: string[] = []
  await page.route("**/Wd6XGXvnPuLuEzzr/**/FeatureServer/*/query?*", async route => {
    const layer = new URL(route.request().url()).pathname.split("/").at(-2) ?? ""
    requests.push(layer)
    await route.fulfill({ json: {
      type: "FeatureCollection",
      features: layer === "7" ? [{
        type: "Feature",
        id: 1,
        geometry: { type: "Polygon", coordinates: [[[323000,6794160],[323120,6794160],[323120,6794260],[323000,6794260],[323000,6794160]]] },
        properties: {
          Kunta: "Akaa",
          Ydinkohde: "Yli-Laurilan pihapiiri",
          Kulttuurimaiseman_nimi: "Heinäsuon-Sarkkilan km",
          Kuvaus: "https://maakuntakaava2040.pirkanmaa.fi/sites/default/files/B_osa_Akaa_0.pdf#page=13"
        }
      }] : []
    } })
  })
  await page.goto("/#lang=fi&center=323060,6794210&zoom=13&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  await page.locator('[aria-controls="options-pirkanmaa"]').click()
  await expect(page.locator("#layer-pirkanmaaCoreAreas")).toBeChecked()
  await expect(page.locator("#layer-pirkanmaaAreas")).toBeChecked()
  expect(requests).toEqual([])
  await page.locator("#switch-pirkanmaa").check()
  await expect.poll(() => requests.slice().sort()).toEqual(["7", "9"])
  await page.locator("#layer-pirkanmaaAreas").uncheck()
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Heinäsuon-Sarkkilan kulttuurimaisema")).toBeVisible()
  await expect(page.locator(".external-service-alert a")).toHaveAttribute("href", /B_osa_Akaa_0\.pdf#page=13$/)
})

test("Helsinki building surveys load by district and support street address searches", async ({ page }) => {
  const requests: string[] = []
  page.on("request", request => {
    const path = new URL(request.url()).pathname
    if (path.startsWith("/helsinki/")) requests.push(path)
  })
  await page.route("https://**/*", route => route.abort())
  await page.goto("/#lang=fi&center=382834,6671128&zoom=15&museovirastoEnabled=0&ahvenanmaaEnabled=0&helsinkiEnabled=0")
  await page.locator("#map-button-settings button").click()
  await page.getByRole("button", { name: /^Rakennusperintö/ }).click()
  await page.locator('[aria-controls="options-uusimaaHeritage"]').click()
  await expect(page.getByRole("link", { name: "Helsingin kaupunginmuseo" })).toHaveAttribute("href", /helsinkilaisten-rakennusten-historiatietoja/)
  expect(requests).toEqual([])
  await page.locator("#switch-uusimaaHeritage").check()
  await expect.poll(() => requests).toEqual(["/helsinki/helsinkiLauttasaari.json"])
  for (const id of ["uusimaaHeritageAreas", "helsinkiLaajasalo", "helsinkiMunkkiniemi", "helsinkiPohjoisHaaga"])
    await page.locator("#layer-" + id).uncheck()
  await expect(page).toHaveURL(/uusimaaHeritageLayer=helsinkiLauttasaari/)
  await page.keyboard.press("Escape")
  await expect(page.locator(".offcanvas")).toBeHidden()
  await clickMapCenter(page)
  await expect(page.getByText("Rudolf Lanste", { exact: true })).toBeVisible()
  await expect(page.getByText("1955", { exact: true })).toBeVisible()
  await page.keyboard.press("Escape")
  await page.locator("#map-attribution .dropdown-toggle").click()
  await expect(page.locator(".map-attribution-sources")).toContainText("Helsingin kaupunginmuseo")
  await expect(page.locator(".map-attribution-sources")).not.toContainText("Uudenmaan liitto")
  await page.keyboard.press("Escape")
  await openSearch(page, "Meripuistotie 7")
  await expect(page.getByText("Gården Sjöallen 7").first()).toBeVisible()
  expect(requests).toHaveLength(1)
})

test("1938 parish boundaries load once on demand and retain display settings", async ({ page }) => {
  let requests = 0
  await page.route(/paituli\.csc\.fi\/geoserver\/.*kotus_pitajat/, route => {
    requests++
    return route.fulfill({ json: { type: "FeatureCollection", features: [] } })
  })
  await page.goto("/#lang=fi")
  async function openPanel() {
    await page.locator("#map-button-settings button").click()
    await page.getByRole("button", { name: /^Historiallinen asutus/ }).click()
    await page.getByRole("button", { name: "Suomen pitäjärajat 1938" }).click()
  }
  await openPanel()
  const toggle = page.locator("#switch-Parishes1938")
  const names = page.locator("#parishes1938Names")
  const slider = page.locator("#options-Parishes1938 input[type=range]")
  await expect(toggle).not.toBeChecked()
  expect(requests).toBe(0)
  await toggle.check()
  await expect.poll(() => requests).toBe(1)
  await names.uncheck()
  await slider.press("ArrowRight")
  await toggle.uncheck()
  await toggle.check()
  await expect(page).toHaveURL(/parishes1938Names=false/)
  await expect(slider).toHaveValue("11")
  expect(requests).toBe(1)
  await page.reload()
  await openPanel()
  await expect(toggle).toBeChecked()
  await expect(names).not.toBeChecked()
  await expect(slider).toHaveValue("11")
})

test("historical settlement and land use follow the selected language's alphabetical order", async ({ page }) => {
  for (const [lang, heading] of [
    ["fi", /^Historiallinen asutus/],
    ["sv", /^Historisk bebyggelse/],
    ["en", /^Historical settlement/]
  ] as const) {
    await page.goto(`/#lang=${lang}`)
    await page.reload()
    await page.locator("#map-button-settings button").click()
    await page.getByRole("button", { name: heading }).click()
    const panels = page.locator(".layer-panel-header button:visible")
    await expect(panels).toHaveCount(5)
    const titles = await panels.allTextContents()
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, lang)))
  }
})
