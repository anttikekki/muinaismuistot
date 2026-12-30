import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import {
  LayerGroup,
  MMLPohjakarttaLayer,
  MMLVanhatKartatLayer
} from "../../../../common/layers.types"
import { actions } from "../../../../store/settingsSlice"
import { LayerTransparencyInput } from "./LayerTransparencyInput"
import { LayerPanel } from "./LayerPanel"

const topografisetKartat = [
  MMLVanhatKartatLayer.Venäläinen_topografinen_kartta_1870_1944,
  MMLVanhatKartatLayer.Venäläinen_topografinen_kartta_1871_1919,
  MMLVanhatKartatLayer.Venäläinen_topografinen_kartta_1916_1917,
  MMLVanhatKartatLayer.Venäläinen_topografinen_kartta_192x
]

const yleiskartat = [
  MMLVanhatKartatLayer.Yleiskartta_1863_1879,
  MMLVanhatKartatLayer.Yleiskartta_1880_1899,
  MMLVanhatKartatLayer.Yleiskartta_1900_1919,
  MMLVanhatKartatLayer.Yleiskartta_1920_1939,
  MMLVanhatKartatLayer.Yleiskartta_1940_1972,
  MMLVanhatKartatLayer.Yleiskartta_1954_1975,
  MMLVanhatKartatLayer.Yleiskartta_1983_1992,
  MMLVanhatKartatLayer.Yleiskartta_1996,
  MMLVanhatKartatLayer.Yleiskartta_2000
]

const pitäjäkartat = [MMLVanhatKartatLayer.Pitäjäkartta_1912_1968]
const taloudellinenKartta = [
  MMLVanhatKartatLayer.Taloudellinen_kartta_1911_1970
]

const maastokartat = [
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_100k_1928_1947,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_100k_1948_1989,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_20k_1924_1948,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_20k_1947_1959,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_20k_1960_1969,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_20k_1970_1979,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_20k_1980_1997,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_50k_1922_1946,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_50k_1964_2006,
  MMLVanhatKartatLayer.Maasto_perus_topografinen_kartta_50k_2005_2020
]

const historicalMapSections = [
  ["topografisetKartat", topografisetKartat],
  ["yleiskartta", yleiskartat],
  ["pitäjänkartasto", pitäjäkartat],
  ["taloudellinenKartta", taloudellinenKartta],
  ["maastokartat", maastokartat]
] as const

export function MMLMapLayerSelectionPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { enabled, selectedLayer } = useAppSelector(
    (settings) => settings.maanmittauslaitos.basemap
  )
  const layerGroup = LayerGroup.MMLPohjakartta

  return (
    <LayerPanel
      layerGroup={layerGroup}
      title={t("settings.mml.title")}
      enabled={enabled}
    >
      <Form>
        <Form.Group className="mb-3">
          {Object.values(MMLPohjakarttaLayer).map((layer) => (
            <Form.Check
              type="radio"
              name="MMLPohjakarttaLayer"
              id={layer}
              key={layer}
              onChange={() =>
                dispatch(actions.selectVisibleLayers({ layerGroup, layer }))
              }
              checked={layer === selectedLayer}
              label={t(`settings.mml.basemap.layer.${layer}`)}
              disabled={!enabled}
            />
          ))}
        </Form.Group>
        <Form.Text>
          <Trans i18nKey="settings.mml.licence" components={{ a: <a /> }} />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}

export function MMLHistoricalMapLayerSelectionPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { enabled, opacity, selectedLayers } = useAppSelector(
    (settings) => settings.maanmittauslaitos.vanhatKartat
  )
  const layerGroup = LayerGroup.MMLVanhatKartat

  return (
    <LayerPanel
      layerGroup={layerGroup}
      title={t("settings.mml.vanhatKartat.title")}
      enabled={enabled}
    >
      <Form>
        <p>{t("settings.mml.vanhatKartat.coverage.intro")}</p>
        {historicalMapSections.map(([section, layers]) => (
          <Form.Group key={section} className="mb-3">
            <h6>
              <Trans
                i18nKey={`settings.mml.vanhatKartat.section.${section}`}
                components={{ a: <a /> }}
              />
            </h6>
            {section !== "topografisetKartat" && (
              <p className="small text-body-secondary mb-2">
                {t(`settings.mml.vanhatKartat.coverage.${section}`)}
              </p>
            )}
            {layers.map((layer) => (
              <div key={layer} className="ms-3">
                <Form.Check
                  type="radio"
                  name="MMLVanhatKartatLayer"
                  id={layer}
                  aria-describedby={
                    section === "topografisetKartat"
                      ? `coverage-${layer}`
                      : undefined
                  }
                  onChange={() =>
                    dispatch(
                      actions.selectVisibleLayers({
                        layerGroup,
                        layers: [layer]
                      })
                    )
                  }
                  checked={selectedLayers.includes(layer)}
                  label={t(`settings.mml.vanhatKartat.layer.${layer}`)}
                  disabled={!enabled}
                />
                {section === "topografisetKartat" && (
                  <p
                    id={`coverage-${layer}`}
                    className="small text-body-secondary ms-4 mb-2"
                  >
                    {t(`settings.mml.vanhatKartat.coverage.${layer}`)}
                  </p>
                )}
              </div>
            ))}
          </Form.Group>
        ))}
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={layerGroup}
          disabled={!enabled}
        />
        <Form.Text>
          <Trans
            i18nKey="settings.mml.vanhatKartat.source"
            components={{ a: <a target="_blank" rel="noreferrer" /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}
