import { expect, test } from "@playwright/test"
import Feature from "ol/Feature"
import MultiPolygon from "ol/geom/MultiPolygon"
import VectorSource from "ol/source/Vector"
import { prepareParishes } from "../src/map/layer/Parishes1938Layer"

test("parish boundaries retain unnamed areas and combine aliases into one label", () => {
  function area(x: number, name: string) {
    return new Feature({
      geometry: new MultiPolygon([
        [
          [
            [x, 0],
            [x + 10, 0],
            [x + 10, 10],
            [x, 10],
            [x, 0]
          ]
        ]
      ]),
      NIMI: name
    })
  }
  const source = new VectorSource({
    features: [area(0, "Inkoo"), area(0, "Ingå (Inkoo)"), area(10, " ")]
  })
  prepareParishes(source)
  const features = source.getFeatures()
  expect(features).toHaveLength(3)
  const labels = features.filter((f) => f.get("label"))
  expect(labels).toHaveLength(1)
  expect(labels[0].get("label").split(" / ").sort()).toEqual(["Ingå", "Inkoo"])
  expect(labels[0].getGeometry()?.getCoordinates()).toEqual([5, 5])
})
