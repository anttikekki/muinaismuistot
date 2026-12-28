import React, { ReactNode, useCallback } from "react"
import { Container, Offcanvas } from "react-bootstrap"
import { useAppDispatch, useAppSelector } from "../../store/hooks"
import { ActionTypeEnum } from "../../store/actionTypes"
import { PageId } from "../../store/storeTypes"
import { PageHeader } from "./PageHeader"

interface Props {
  title: string
  pageId: PageId
  onEntered?: () => void
  children: ReactNode
}

export const Page: React.FC<Props> = ({
  title,
  pageId,
  onEntered,
  children
}) => {
  const dispatch = useAppDispatch()
  const isPageVisible = useAppSelector(
    (settings) => settings.visiblePage === pageId
  )

  const onHidePage = useCallback(() => {
    dispatch({
      type: ActionTypeEnum.SHOW_PAGE,
      pageId: undefined
    })
  }, [dispatch])

  return (
    <Offcanvas
      placement="end"
      show={isPageVisible}
      onEntered={onEntered}
      onHide={onHidePage}
      scroll={true}
      backdrop={false}
    >
      <Offcanvas.Header closeButton>
        <PageHeader title={title} />
      </Offcanvas.Header>
      <Offcanvas.Body>
        <Container className="ps-0 pe-0">{children}</Container>
      </Offcanvas.Body>
    </Offcanvas>
  )
}
