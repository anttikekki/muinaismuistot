import { Form } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { LayerGroup } from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

export function Parishes1938Panel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { enabled, opacity, showNames } = useAppSelector((s) => s.parishes1938)
  const layerGroup = LayerGroup.Parishes1938
  return (
    <LayerPanel
      layerGroup={layerGroup}
      enabled={enabled}
      title={t("settings.parishes1938.title")}
    >
      <p className="small">{t("settings.parishes1938.description")}</p>
      <Form.Check
        id="parishes1938Names"
        className="mb-3"
        disabled={!enabled}
        label={t("settings.parishes1938.names")}
        checked={showNames}
        onChange={(event) =>
          dispatch(actions.showParishNames(event.target.checked))
        }
      />
      <LayerTransparencyInput
        layerGroup={layerGroup}
        opacity={opacity}
        disabled={!enabled}
      />
    </LayerPanel>
  )
}
