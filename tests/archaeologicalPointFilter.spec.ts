import { expect, test } from "@playwright/test"
import { matchesArchaeologicalPoint as matches } from "../src/map/layer/archaeologicalPointFilter"

// PMTiles filter vocabulary: type bit 0 and dating bit 11 mean "ei määritelty".
const unspecifiedType = 1
const unspecifiedDating = 1 << 11
const burial = 1 << 3
const bronzeAge = 1 << 4

test("Santala and Pullanvuori match unspecified filters when both masks are zero", () => {
  expect(matches(0, 0, unspecifiedType, unspecifiedDating)).toBe(true)
  expect(matches(0, 0, burial, unspecifiedDating)).toBe(false)
  expect(matches(0, 0, unspecifiedType, bronzeAge)).toBe(false)
  expect(matches(0, 0, 0, unspecifiedDating)).toBe(false)
  expect(matches(0, 0, unspecifiedType, 0)).toBe(false)
})

test("Missing values only affect the corresponding filter", () => {
  expect(matches(burial, 0, burial, unspecifiedDating)).toBe(true)
  expect(matches(0, bronzeAge, unspecifiedType, bronzeAge)).toBe(true)
  expect(matches(burial, 0, unspecifiedType, unspecifiedDating)).toBe(false)
  expect(matches(0, bronzeAge, unspecifiedType, unspecifiedDating)).toBe(false)
  expect(matches(burial, bronzeAge, burial, bronzeAge)).toBe(true)
})
