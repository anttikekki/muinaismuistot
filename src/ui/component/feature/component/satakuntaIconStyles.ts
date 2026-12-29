import { LounaistietoLayer } from "../../../../common/layers.types"
import { layerIconStyles, type IconStyle } from "./layerIconStyles"

const black = "#000000"
const gray = "#828282"

function point(
  type: IconStyle["type"],
  fillColor: string,
  strokeColor = black
): IconStyle {
  return { type, fillColor, strokeColor }
}

function area(fillColor: string, strokeColor = black): IconStyle {
  return { type: "square", fillColor, fillOpacity: 0.7, strokeColor }
}

function pattern(
  patternColor: string,
  strokeColor = black,
  fillColor?: string,
  fillPattern: IconStyle["fillPattern"] = "slash"
): IconStyle {
  return {
    type: "square",
    patternColor,
    fillPattern,
    fillColor,
    fillOpacity: 0.7,
    strokeColor
  }
}

const graySquare = point("square", gray)

// GeoServer GetStyles rules for the Satakunta WMS, keyed by kohdeluokk.
// The point and settlement layers share the same style. GeoServer currently
// renders unavailable external point symbols as gray squares.
export const satakuntaPointIconStyles: Record<string, IconStyle> = {
  asuntoalue: point("circle", "#e6d900"),
  asuinrakennus: point("circle", "#f48dff"),
  hallintorakennus: point("circle", black),
  huvila: point("circle", "#ff5fff"),
  kalastustila: point("fishing", "#5953f0", "#5953f0"),
  kanavauoma: point("circle", "#405fff"),
  kartano: point("circle", "#ff7864"),
  kirkko: point("cross", "#a842ff"),
  "kirkollinen rakennus": point("cross", "#ff4200"),
  koulu: graySquare,
  kulttuurimaisema: graySquare,
  liikerakennus: point("square", black),
  linna: graySquare,
  maatalousrakennus: point("circle", "#28c855"),
  meijeri: point("square", "#28c855"),
  merenkulku: point("square", "#0000dc"),
  muinaisjäännös: point("circle", "#e69600"),
  museo: graySquare,
  mylly: graySquare,
  palvelurakennus: point("circle", "#c82828"),
  pappila: point("circledCross", "#e08dff"),
  rautatieasema: graySquare,
  saha: graySquare,
  satama: { type: "anchor", strokeColor: "#0931f2" },
  seurojentalo: point("circle", "#5028b4"),
  silta: graySquare,
  torppa: point("circle", "#8dc0ff"),
  voimalaitos: graySquare
}

export const satakuntaAreaIconStyles: Record<string, IconStyle> = {
  asuinrakennus: area("#e08dff", "#646400"),
  asuntoalue: area("#e6d900", "#646400"),
  hallintorakennus: area(black, "#646400"),
  "historiallinen tie": area("#ffeabe"),
  huvila: area("#ff5fff"),
  "huvila-alue": pattern("#ff5fff", "#ff5fff"),
  kalastustila: pattern("#0000dc", "#0000dc"),
  kartano: pattern("#ff7864", "#ff7864"),
  kirkko: area("#a842ff"),
  "kirkollinen rakennus": area("#ff4200"),
  koulu: area("#c82828"),
  kulttuurimaisema: pattern("#c82828", "#c82828"),
  kylä: area("#813b3b"),
  liikerakennus: area("#00c864"),
  linna: area(gray),
  maatalousrakennus: pattern("#28c855"),
  meijeri: area("#ffffff"),
  merenkulku: area("#0000ff"),
  muinaisjäännös: area("#e69600"),
  museo: area("#50641e"),
  mylly: area("#969646", "#0000dc"),
  palvelurakennus: area("#c82828"),
  pappila: area("#e08dff"),
  puisto: pattern("#00b446", black, undefined, "rings"),
  rautatieasema: pattern(gray),
  saha: pattern(gray, black, black),
  satama: pattern(gray, black, "#0000ff"),
  seurojentalo: area("#5028b4"),
  silta: area("#d2d2d2"),
  tehdasalue: pattern(gray, black, undefined, "rings"),
  torppa: area("#8dc0ff"),
  voimalaitos: area("#fafa00")
}

export function getSatakuntaIconStyle(
  layer: LounaistietoLayer,
  category?: string
) {
  switch (layer) {
    case LounaistietoLayer.HeritageAreas:
      return (
        (category && Object.hasOwn(satakuntaAreaIconStyles, category)
          ? satakuntaAreaIconStyles[category]
          : undefined) ?? layerIconStyles[layer]
      )
    case LounaistietoLayer.HeritageSites:
    case LounaistietoLayer.HeritageSettlements:
      return (
        (category && Object.hasOwn(satakuntaPointIconStyles, category)
          ? satakuntaPointIconStyles[category]
          : undefined) ?? layerIconStyles[layer]
      )
    default:
      return null
  }
}
