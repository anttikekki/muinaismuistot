import React, { useCallback } from "react"
import { Button } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { useAppDispatch } from "../../../store/hooks"
import { actions } from "../../../store/settingsSlice"

export const CenterToCurrentPositionButton: React.FunctionComponent = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const onClick = useCallback(
    () => dispatch(actions.centerOnPosition()),
    [dispatch]
  )

  return (
    <div id="map-button-position" className="map-button">
      <Button
        variant="primary"
        size="sm"
        title={t(`common.button.positioning`) ?? undefined}
        onClick={onClick}
      >
        <i className="bi bi-crosshair" aria-hidden="true" />
      </Button>
    </div>
  )
}
