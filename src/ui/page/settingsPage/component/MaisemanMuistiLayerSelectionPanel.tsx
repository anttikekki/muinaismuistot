import React, { useCallback } from "react"
import { Accordion, Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import {
  LayerGroup,
  MaisemanMuistiLayer
} from "../../../../common/layers.types"
import { ActionTypeEnum } from "../../../../store/actionTypes"
import { LayerIcon } from "../../../component/feature/component/Icon"

export const MaisemanMuistiLayerSelectionPanel: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  const { enabled } = useAppSelector((settings) => settings.maisemanMuisti)

  const onSwitchChange = useCallback(
    (enabled: boolean) =>
      dispatch({
        type: ActionTypeEnum.ENABLE_LAYER_GROUP,
        layerGroup: LayerGroup.MaisemanMuisti,
        enabled
      }),
    [dispatch]
  )

  const title = t(`settings.maisemanMuisti.title`)

  return (
    <Accordion.Item eventKey={LayerGroup.MaisemanMuisti}>
      <Accordion.Header as="div">
        <Form.Check
          type="switch"
          id={title}
          checked={enabled}
          onClick={(event) => event.stopPropagation()}
          onChange={() => onSwitchChange(!enabled)}
        />
        {title}
      </Accordion.Header>
      <Accordion.Body>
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
      </Accordion.Body>
    </Accordion.Item>
  )
}
