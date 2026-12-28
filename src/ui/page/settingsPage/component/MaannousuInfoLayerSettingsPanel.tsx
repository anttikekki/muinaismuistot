import React, { useCallback } from "react"
import { Alert, Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import {
  LayerGroup,
  MaannousuInfoLayerIndex
} from "../../../../common/layers.types"
import { isWebGLSupported } from "../../../../common/util/webGLUtils"
import { ActionTypeEnum } from "../../../../store/actionTypes"
import { LayerTransparencyInput } from "./LayerTransparencyInput"
import { LayerPanel } from "./LayerPanel"

export const MaannousuInfoLayerSettingsPanel: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { enabled, opacity, placement } = useAppSelector(
    (settings) => settings.maannousuInfo
  )

  const onPlacementSwitchChange = useCallback(
    (placement: MaannousuInfoLayerIndex) =>
      dispatch({
        type: ActionTypeEnum.MOVE_MAANNOUSU_LAYER,
        placement
      }),
    [dispatch]
  )

  const title = t(`settings.maannousuInfo.title`)
  const webGLSupported = isWebGLSupported()

  return (
    <LayerPanel
      layerGroup={LayerGroup.MaannousuInfo}
      title={title}
      enabled={enabled}
      disabled={!webGLSupported}
    >
      {!webGLSupported && (
        <Alert variant="danger">
          <Trans i18nKey={`settings.maannousuInfo.webGLError`} />
        </Alert>
      )}
      <Form>
        <h6>
          <Trans
            i18nKey={`data.register.nameWithLink.MaannousuInfo`}
            components={{ a: <a /> }}
          />
        </h6>

        <p>
          <Trans
            i18nKey={`settings.maannousuInfo.info`}
            components={{ a: <a /> }}
          />
        </p>

        <p>
          <Trans i18nKey={`settings.maannousuInfo.info2`} />
        </p>

        <Form.Group className="mb-3">
          <Form.Switch
            checked={placement === MaannousuInfoLayerIndex.Top}
            onChange={() =>
              onPlacementSwitchChange(
                placement === MaannousuInfoLayerIndex.Bottom
                  ? MaannousuInfoLayerIndex.Top
                  : MaannousuInfoLayerIndex.Bottom
              )
            }
            disabled={!enabled || !webGLSupported}
            label={t("settings.maannousuInfo.placementSwitch")}
          />
        </Form.Group>

        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.MaannousuInfo}
          disabled={!enabled || !webGLSupported}
        />

        <Form.Text>
          <Trans
            i18nKey="settings.maannousuInfo.licence"
            components={{ a: <a /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}
