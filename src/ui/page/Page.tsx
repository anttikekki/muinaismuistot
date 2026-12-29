import React, { ReactNode, useCallback, useRef } from "react"
import { Container, Offcanvas } from "react-bootstrap"
import { useAppDispatch, useAppSelector } from "../../store/hooks"
import { actions } from "../../store/settingsSlice"
import { PageId } from "../../store/storeTypes"
import { PageHeader } from "./PageHeader"

interface Props {
  title: string
  pageId: PageId
  onEntered?: () => void
  rememberScrollPosition?: boolean
  children: ReactNode
}

export const Page: React.FC<Props> = ({
  title,
  pageId,
  onEntered,
  rememberScrollPosition = false,
  children
}) => {
  const dispatch = useAppDispatch()
  const bodyRef = useRef<HTMLDivElement>(null)
  const scrollTop = useRef(0)
  const isPageVisible = useAppSelector(
    (settings) => settings.visiblePage === pageId
  )

  const onHidePage = useCallback(() => {
    dispatch(actions.showPage())
  }, [dispatch])

  return (
    <Offcanvas
      placement="end"
      show={isPageVisible}
      onEnter={() => {
        if (rememberScrollPosition && bodyRef.current) {
          bodyRef.current.scrollTop = scrollTop.current
        }
      }}
      onEntered={onEntered}
      onHide={onHidePage}
      scroll={true}
      backdrop={false}
    >
      <Offcanvas.Header closeButton>
        <PageHeader title={title} />
      </Offcanvas.Header>
      <Offcanvas.Body
        ref={bodyRef}
        onScroll={(event) => {
          if (rememberScrollPosition && isPageVisible) {
            scrollTop.current = event.currentTarget.scrollTop
          }
        }}
      >
        <Container className="ps-0 pe-0">{children}</Container>
      </Offcanvas.Body>
    </Offcanvas>
  )
}
