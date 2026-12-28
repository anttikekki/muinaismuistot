import { expect, test } from "@playwright/test"
import { createTileLoadingTracker } from "../src/map/loadingTracker"

test("overlapping tile requests count as one loading job", () => {
  const events: boolean[] = []
  const track = createTileLoadingTracker((loading) => events.push(loading))
  track(true)
  track(true)
  track(false)
  expect(events).toEqual([true])
  track(false)
  expect(events).toEqual([true, false])

  // An unmatched completion must not hide a subsequent request.
  track(false)
  track(true)
  track(false)
  expect(events).toEqual([true, false, true, false])
})
