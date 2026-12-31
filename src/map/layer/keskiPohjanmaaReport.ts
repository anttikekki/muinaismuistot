import type { Feature } from "geojson"
import type { InventoryFeature } from "../../common/inventory"
import { InventoryLayer as Layer } from "../../common/layers.types"

// The WFS omits names. Match its features to the council’s combined map
// (4 Aug 2021) and the table in section 7.5 of the 2016 phase IV plan.
// Check the lower bounds in EPSG:3067 in case IDs change on republication.
type Entry = [
  minX: number,
  minY: number,
  name: string,
  municipality: string,
  planCode: string,
  source: string,
  page: number,
  secondPage?: number
]

// References listed under “Merkintäperuste” in the plan report.
const regional =
  "Keski-Pohjanmaan arvokkaat maisema- ja kulttuurialueet (Keski-Pohjanmaan liitto ja Sigma Konsultit, 2001)"
const inventory =
  "Valtakunnallisesti merkittävät kulttuurihistorialliset ympäristöt (Museovirasto ja ympäristöministeriö, 1993). Kohde jäi pois vuoden 2009 RKY-inventoinnista."
const landscape = "Arvokkaat maisema-alueet (ympäristöministeriö, 1992)"
const regionalAndInventory = `${regional}. ${inventory}`
const landscapeAndInventory = `${landscape}. ${inventory}`
const river = `${inventory} Vetelin osuudella perusteena on lisäksi ${landscape}.`
const rail =
  "Pohjois-Pohjanmaan maakuntakaavan selvitykset ja Keski-Pohjanmaan II vaihekaava"
const road = "Pohjanmaan kautta (Tiemuseon julkaisuja 15, Tielaitos, 1997)"

// prettier-ignore
const entries: Record<string, Entry> = {
  m16004pi529: [316503, 7085232, "Räbbin taloryhmä", "Kokkola", "272_155", regional, 49],
  m16004pi530: [317602, 7087331, "Rimmin alue", "Kokkola", "272_154", regional, 49],
  m16004pi531: [312604, 7092529, "Möllerin talot ympäristöineen", "Kokkola", "272_156", regional, 49],
  m16004pi532: [324561, 7074805, "Rita, kylätie ja vanha rakennuskanta", "Kokkola", "272_169", inventory, 49],
  m16004pi533: [333999, 7076397, "Pajalan taloryhmä", "Kokkola", "272_171", regional, 49],
  m16004pi534: [334492, 7089763, "Puukangas", "Kokkola", "272_172", regional, 49],
  m16004pi535: [308695, 7086084, "Tullimäen alue", "Kokkola", "272_143", regional, 48],
  m16004pi536: [309144, 7082796, "Junnila", "Kokkola", "272_144", regional, 48],
  m16004pi537: [309669, 7084666, "Kruunuvoudin talo (Meren talo)", "Kokkola", "272_147", inventory, 48],
  m16004pi538: [304282, 7085879, "Ykspihlajan satamakonttori", "Kokkola", "272_148", inventory, 48],
  m16004pi539: [355114, 7021161, "Haukan pihapiiri", "Perho", "584_147", regional, 50],
  m16004pi540: [321630, 7092705, "Rytikarin kalasatama", "Kokkola", "272_167", inventory, 49],
  m16004vi1: [361568, 7087828, "Kannuksen pikkurata", "Kannus", "217_144", rail, 47],
  m16004vi2: [317622, 7087529, "Pohjanmaan rantatie, Vitikka–Ruotsalo", "Kokkola", "272_161", road, 49],
  m16004os19: [363033, 7033983, "Töppösenluolikot", "Halsua", "74_141", regional, 47],
  m16004os20: [335522, 7054447, "Tastulanjärvi", "Kaustinen", "236_142", regional, 48],
  m16004os21: [319268, 7087667, "Ruotsalon kyläalue", "Kokkola", "272_164", regional, 49],
  m16004os22: [321933, 7100365, "Vattaja", "Kokkola", "272_177", regional, 50],
  m16004os23: [361813, 7019963, "Penninkijoki–Hangasneva–Säästöpiirineva", "Halsua, Perho", "74_142, 584_142", regional, 47, 50],
  m16004os24: [372743, 7017084, "Perhon järvimaisema-alue", "Perho", "584_141", regional, 50],
  m16004os25: [379125, 7012330, "Salmelanharju", "Perho", "584_143", regional, 50],
  m16004os26: [323710, 7094297, "Marinkaisten ja Ala-Viirteen välinen kulttuurimaisema ja Lohtajanjokilaakso", "Kokkola", "272_163", regional, 49],
  m16004os27: [327113, 7094603, "Marinkaisten ja Ala-Viirteen välinen kulttuurimaisema ja Lohtajanjokilaakso", "Kokkola", "272_163", regional, 49],
  m16004os28: [327025, 7105900, "Ala-Viirteen saaristo", "Kokkola", "272_175", regional, 50],
  m16004os29: [375961, 7035108, "Lestijärven kulttuurimaisema", "Lestijärvi", "421_142", regional, 50],
  m16004os30: [383333, 7040139, "Lestijärvi", "Lestijärvi", "421_141", landscape, 50],
  m16004os31: [355029, 7037228, "Halsuanjärvi", "Halsua", "74_144", regional, 47],
  m16004os32: [356477, 7038908, "Halsuan maisema-alue", "Halsua", "74_145", regional, 47],
  m16004os33: [333773, 7106025, "Maa-Kannuskarinlahti", "Kokkola", "272_176", regional, 50],
  m16004os34: [360508, 7088501, "Leppilammenkylä", "Kannus", "217_143", regional, 47],
  m16004os35: [326082, 7056992, "Salonkylä", "Kaustinen", "236_145", regional, 48],
  m16004os36: [296912, 7081207, "Öjan kulttuurimaisema-alue", "Kokkola", "272_152", landscape, 48],
  m16004os37: [311349, 7087046, "Rödsön kylä", "Kokkola", "272_153", regional, 49],
  m16004os38: [319602, 7083185, "Peltokorpi", "Kokkola", "272_170", regional, 49],
  m16004os39: [373786, 7051073, "Syrin kylämaisema", "Lestijärvi", "421_144", regional, 50],
  m16004os40: [387013, 7038349, "Similänperän peltoaukea", "Lestijärvi", "421_145", regional, 50],
  m16004os41: [386355, 7028451, "Valkealamminneva–Lehtosenjärvi", "Lestijärvi", "421_146", regional, 50],
  m16004os42: [389473, 7029570, "Valkealamminneva–Lehtosenjärvi", "Lestijärvi", "421_146", regional, 50],
  m16004os43: [373863, 7005821, "Möttönen", "Perho", "584_145", regional, 50],
  m16004os44: [383208, 7010730, "Kuusjärvi", "Perho", "584_146", regional, 50],
  m16004os45: [340963, 7069315, "Alikylä", "Kokkola", "272_181", regional, 50],
  m16004os46: [338329, 7031370, "Räyrinkijärvi", "Veteli", "924_142", regional, 51],
  m16004os47: [358758, 7067533, "Hongistonjärvet", "Toholampi", "849_142", regional, 51],
  m16004os48: [378903, 7010256, "Kärmelampi", "Perho", "584_148", regional, 51],
  m16004os49: [293181, 7086605, "Kokkolan–Kälviän ulkosaaristo", "Kokkola", "272_141", regional, 48],
  m16004os50: [329588, 7035502, "Perhonjoen kulttuurimaisema", "Kaustinen, Veteli", "236_141, 924_141", river, 48, 51],
  m16004os51: [322359, 7082507, "Kälviänjoen kulttuurimaisema", "Kokkola", "272_166", regional, 49],
  m16004os52: [330782, 7058381, "Jylhä, Metsäkylä", "Kaustinen", "236_143", regionalAndInventory, 48],
  m16004os53: [311018, 7074760, "Sokojan peltoaukea", "Kokkola", "272_145", regional, 48],
  m16004os54: [322565, 7091874, "Marinkaisten ja Ala-Viirteen välinen kulttuurimaisema ja Lohtajanjokilaakso", "Kokkola", "272_163", regional, 49],
  m16004os55: [364688, 7055033, "Härkänevan pika-asutus", "Toholampi", "849_143", regional, 51],
  m16004os56: [334653, 7057446, "Jylhä, Metsäkylä", "Kaustinen", "236_143", regionalAndInventory, 48],
  m16004os57: [309027, 7074505, "Sokojan peltoaukea", "Kokkola", "272_145", regional, 48],
  m16004os58: [313265, 7074154, "Sokojan peltoaukea", "Kokkola", "272_145", regional, 48],
  m16004os59: [350477, 7055737, "Ullavanjärvi", "Kokkola", "272_180", regional, 50],
  m16004os60: [342258, 7084326, "Lestijokivarren kulttuurimaisema", "Kannus", "217_141", landscapeAndInventory, 47],
  m16004os61: [347076, 7087993, "Kannuksen keskustan kohteet", "Kannus", "217_142", regionalAndInventory, 47],
  m16004os62: [365372, 7053216, "Lestijokivarren kulttuurimaisema", "Toholampi", "849_141", regional, 51],
}

const report =
  "https://www.keski-pohjanmaa.fi/dl/383/aae69f/Keski-Pohjanmaan%20IV%20vaihemaakuntakaavan%20kaavaselostus_vahvistettu22062016.pdf"

export function readKeskiPohjanmaaFeature(
  feature: Feature,
  inventoryLayer: Layer
): InventoryFeature[] {
  const { properties: p, geometry, bbox } = feature
  if (p?.kaavaTunnus !== "m16004" || !p.kuvaus?.startsWith("Maakun") || !bbox)
    return []
  const entry = entries[p.kohdeTunnus]
  if (
    !entry ||
    entry[0] !== Math.round(bbox[0]) ||
    entry[1] !== Math.round(bbox[1])
  )
    return []
  const [, , name, municipality, siteId, project, page, secondPage] = entry
  const reports = [`${report}#page=${page}`]
  if (secondPage) reports.push(`${report}#page=${secondPage}`)
  return [
    {
      type: "Feature",
      id: `${inventoryLayer}.${p.kohdeTunnus}`,
      geometry,
      models: [],
      maisemanMuisti: [],
      properties: {
        inventoryLayer,
        name,
        municipality,
        siteId,
        reports,
        project,
        areaHa:
          inventoryLayer === Layer.KeskiPohjanmaaAreas && p.SHAPE_Area > 0
            ? p.SHAPE_Area / 10000
            : undefined,
        lengthM:
          inventoryLayer === Layer.KeskiPohjanmaaRoutes
            ? p.SHAPE_Length
            : undefined
      }
    }
  ]
}
