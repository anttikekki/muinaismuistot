type AreaPattern =
  "slash" | "backslash" | "times" | "horline" | "vertline" | "triangle" | "grid"

type PointShape =
  | "target"
  | "diamond"
  | "mill"
  | "shop"
  | "cross"
  | "outlinedCross"
  | "pole"
  | "arrow"
  | "triangle"
  | "ring"
  | "x"
  | "outlinedSquare"
  | "dot"
  | "tree"
  | "conifer"
  | "deciduous"
  | "anchor"
  | "island"

function area(fill: string, stroke: string, dashed = false) {
  return { kind: "area", fill, stroke, dashed } as const
}

function areaPattern(
  pattern: AreaPattern,
  ink: string,
  stroke: string,
  fill: string
) {
  return { kind: "pattern", pattern, ink, stroke, fill } as const
}

function line(
  stroke: string,
  width: number,
  dash?: string,
  mark?: "fence" | "dots"
) {
  return { kind: "line", stroke, width, dash, mark } as const
}

function point(shape: PointShape, color: string) {
  return { kind: "point", shape, color } as const
}

export type LandscapeHistorySymbol =
  | ReturnType<typeof area>
  | ReturnType<typeof areaPattern>
  | ReturnType<typeof line>
  | ReturnType<typeof point>

export type LandscapeHistorySymbolGroup = "area" | "line" | "point"
type LegendEntry = [
  key: string,
  categories: string[],
  symbol: LandscapeHistorySymbol
]

// Categories and symbols come from the Lounaistieto WMS styles.
// The array order follows the WMS painting order for overlapping rules.
export const landscapeHistoryLegend: Record<
  LandscapeHistorySymbolGroup,
  LegendEntry[]
> = {
  area: [
    ["haka", ["haka"], areaPattern("times", "#808000", "#808000", "none")],
    [
      "kaislikko",
      ["kaislikko", "kaislikko, ruovikko"],
      areaPattern("vertline", "#00b45a", "#000000", "none")
    ],
    [
      "kallio",
      ["kallio"],
      areaPattern("triangle", "#a0a0a0", "#000000", "none")
    ],
    [
      "karikko",
      ["karikko", "karikko, rantakivikko"],
      areaPattern("triangle", "#0000dc", "#000000", "none")
    ],
    [
      "kaskimaa",
      ["kaskimaa"],
      areaPattern("backslash", "#ff0000", "#000000", "none")
    ],
    [
      "kasvimaa",
      ["kasvimaa"],
      areaPattern("triangle", "#00c800", "#000000", "#ffffff")
    ],
    [
      "kivikkoinen maa",
      ["kivikkoinen maa"],
      areaPattern("times", "#5d694b", "#000000", "none")
    ],
    [
      "laituri",
      ["laituri"],
      areaPattern("horline", "#ffff00", "#000000", "none")
    ],
    [
      "lastausalue",
      ["lastausalue"],
      areaPattern("grid", "#800000", "#000000", "none")
    ],
    ["malmi", ["malmi"], areaPattern("times", "#800000", "#000000", "none")],
    ["mäki", ["mäki"], areaPattern("triangle", "#a0a0a0", "#000000", "none")],
    [
      "metsäniitty",
      ["metsäniitty", "niittymetsä"],
      areaPattern("slash", "#00ff00", "#00ff00", "#d2ffaa")
    ],
    [
      "nuotta-apaja",
      ["nuotta-apaja"],
      areaPattern("times", "#000080", "#000080", "none")
    ],
    ["pato", ["pato"], areaPattern("triangle", "#0000c8", "#000000", "none")],
    [
      "riitamaa",
      ["riitamaa"],
      areaPattern("backslash", "#000000", "#000000", "none")
    ],
    ["saari", ["saari"], areaPattern("horline", "#008080", "#000000", "none")],
    [
      "sikomaa tai kylämäki",
      ["sikomaa tai kylämäki"],
      areaPattern("slash", "#ba506c", "#ba506c", "none")
    ],
    [
      "sotaväen alue",
      ["sotaväen alue"],
      areaPattern("horline", "#ff0000", "#000000", "none")
    ],
    ["suo", ["suo"], areaPattern("horline", "#19805c", "#000000", "none")],
    [
      "tie",
      ["tie", "tiealue"],
      areaPattern("slash", "#ff7800", "#000000", "none")
    ],
    [
      "tulvamaa",
      ["tulvamaa"],
      areaPattern("times", "#00ff00", "#00ff00", "none")
    ],
    [
      "yhteismaa",
      ["yhteismaa"],
      areaPattern("slash", "#808000", "#808000", "none")
    ],
    [
      "joku paikka",
      [
        "joku paikka",
        "joku raja",
        "muu alue",
        "muut alueet",
        "muut kohde",
        "myöhemmin piirretty rakennus",
        "tuntematon merkki"
      ],
      areaPattern("slash", "#ff46f0", "#ff46f0", "none")
    ],
    ["alamaa", ["alamaa"], area("#ffffc8", "#646400")],
    ["alho", ["alho"], area("#ebeed5", "#babf92")],
    ["pelto", ["pelto"], area("#fff096", "#ff69b4")],
    ["hautausmaa", ["hautausmaa"], area("#e1e1e1", "#cab285")],
    [
      "hiekka- tai savimaa",
      ["hiekka- tai savimaa", "hiekkamaa"],
      area("#f5dba8", "none")
    ],
    ["joki", ["joki"], area("#97dbf2", "none")],
    ["koski", ["koski"], area("#e1f6fc", "#c5bbe6")],
    ["kuninkaanväylä", ["kuninkaanväylä"], area("#e8ccf4", "#c882e6", true)],
    ["laidunmaa", ["laidunmaa"], area("#80aa0c", "#65860a")],
    ["louhikko", ["louhikko"], area("#91916d", "none")],
    [
      "metsä",
      ["metsä", "mäntymetsä", "mäntyräme", "pähkinäpensasmetsä"],
      area("#d3e9d4", "#008c00")
    ],
    ["muuri", ["muuri"], area("#f0e1d7", "#a06e50")],
    ["navetta", ["navetta"], area("#ffeeff", "#ff00ff")],
    [
      "autio niitty",
      [
        "autio niitty",
        "joku niitty",
        "niitty",
        "niitty tai pelto",
        "niitty tms",
        "niittymaa",
        "ruohomaa",
        "ruohoniitty",
        "suoniitty"
      ],
      area("#d2ffaa", "none")
    ],
    [
      "autio pelto",
      [
        "autio pelto",
        "entinen pelto",
        "pelto",
        "pelto- ja niittymaata",
        "peltoalue"
      ],
      area("#fff096", "none")
    ],
    ["puro", ["puro"], area("#0000ff", "none")],
    ["puutarha", ["puutarha"], area("#d6f9cf", "#5aea41")],
    ["rakennelma", ["rakennelma"], area("#ff0000", "none")],
    [
      "päärakennus",
      ["päärakennus", "rakennus", "rakennus + tontti"],
      area("#ffa082", "none")
    ],
    ["riihipiha", ["riihipiha"], area("#f4e4e4", "#cc7c7c")],
    [
      "talo- tai navettatontti",
      [
        "talo- tai navettatontti",
        "talon maata",
        "talon tontti",
        "uusi talon tontti",
        "uusi tontti"
      ],
      area("#ff96ff", "#ff00ff")
    ],
    ["talouspiha", ["talouspiha"], area("#feeefc", "#faaaf1")],
    ["tehdasalue", ["tehdasalue"], area("#ffcccc", "#ff8080")],
    ["tontti", ["tontti"], area("#ff00ff", "none")],
    [
      "torpan maata",
      ["torpan maata", "torpan tontti"],
      area("#aadeda", "#88d0cb")
    ],
    ["varasto", ["varasto"], area("#a0a0a0", "none")],
    ["vesisto", ["vesisto"], area("#c7ebf6", "#005082")],
    ["kartta puuttuu", ["kartta puuttuu"], line("#000000", 1)]
  ],
  line: [
    ["aita", ["aita"], line("#e13411", 1.5, "4 3", "fence")],
    [
      "iso laituri",
      ["iso laituri", "laituri"],
      line("#e69800", 2, undefined, "dots")
    ],
    ["pato", ["pato"], line("#64b164", 2, undefined, "dots")],
    ["polku", ["polku"], line("#ff3411", 2, undefined, "dots")],
    ["silta", ["silta"], line("#ff3411", 3, undefined, "dots")],
    ["iso joki", ["iso joki", "joki"], line("#6677cd", 2.0)],
    ["kunnan raja", ["kunnan raja", "kunnanraja"], line("#ff3411", 3.0)],
    ["kylänraja", ["kylänraja"], line("#820e68", 1.5)],
    ["kirkon raja", ["kirkon raja"], line("#b400b4", 1.5)],
    [
      "laivanreitti",
      ["laivanreitti", "laivareitti"],
      line("#1e7fdf", 2.0, "5.5 2.75 0.55 2.75")
    ],
    ["iso maantie", ["iso maantie", "maantie", "tie"], line("#000000", 1.5)],
    ["pitkospuut", ["Pitkospuut"], line("#ff3411", 1.5, "5.5 2.75 2.75 5.5")],
    ["portti", ["portti"], line("#e65500", 2.0)],
    ["puro", ["puro"], line("#6677cd", 1.5)],
    [
      "entinen talonraja",
      ["entinen talonraja", "talonraja"],
      line("#a00a78", 1.5)
    ],
    [
      "ruovikko- tai muu raja",
      ["ruovikko- tai muu raja"],
      line("#800000", 1.5)
    ],
    ["joku raja", ["joku raja"], line("#820e68", 1.5, "2.2 3.3")]
  ],
  point: [
    [
      "tiili- tai kalkkiuuni",
      ["tiili- tai kalkkiuuni"],
      point("target", "#dc0000")
    ],
    ["kaivo", ["kaivo"], point("target", "#0000ff")],
    ["ruukki", ["ruukki"], point("diamond", "#28c855")],
    ["ruukin asunto", ["ruukin asunto"], point("diamond", "#fac8c8")],
    ["mylly", ["mylly"], point("mill", "#0000dc")],
    ["tuulimylly", ["tuulimylly"], point("mill", "#dc0000")],
    ["vesimylly", ["vesimylly"], point("mill", "#00ff00")],
    ["puoti", ["puoti"], point("shop", "#730033")],
    ["kirkko", ["kirkko"], point("cross", "#a842ff")],
    ["kellotapuli", ["kellotapuli"], point("outlinedCross", "#a842ff")],
    ["seiväs", ["seiväs"], point("pole", "#ff0000")],
    ["tienviitta", ["tienviitta"], point("arrow", "#fae600")],
    ["rajapyykki", ["rajapyykki"], point("triangle", "#d70033")],
    ["lähde", ["lähde"], point("ring", "#0000e1")],
    ["apaja", ["apaja"], point("x", "#0000dc")],
    [
      "maa- tai merimerkki",
      ["maa- tai merimerkki"],
      point("outlinedSquare", "#0000dc")
    ],
    ["0", ["0"], point("dot", "#000000")],
    ["puu", ["puu"], point("tree", "#008000")],
    ["havupuu", ["havupuu"], point("conifer", "#008000")],
    ["lehtipuu", ["lehtipuu"], point("deciduous", "#008000")],
    ["kivi", ["kivi"], point("triangle", "#555555")],
    ["ankkuripaikka", ["ankkuripaikka"], point("anchor", "#000000")],
    ["saari", ["saari"], point("island", "#008080")]
  ]
}

export function getLandscapeHistoryLegendEntry(
  group: LandscapeHistorySymbolGroup,
  category?: string
) {
  const key = category?.trim().toLowerCase()
  if (!key) return undefined
  return landscapeHistoryLegend[group].findLast(([, categories]) =>
    categories.some((value) => value.toLowerCase() === key)
  )
}

export function landscapeHistorySymbolGroup(
  geometryType: string
): LandscapeHistorySymbolGroup {
  if (geometryType.endsWith("Polygon")) return "area"
  if (geometryType.endsWith("LineString")) return "line"
  return "point"
}
