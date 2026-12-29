import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { LayerGroup, EspooHistoricalMap } from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

export function EspooMapLayerSelectionPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayer, enabled, opacity } = useAppSelector((s) => s.espoo)

  return (
    <LayerPanel
      layerGroup={LayerGroup.Espoo}
      title={t("settings.espoo.title")}
      enabled={enabled}
    >
      <Form>
        <fieldset className="mb-3" disabled={!enabled}>
          <legend className="h6">{t("settings.espoo.historicalMap")}</legend>
          {Object.values(EspooHistoricalMap).map((layer) => (
            <Form.Check
              key={layer}
              className="ms-3"
              type="radio"
              name="espooHistoricalMap"
              id={`espooHistoricalMap-${layer}`}
              checked={selectedLayer === layer}
              onChange={() =>
                dispatch(
                  actions.selectVisibleLayers({
                    layerGroup: LayerGroup.Espoo,
                    layer
                  })
                )
              }
              label={t(`settings.espoo.layer.${layer}`)}
            />
          ))}
        </fieldset>
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Espoo}
          disabled={!enabled}
        />
        <Form.Text>
          <Trans
            i18nKey="mapAttribution.sources.espoo"
            components={{ a: <a target="_blank" rel="noreferrer" /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}
