import React, { ReactNode, useCallback, useEffect, useState } from "react"
import { Container, Offcanvas } from "react-bootstrap"
import { useAppDispatch, useAppSelector } from "../../store/hooks"
import { ActionTypeEnum } from "../../store/actionTypes"
import { PageId } from "../../store/storeTypes"
import { PageHeader } from "./PageHeader"

interface Props {
  title: string
  pageId: PageId
  children: ReactNode
}

export const Page: React.FC<Props> = ({ title, pageId, children }) => {
  const dispatch = useAppDispatch()
  const visiblePage = useAppSelector((settings) => settings.visiblePage)
  const [isPageVisible, setPageVisibility] = useState<boolean>(false)

  useEffect(() => {
    setPageVisibility(visiblePage === pageId)
  }, [visiblePage, isPageVisible])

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
