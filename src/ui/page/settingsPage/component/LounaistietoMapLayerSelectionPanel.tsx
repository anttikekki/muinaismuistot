import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import {
  LayerGroup,
  LounaistietoHistoricalMap,
  LounaistietoLayer
} from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { toggleSelection } from "../../../util"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

export function LounaistietoMapLayerSelectionPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayers, historicalMap, enabled, opacity } = useAppSelector(
    (s) => s.lounaistieto
  )

  function checkbox(layer: LounaistietoLayer) {
    return (
      <Form.Check
        id={`lounaistieto-${layer}`}
        disabled={!enabled}
        checked={selectedLayers.includes(layer)}
        label={t(`settings.lounaistieto.${layer}`)}
        onChange={() =>
          dispatch(
            actions.selectVisibleLayers({
              layerGroup: LayerGroup.Lounaistieto,
              layers: toggleSelection(layer, selectedLayers)
            })
          )
        }
      />
    )
  }

  return (
    <LayerPanel
      layerGroup={LayerGroup.Lounaistieto}
      title={t("settings.lounaistieto.title")}
      enabled={enabled}
    >
      <Form>
        <fieldset className="mb-3">
          <legend className="h6">
            {checkbox(LounaistietoLayer.HistoricalMap)}
          </legend>
          {Object.values(LounaistietoHistoricalMap).map((map) => (
            <Form.Check
              key={map}
              className="ms-3"
              type="radio"
              name="lounaistietoHistoricalMap"
              id={`lounaistietoHistoricalMap-${map}`}
              disabled={
                !enabled ||
                !selectedLayers.includes(LounaistietoLayer.HistoricalMap)
              }
              checked={historicalMap === map}
              onChange={() =>
                dispatch(actions.selectLounaistietoHistoricalMap(map))
              }
              label={t(`settings.lounaistieto.${map}`)}
            />
          ))}
          <Form.Text>{t("settings.lounaistieto.coverage")}</Form.Text>
        </fieldset>
        <Form.Group className="mb-3">
          {checkbox(LounaistietoLayer.Roads)}
          {checkbox(LounaistietoLayer.Shoreline)}
        </Form.Group>
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Lounaistieto}
          disabled={!enabled}
        />
        <Form.Text>
          <Trans
            i18nKey="mapAttribution.sources.lounaistieto"
            components={{ a: <a target="_blank" rel="noreferrer" /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}
