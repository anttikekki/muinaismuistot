import { expect, test } from "@playwright/test"
import { MuinaisjaannosTyyppi } from "../src/common/museovirasto.types"
import {
  getArkeologisenKulttuuriperinnonOpasLinkForType as typeLink,
  getArkeologisenKulttuuriperinnonOpasLinkForSubType as subtypeLink,
  getArkeologisenKulttuuriperinnonOpasLinkForAhvenanmaaType as ahvenanmaaTypeLink,
  getArkeologisenKulttuuriperinnonOpasLinkForAhvenanmaaSubType as ahvenanmaaSubtypeLink
} from "../src/common/util/wikiLinkHelper"

test("Finnish and Swedish type names link to the same guide category", () => {
  const defence = "https://akp.nba.fi/wiki;luokka;puolustus_ja_sodank%C3%A4ynti"
  expect(typeLink(MuinaisjaannosTyyppi.puolustusvarustukset)).toBe(defence)
  expect(ahvenanmaaTypeLink("Befästningsanläggningar")).toBe(defence)
  expect(ahvenanmaaTypeLink("Puolustusvarustukset")).toBe(defence)
  expect(ahvenanmaaTypeLink("Hakkaukset ja muistomerkit")).toBe(
    "https://akp.nba.fi/muut"
  )
})

test("subtype URLs encode Finnish letters and preserve category separators", () => {
  expect(subtypeLink("viljelyröykkiöt")).toBe(
    "https://akp.nba.fi/wiki;viljelyr%C3%B6ykki%C3%B6"
  )
  expect(ahvenanmaaSubtypeLink("industrilämning")).toBe(
    "https://akp.nba.fi/wiki;luokka;teollisuus"
  )
})

test("missing and unmapped values have no guide link", () => {
  expect(typeLink(MuinaisjaannosTyyppi.eiMääritelty)).toBeUndefined()
  expect(subtypeLink("virkatalot")).toBeUndefined()
  expect(subtypeLink("tuntematon alatyyppi")).toBeUndefined()
  expect(ahvenanmaaTypeLink()).toBeUndefined()
  expect(ahvenanmaaSubtypeLink(null)).toBeUndefined()
})
