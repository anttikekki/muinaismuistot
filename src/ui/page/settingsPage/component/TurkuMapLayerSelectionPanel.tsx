import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { LayerGroup, TurkuHistoricalMap } from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

const groups = ["address", "office", "master", "aerial"].map((group) => ({
  group,
  maps: Object.entries(TurkuHistoricalMap).filter(([id]) =>
    id.startsWith(group + "_")
  )
}))

export function TurkuMapLayerSelectionPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayer, enabled, opacity } = useAppSelector((s) => s.turku)

  return (
    <LayerPanel
      layerGroup={LayerGroup.Turku}
      title={t("settings.turku.title")}
      enabled={enabled}
    >
      <Form>
        {groups.map(({ group, maps }) => (
          <fieldset key={group} className="mb-3" disabled={!enabled}>
            <legend className="h6">{t(`settings.turku.${group}`)}</legend>
            <div className="row row-cols-3 g-1">
              {maps.map(([id, layer]) => (
                <div key={id}>
                  <Form.Check
                    type="radio"
                    name="turkuHistoricalMap"
                    id={`turkuHistoricalMap-${id}`}
                    checked={selectedLayer === layer}
                    onChange={() =>
                      dispatch(
                        actions.selectVisibleLayers({
                          layerGroup: LayerGroup.Turku,
                          layer
                        })
                      )
                    }
                    label={layer
                      .slice(layer.lastIndexOf(" ") + 1)
                      .replace("-", "–")}
                  />
                </div>
              ))}
            </div>
            {group === "aerial" && (
              <Form.Text>{t("settings.turku.coverage")}</Form.Text>
            )}
          </fieldset>
        ))}
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Turku}
          disabled={!enabled}
        />
        <Form.Text>
          <Trans
            i18nKey="mapAttribution.sources.turku"
            components={{ a: <a target="_blank" rel="noreferrer" /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}
