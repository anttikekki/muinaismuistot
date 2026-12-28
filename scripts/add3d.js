const fs = require("node:fs")
const path = require("node:path")
const { parseArgs } = require("node:util")

const layers = {
  112: ["rajapinta_suojellut:muinaisjaannos_piste", "mjtunnus"],
  130: ["rajapinta_suojellut:suojellut_rakennukset_piste", "KOHDEID"]
}

function required(value, field) {
  if (!value?.trim()) throw new Error(`Tieto puuttuu: ${field}`)
  return value.trim()
}

async function request(url, options) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(60000),
    ...options
  })
  if (
    !response.ok &&
    !(options?.redirect === "manual" && response.headers.has("location"))
  ) {
    throw new Error(
      `${url}: HTTP ${response.status} ${(await response.text()).slice(0, 300)}`
    )
  }
  return response
}

async function registry(link) {
  const url = new URL(link)
  const [, prefix, number] =
    /^(112|130)\.(\d+)$/.exec(url.searchParams.get("id")) ?? []
  if (
    !/^(www\.)?kyppi\.fi$/.test(url.hostname) ||
    !prefix ||
    !Number.isSafeInteger(+number)
  ) {
    throw new Error("Anna Kyppi-linkki, jonka id alkaa 112. tai 130.")
  }
  const id = Number(number)
  const [type, field] = layers[prefix]
  const params = new URLSearchParams({
    service: "WFS",
    version: "1.0.0",
    request: "GetFeature",
    typeName: type,
    outputFormat: "application/json",
    srsName: "EPSG:3067",
    CQL_FILTER: `${field}=${id}`
  })
  const response = await request(
    `https://geoserver.museovirasto.fi/geoserver/ows?${params}`
  )
  const { features } = await response.json()
  if (features?.length !== 1) {
    throw new Error(
      `Kohteelle ${id} odotettiin yhtä pistettä, löytyi ${features?.length ?? 0}.`
    )
  }
  const { geometry, properties } = features[0]
  const [x, y] = geometry?.coordinates ?? []
  if (
    Number(properties[field]) !== id ||
    geometry?.type !== "Point" ||
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    x < 0 ||
    x > 1000000 ||
    y < 6500000 ||
    y > 7900000
  ) {
    throw new Error(`Virheellinen tunnus tai EPSG:3067-piste kohteelle ${id}.`)
  }
  return {
    geometry: { type: "Point", coordinates: [x, y] },
    registryItem: {
      name: required(properties.kohdenimi, "kohdenimi"),
      id,
      type,
      url: `https://www.kyppi.fi/to.aspx?id=${prefix}.${id}`,
      municipality: required(properties.kunta ?? properties.Kunta, "kunta")
    }
  }
}

async function suggestModels(registryItem) {
  const params = new URLSearchParams({ type: "models", q: registryItem.name })
  const response = await request(
    `https://api.sketchfab.com/v3/search?${params}`
  )
  const { results } = await response.json()
  return results
    .filter((model) =>
      model.description?.split(/\s+/).includes(registryItem.url)
    )
    .map(
      (model) => `
${model.name} https://sketchfab.com/models/${model.uid}`
    )
    .join("")
}

async function sketchfab(link, copyright, registryItem, ask) {
  let url = new URL(link)
  for (let i = 0; i < 4; i++) {
    if (
      url.origin !== "https://skfb.ly" &&
      !(
        url.origin === "https://sketchfab.com" && url.pathname.startsWith("/s/")
      )
    )
      break
    const response = await request(url, { redirect: "manual" })
    const location = response.headers.get("location")
    if (!location) {
      const suggestions = await suggestModels(registryItem).catch(() => "")
      const message =
        "Lyhytlinkkiä ei voitu varmistaa. Avaa se selaimessa ja käytä pitkää mallilinkkiä." +
        (suggestions
          ? "\nKyppi-linkin sisältävät ehdokkaat:" + suggestions
          : "")
      if (!ask) throw new Error(message)
      url = new URL(await ask(message + "\nPitkä Sketchfab-linkki: "))
      continue
    }
    url = new URL(location, url)
  }
  const uid = /(?:^|[-/])([a-f0-9]{32})(?:\/embed)?\/?$/i
    .exec(url.pathname)?.[1]
    ?.toLowerCase()
  if (!/^(www\.)?sketchfab\.com$/.test(url.hostname) || !uid) {
    throw new Error("Sketchfab-mallin tunnusta ei löytynyt linkistä.")
  }
  const response = await request(`https://api.sketchfab.com/v3/models/${uid}`)
  const { name, user, license } = await response.json()
  const modelData = {
    model: {
      name: required(name, "mallin nimi"),
      url: `https://sketchfab.com/models/${uid}`
    },
    authorUrl: required(user?.profileUrl, "tekijän URL")
  }
  if (!license) {
    if (!copyright && ask)
      copyright = await ask(
        "Lisenssi puuttuu. Tarkista käyttöoikeudet. Oikeudenhaltija: "
      )
    if (!copyright)
      throw new Error(
        "Lisenssi puuttuu. Tarkista oikeudet ja anna --copyright 'oikeudenhaltija'."
      )
    return {
      ...modelData,
      licence: "Copyright (C) " + required(copyright, "oikeudenhaltija"),
      licenceUrl: ""
    }
  }
  const licenceUrl = new URL(required(license.url, "lisenssin URL"))
  const cc =
    licenceUrl.hostname === "creativecommons.org" &&
    /^\/licenses\/([a-z-]+)\/(\d+\.\d+)\/?$/.exec(licenceUrl.pathname)
  return {
    ...modelData,
    licence: cc
      ? `CC ${cc[1].toUpperCase()} ${cc[2]}`
      : required(license.label, "lisenssi"),
    licenceUrl: cc
      ? `https://creativecommons.org/licenses/${cc[1]}/${cc[2]}/deed.fi`
      : licenceUrl.href
  }
}

async function add(
  args,
  file = path.resolve(__dirname, "../src/3d/3d.json"),
  ask
) {
  const { positionals, values } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      "dry-run": { type: "boolean" },
      copyright: { type: "string" },
      author: { type: "string" }
    }
  })
  const interactive = ask && !positionals.length
  if (interactive) {
    positionals.push(
      await ask("Kyppi-linkki: "),
      await ask("Sketchfab-linkki: ")
    )
  }
  if (positionals.length !== 2) {
    throw new Error(
      "Käyttö: node scripts/add3d.js [--dry-run] [--author <nimi>] <Kyppi-linkki> <Sketchfab-linkki>"
    )
  }
  const { geometry, registryItem } = await registry(positionals[0])
  const modelData = await sketchfab(
    positionals[1],
    values.copyright,
    registryItem,
    ask
  )
  const original = fs.readFileSync(file, "utf8")
  const data = JSON.parse(original)
  if (data.crs?.properties.code !== 3067)
    throw new Error("Odotettiin EPSG:3067-aineistoa.")
  if (
    data.features.some(
      ({ properties }) => properties.model.url === modelData.model.url
    )
  ) {
    throw new Error("Malli on jo tietokannassa.")
  }
  const author = required(
    values.author ?? (await ask?.("Mallin tekijän nimi: ")),
    "tekijän nimi (--author)"
  )
  const createdDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Helsinki"
  }).format(new Date())
  const feature = {
    type: "Feature",
    geometry,
    properties: {
      registryItem,
      model: modelData.model,
      author,
      authorUrl: modelData.authorUrl,
      licence: modelData.licence,
      licenceUrl: modelData.licenceUrl,
      createdDate
    }
  }
  if (interactive && !values["dry-run"]) {
    const answer = await ask(
      JSON.stringify(feature, null, 2) + "\nTallennetaanko kohde? [k/E] "
    )
    if (!/^(k|kyllä)$/i.test(answer)) return null
    if (fs.readFileSync(file, "utf8") !== original)
      throw new Error("Tiedosto muuttui. Yritä uudelleen.")
  }
  // Säilytä vanhojen kohteiden ja monikulmioiden muotoilu.
  const entry = JSON.stringify(feature, null, 2)
    .replace(
      /"coordinates": \[[^\]]+\]/,
      `"coordinates": [${geometry.coordinates.join(", ")}]`
    )
    .replace(/^/gm, "    ")
  if (!values["dry-run"]) {
    const start = original.indexOf("[", original.indexOf('"features"')) + 1
    const updated =
      original.slice(0, start) +
      "\n" +
      entry +
      (data.features.length ? "," : "") +
      original.slice(start)
    JSON.parse(updated)
    fs.writeFileSync(file, updated)
  }
  return feature
}

async function main(args) {
  const input = require("node:readline").createInterface({
    input: process.stdin,
    output: process.stdout
  })
  const lines = input[Symbol.asyncIterator]()
  try {
    const feature = await add(args, undefined, async (prompt) => {
      process.stdout.write(prompt)
      const { value } = await lines.next()
      return value?.trim() ?? ""
    })
    if (args.length && feature) console.log(JSON.stringify(feature, null, 2))
    else console.log(feature ? "Kohde tallennettu." : "Tallennus peruttu.")
  } finally {
    input.close()
  }
}

module.exports = { add }
if (require.main === module) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message, error.cause?.message ?? "")
    process.exitCode = 1
  })
}
