import React from "react"
import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppSelector } from "../../../../store/hooks"
import {
  LayerGroup,
  MaisemanMuistiLayer
} from "../../../../common/layers.types"
import { LayerIcon } from "../../../component/feature/component/Icon"
import { LayerPanel } from "./LayerPanel"

export const MaisemanMuistiLayerSelectionPanel: React.FC = () => {
  const { t } = useTranslation()

  const { enabled } = useAppSelector((settings) => settings.maisemanMuisti)

  const title = t(`settings.maisemanMuisti.shortTitle`)

  return (
    <LayerPanel
      layerGroup={LayerGroup.MaisemanMuisti}
      title={title}
      enabled={enabled}
    >
      <Form>
        <h6>
          <Trans
            i18nKey="data.register.nameWithLink.maisemanMuisti"
            components={{ a: <a /> }}
          />
        </h6>
        <Form.Group className="mb-3">
          <div className="ms-3">
            <LayerIcon layer={MaisemanMuistiLayer.MaisemanMuisti} />
            <span>
              {t(
                `common.features.Valtakunnallisesti merkittävä muinaisjäännös`
              )}
            </span>
          </div>
        </Form.Group>
      </Form>
    </LayerPanel>
  )
}
