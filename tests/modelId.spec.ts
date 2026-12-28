import { expect, test } from "@playwright/test"
import { ModelFeature } from "../src/common/3dModels.types"
import { getFeatureUniqueLayerID } from "../src/common/util/featureParser"
import { standaloneModels } from "../src/common/util/standaloneModels"
import data from "../src/3d/3d.json"

test("Sketchfab IDs are unique even when models share a registry item", () => {
  const models = data.features as ModelFeature[]
  const ids = models.map(getFeatureUniqueLayerID)
  expect(new Set(ids).size).toBe(models.length)
  for (const id of ids) expect(id).toMatch(/^[a-f0-9]{32}$/)

  const sameSite = models.filter(
    (model) => model.properties.registryItem.id === 1000031723
  )
  expect(sameSite.length).toBeGreaterThan(1)
  expect(standaloneModels(sameSite, [], [])).toHaveLength(1)
})
