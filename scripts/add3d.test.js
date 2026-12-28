const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const { tmpdir } = require("node:os")
const { join } = require("node:path")
const { add } = require("./add3d")

const uid = "0123456789abcdef0123456789abcdef"
const args = [
  "https://www.kyppi.fi/to.aspx?id=112.1000046317",
  "https://skfb.ly/pRBBn"
]
const point = {
  geometry: { type: "Point", coordinates: [300000, 6700000] },
  properties: { mjtunnus: 1000046317, kohdenimi: " Testi ", kunta: "Turku" }
}

test("Lyhytlinkki, esikatselu, tallennus ja kaksoiskappale", async (t) => {
  const dir = fs.mkdtempSync(join(tmpdir(), "add3d-"))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const file = join(dir, "3d.json")
  const original = fs.readFileSync(join(__dirname, "../src/3d/3d.json"), "utf8")
  fs.writeFileSync(file, original)
  t.mock.method(global, "fetch", async (url) => {
    if (String(url) === args[1])
      return Response.redirect("https://sketchfab.com:443/s/pRBBn")
    if (String(url) === "https://sketchfab.com/s/pRBBn")
      return Response.redirect("https://sketchfab.com/3d-models/test-" + uid)
    if (String(url).startsWith("https://geoserver.museovirasto.fi/")) {
      const params = new URL(url).searchParams
      assert.equal(params.get("CQL_FILTER"), "mjtunnus=1000046317")
      assert.equal(params.get("srsName"), "EPSG:3067")
      return Response.json({ features: [point] })
    }
    assert.equal(url, "https://api.sketchfab.com/v3/models/" + uid)
    return Response.json({
      name: "Test",
      user: {
        displayName: "Tia Marie",
        profileUrl: "https://sketchfab.com/test"
      },
      license: { url: "https://creativecommons.org/licenses/by/4.0/" }
    })
  })
  const feature = await add(
    ["--dry-run", "--author", "Tia Hyvärinen", ...args],
    file
  )
  assert.equal(fs.readFileSync(file, "utf8"), original)
  assert.deepEqual(feature.geometry, point.geometry)
  assert.equal(feature.properties.registryItem.name, "Testi")
  assert.equal(feature.properties.registryItem.municipality, "Turku")
  assert.equal(
    feature.properties.model.url,
    "https://sketchfab.com/models/" + uid
  )
  assert.equal(feature.properties.licence, "CC BY 4.0")
  assert.equal(feature.properties.author, "Tia Hyvärinen")
  const answers = [...args, "Tia Hyvärinen", ""]
  assert.equal(await add([], file, async () => answers.shift()), null)
  assert.equal(fs.readFileSync(file, "utf8"), original)
  answers.push(...args, "Tia Hyvärinen", "k")
  await add([], file, async () => answers.shift())
  const expected = JSON.parse(original)
  expected.features.unshift(feature)
  assert.deepEqual(JSON.parse(fs.readFileSync(file)), expected)
  await assert.rejects(add(args, file), /jo tietokannassa/)
})

test("Virheelliset koordinaatit ja epäselvät tulokset keskeyttävät haun", async (t) => {
  let features = [
    { ...point, geometry: { type: "Point", coordinates: [24, 60] } }
  ]
  t.mock.method(global, "fetch", async () => Response.json({ features }))
  await assert.rejects(add(args), /EPSG:3067/)
  features = [point, point]
  await assert.rejects(add(args), /yhtä pistettä/)
})

test("Selaintarkistus sallii vain ehdotuksen", async (t) => {
  t.mock.method(global, "fetch", async (url) => {
    if (String(url) === args[1]) return new Response(null, { status: 202 })
    if (String(url).startsWith("https://geoserver.museovirasto.fi/"))
      return Response.json({ features: [point] })
    return Response.json({
      results: [{ name: "Test", uid, description: args[0] }]
    })
  })
  await assert.rejects(add(args, "unused"), new RegExp("models/" + uid))
})
