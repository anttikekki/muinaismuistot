import React, { useCallback } from "react"
import { Button } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { useAppDispatch } from "../../../store/hooks"
import { actions } from "../../../store/settingsSlice"

export const ZoomOutButton: React.FunctionComponent = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const onClick = useCallback(() => dispatch(actions.zoom("out")), [dispatch])

  return (
    <div id="map-button-zoom-out" className="map-button">
      <Button
        variant="primary"
        size="sm"
        title={t(`common.button.zoomOut`) ?? undefined}
        onClick={onClick}
      >
        <i className="bi bi-zoom-out" aria-hidden="true" />
      </Button>
    </div>
  )
}
