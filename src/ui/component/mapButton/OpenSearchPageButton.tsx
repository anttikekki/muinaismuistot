import React, { useCallback } from "react"
import { Button } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { useAppDispatch } from "../../../store/hooks"
import { actions } from "../../../store/settingsSlice"
import { PageId } from "../../../store/storeTypes"

export const OpenSearchPageButton: React.FunctionComponent = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  const onClick = useCallback(() => {
    dispatch(actions.showPage(PageId.Search))
  }, [dispatch])

  return (
    <div id="map-button-search" className="map-button">
      <Button
        variant="primary"
        size="sm"
        title={t(`common.button.search`) ?? undefined}
        onClick={onClick}
      >
        <i className="bi bi-search" aria-hidden="true" />
      </Button>
    </div>
  )
}
