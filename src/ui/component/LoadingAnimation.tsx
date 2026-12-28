import React, { useEffect, useRef, useState } from "react"
import { Spinner } from "react-bootstrap"
import { useAppSelector } from "../../store/hooks"

export const LoadingAnimation: React.FC = () => {
  const [loadingAnimationTimeoutID, setLoadingAnimationTimeoutID] = useState<
    number | undefined
  >()
  const loadingAnimationTimeoutIDRef = useRef(loadingAnimationTimeoutID)
  loadingAnimationTimeoutIDRef.current = loadingAnimationTimeoutID

  const [renderLoadingAnimation, setRenderLoadingAnimation] =
    useState<boolean>(false)
  const showLoadingAnimation = useAppSelector(
    (settings) => settings.showLoadingAnimation
  )
  const isPageOpen = useAppSelector(
    (settings) => settings.visiblePage !== undefined
  )

  useEffect(() => {
    if (showLoadingAnimation) {
      const id = window.setTimeout(() => {
        if (loadingAnimationTimeoutIDRef.current) {
          // Pending loading animation is still valid, render spinner
          setRenderLoadingAnimation(true)
        }
      }, 300)
      setLoadingAnimationTimeoutID(id)
    } else {
      // Cancel pending loading animation and hide spinner
      window.clearTimeout(loadingAnimationTimeoutIDRef.current)
      setLoadingAnimationTimeoutID(undefined)
      setRenderLoadingAnimation(false)
    }
  }, [showLoadingAnimation])

  if (!renderLoadingAnimation) {
    return <></>
  }

  return (
    <Spinner
      id="loading-animation"
      animation="border"
      role="status"
      style={isPageOpen ? { right: "50px" } : undefined}
    >
      <span className="visually-hidden">Loading...</span>
    </Spinner>
  )
}
