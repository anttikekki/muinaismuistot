import React, { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { useAppSelector } from "../../../../store/hooks"
import { MuseovirastoDataSource } from "../../../../store/storeTypes"

interface MuseovirastoMetadata {
  publishedAt?: string
}

export const MuseovirastoFreshness: React.FC = () => {
  const { i18n, t } = useTranslation()
  const { dataSource, url } = useAppSelector(
    (settings) => settings.museovirasto
  )
  const [museovirastoPublishedAt, setMuseovirastoPublishedAt] = useState<
    Date | null | undefined
  >(undefined)

  useEffect(() => {
    if (dataSource !== MuseovirastoDataSource.PMTiles) return

    const controller = new AbortController()

    fetch(new URL("/api/museovirasto/meta", url.worker), {
      headers: { accept: "application/json" },
      signal: controller.signal
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(`Metadata request failed: ${response.status}`)
        const metadata = (await response.json()) as MuseovirastoMetadata
        const publishedAt = metadata.publishedAt
          ? new Date(metadata.publishedAt)
          : null
        setMuseovirastoPublishedAt(
          publishedAt && !Number.isNaN(publishedAt.getTime())
            ? publishedAt
            : null
        )
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        setMuseovirastoPublishedAt(null)
      })

    return () => controller.abort()
  }, [dataSource, url.worker])

  if (dataSource !== MuseovirastoDataSource.PMTiles)
    return t("settings.metadata.live")
  if (museovirastoPublishedAt === undefined)
    return t("settings.metadata.museovirastoLoading")
  if (museovirastoPublishedAt === null)
    return t("settings.metadata.museovirastoUnavailable")

  const date = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    dateStyle: "short",
    timeStyle: "short"
  }).format(museovirastoPublishedAt)
  return t("settings.metadata.museovirasto", { date })
}
