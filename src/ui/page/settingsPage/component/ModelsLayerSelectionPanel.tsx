import React from "react"
import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppSelector } from "../../../../store/hooks"
import { LayerGroup, ModelLayer } from "../../../../common/layers.types"
import { LayerIcon } from "../../../component/feature/component/Icon"
import { LayerPanel } from "./LayerPanel"

export const ModelsLayerSelectionPanel: React.FC = () => {
  const { t } = useTranslation()
  const { enabled } = useAppSelector((settings) => settings.models)

  const title = t(`settings.3Dmodels.title`)

  return (
    <LayerPanel layerGroup={LayerGroup.Models} title={title} enabled={enabled}>
      <Form>
        <h6>
          <Trans
            i18nKey="data.register.nameWithLink.3Dmodels"
            components={{ a: <a /> }}
          />
        </h6>
        <p>{t("settings.3Dmodels.description")}</p>
        <Form.Group className="mb-3">
          <div className="ms-3">
            <LayerIcon layer={ModelLayer.ModelLayer} />
            <span>{t(`common.features.3D-malli`)}</span>
          </div>
        </Form.Group>
      </Form>
    </LayerPanel>
  )
}
