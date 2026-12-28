import React, { useEffect, useState } from "react"
import { Spinner } from "react-bootstrap"
import { useAppSelector } from "../../store/hooks"

export const LoadingAnimation: React.FC = () => {
  const [renderLoadingAnimation, setRenderLoadingAnimation] =
    useState<boolean>(false)
  const showLoadingAnimation = useAppSelector(
    (settings) => settings.showLoadingAnimation
  )
  const isPageOpen = useAppSelector(
    (settings) => settings.visiblePage !== undefined
  )

  useEffect(() => {
    if (!showLoadingAnimation) {
      setRenderLoadingAnimation(false)
      return
    }

    const timer = window.setTimeout(() => setRenderLoadingAnimation(true), 300)
    return () => window.clearTimeout(timer)
  }, [showLoadingAnimation])

  if (!renderLoadingAnimation) return null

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
