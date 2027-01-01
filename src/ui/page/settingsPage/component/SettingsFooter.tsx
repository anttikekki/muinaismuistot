import { useState } from "react"
import { Trans, useTranslation } from "react-i18next"

export function SettingsFooter() {
  const { t } = useTranslation()
  const [showHistory, setShowHistory] = useState(false)

  return (
    <footer className="settings-footer border-top mt-4 py-3 small">
      <div className="text-body-secondary mb-1">Muinaismuistot.info</div>
      <details>
        <summary>
          <i className="bi bi-envelope" aria-hidden="true" />
          {t("settings.site.contact")}
        </summary>
        <p>
          <Trans i18nKey="settings.site.feedback" components={{ a: <a /> }} />
        </p>
        <p>{t("settings.site.developer")}</p>
        <p>
          <Trans i18nKey="settings.site.code" components={{ a: <a /> }} />
        </p>
      </details>
      <details onToggle={(event) => setShowHistory(event.currentTarget.open)}>
        <summary>
          <i className="bi bi-clock-history" aria-hidden="true" />
          {t("settings.versionHistory.title")}
        </summary>
        {showHistory && <VersionHistory />}
      </details>
    </footer>
  )
}

function VersionHistory() {
  const { t } = useTranslation()
  const history = t("settings.versionHistory", { returnObjects: true })
  return Object.keys(history)
    .filter((key) => key !== "title")
    .map((key) => {
      const [year, month] = key.split("-")
      return (
        <section key={key}>
          <h6>
            {month}/{year}
          </h6>
          <Trans
            i18nKey={`settings.versionHistory.${key}`}
            components={{
              a: <a />,
              ul: <ul className="ps-3" />,
              li: <li className="mb-1" />
            }}
          />
        </section>
      )
    })
}
