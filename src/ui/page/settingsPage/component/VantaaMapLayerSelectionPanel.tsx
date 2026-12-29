import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import {
  LayerGroup,
  VantaaHistoricalMap
} from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

export function VantaaMapLayerSelectionPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayer, enabled, opacity } = useAppSelector((s) => s.vantaa)

  return (
    <LayerPanel
      layerGroup={LayerGroup.Vantaa}
      title={t("settings.vantaa.title")}
      enabled={enabled}
    >
      <Form>
        <fieldset className="mb-3" disabled={!enabled}>
          <legend className="h6">{t("settings.vantaa.historicalMap")}</legend>
          {Object.values(VantaaHistoricalMap).map((layer) => (
            <Form.Check
              key={layer}
              className="ms-3"
              type="radio"
              name="vantaaHistoricalMap"
              id={`vantaaHistoricalMap-${layer}`}
              checked={selectedLayer === layer}
              onChange={() =>
                dispatch(
                  actions.selectVisibleLayers({
                    layerGroup: LayerGroup.Vantaa,
                    layer
                  })
                )
              }
              label={t(`settings.vantaa.layer.${layer}`)}
            />
          ))}
        </fieldset>
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Vantaa}
          disabled={!enabled}
        />
        <Form.Text>
          <Trans
            i18nKey="mapAttribution.sources.vantaa"
            components={{ a: <a target="_blank" rel="noreferrer" /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}
