import { expect, test } from "@playwright/test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MuseovirastoLayer } from "../src/common/layers.types"
import {
  ViabundusFeatureType,
  ViabundusRoadCertainty,
  ViabundusRoadType
} from "../src/common/viabundus.types"
import {
  LayerIcon,
  ViabundusFeatureIcon
} from "../src/ui/component/feature/component/Icon"

test("the 3D frame preserves the area's own crosshatch pattern", () => {
  const props = { layer: MuseovirastoLayer.RKY_alue, uniqueId: "area-42" }
  const plain = renderToStaticMarkup(createElement(LayerIcon, props))
  const framed = renderToStaticMarkup(
    createElement(LayerIcon, { ...props, has3dModels: true })
  )
  expect(plain.match(/<rect /g)).toHaveLength(1)
  expect(framed.match(/<rect /g)).toHaveLength(2)
  for (const icon of [plain, framed]) {
    expect(icon).toContain('id="icon-crosshatch-area-42"')
    expect(icon).toContain('fill="url(#icon-crosshatch-area-42)"')
  }
})

test("Viabundus towns take precedence over other place symbols", () => {
  const icon = renderToStaticMarkup(
    createElement(ViabundusFeatureIcon, {
      type: ViabundusFeatureType.place,
      Is_Town: true,
      Is_Fair: true
    })
  )
  expect(icon).toContain('src="images/viabundus-kaupunki.png"')
  expect(icon).not.toContain("markkinat")
})

test("winter roads and uncertain routes use dashed lines", () => {
  function road(
    roadType: ViabundusRoadType,
    certainty?: ViabundusRoadCertainty
  ) {
    return renderToStaticMarkup(
      createElement(ViabundusFeatureIcon, {
        type: ViabundusFeatureType.road,
        roadType,
        certainty
      })
    )
  }
  expect(road(ViabundusRoadType.winter)).toContain("stroke-dasharray")
  for (const type of [ViabundusRoadType.land, ViabundusRoadType.coast]) {
    expect(road(type)).not.toContain("stroke-dasharray")
    expect(road(type, ViabundusRoadCertainty.Uncertain)).toContain(
      "stroke-dasharray"
    )
  }
})
