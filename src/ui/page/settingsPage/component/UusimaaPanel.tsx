import { Form } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { LayerGroup, UusimaaLayer } from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { toggleSelection } from "../../../util"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

export function UusimaaPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayers, enabled, opacity } = useAppSelector((s) => s.uusimaa)
  const layerGroup = LayerGroup.Uusimaa
  return (
    <LayerPanel
      layerGroup={layerGroup}
      enabled={enabled}
      title={t("settings.uusimaa.title")}
    >
      <p className="small mb-2">{t("settings.uusimaa.description")}</p>
      <fieldset disabled={!enabled} className="mb-3">
        {Object.values(UusimaaLayer).map((layer) => (
          <Form.Check
            key={layer}
            id={`uusimaa-${layer}`}
            label={t(`settings.uusimaa.${layer}`)}
            checked={selectedLayers.includes(layer)}
            onChange={() =>
              dispatch(
                actions.selectVisibleLayers({
                  layerGroup,
                  layers: toggleSelection(layer, selectedLayers)
                })
              )
            }
          />
        ))}
      </fieldset>
      <LayerTransparencyInput
        layerGroup={layerGroup}
        opacity={opacity}
        disabled={!enabled}
      />
      <Form.Text>
        <a
          href="https://uudenmaanliitto.fi/tietoa-uudestamaasta/kartat-ja-paikkatieto/"
          target="_blank"
          rel="noreferrer"
        >
          {t("settings.uusimaa.source")} · {t("settings.uusimaa.usage")}
        </a>
      </Form.Text>
    </LayerPanel>
  )
}
