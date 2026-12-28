import React from "react"
import { Alert } from "react-bootstrap"
import { Trans } from "react-i18next"
import { useAppSelector } from "../../../store/hooks"
import { isWebGLSupported } from "../../../common/util/webGLUtils"

export const WebGLErrorMessage: React.FC = () => {
  const { enabled: maannousuInfoEnabled } = useAppSelector(
    (settings) => settings.maannousuInfo
  )

  if (maannousuInfoEnabled && !isWebGLSupported()) {
    return (
      <Alert variant="danger" id="webgl-global-error-message">
        <Trans i18nKey={`settings.maannousuInfo.webGLError`} />
      </Alert>
    )
  }
  return <></>
}
