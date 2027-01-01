import { Trans, useTranslation } from "react-i18next"
import { LayerGroup } from "../../../../common/layers.types"
import {
  SourceAttribution,
  externalLink
} from "../../../component/SourceAttribution"
import { MuseovirastoFreshness } from "./MuseovirastoFreshness"

interface Dataset {
  source?: string
  lounaistieto?: "atlasSource" | "landscapeSource" | "satakuntaSource"
  terms?: "unknown" | "photos" | "regional" | "gtk" | "copyright" | "cc"
  boundaries?: boolean
  survey?: number
  viaLounaistieto?: boolean
  note?: string
  freshness?: "local" | "book" | "viabundus"
}

// Source names and inline licences are shared with the map attribution.
const datasets: Record<LayerGroup, Dataset> = {
  Parishes1938: { source: "parishes1938" },
  MMLPohjakartta: { source: "mml" },
  MMLVanhatKartat: { source: "oldMaps" },
  GTK: { source: "gtk", terms: "gtk" },
  MaannousuInfo: { source: "maannousuInfo" },
  Museovirasto: { source: "museovirasto" },
  Ahvenanmaa: { source: "ahvenanmaa" },
  HistoricalAtlases: { lounaistieto: "atlasSource" },
  LandscapeHistory: { lounaistieto: "landscapeSource" },
  SatakuntaHeritage: { lounaistieto: "satakuntaSource" },
  mip: {},
  kioski: { terms: "regional" },
  esku: { terms: "regional" },
  etelaPohjanmaa: { terms: "photos" },
  pohjoisSavo: { terms: "unknown" },
  pirkanmaa: { terms: "cc", survey: 2016 },
  pohjanmaa: { terms: "unknown", note: "settings.metadata.pohjanmaa" },
  lappi: {
    terms: "cc",
    viaLounaistieto: true,
    note: "settings.metadata.approximate"
  },
  keskiPohjanmaa: {
    terms: "cc",
    viaLounaistieto: true,
    note: "settings.metadata.keskiPohjanmaa"
  },
  kainuu: {
    terms: "cc",
    viaLounaistieto: true,
    note: "settings.metadata.kainuu"
  },
  pohjoisKarjala: {
    terms: "unknown",
    boundaries: true,
    note: "settings.metadata.pohjoisKarjala"
  },
  etelaKarjala: {
    terms: "unknown",
    boundaries: true,
    note: "settings.metadata.etelaKarjala"
  },
  kymenlaakso: { terms: "unknown", boundaries: true },
  pohjoisPohjanmaa: {
    terms: "unknown",
    note: "settings.metadata.pohjoisPohjanmaa"
  },
  paijatHame: { terms: "unknown", note: "settings.metadata.paijatHame" },
  uusimaaHeritage: { terms: "unknown" },
  alandHeritage: {},
  kantaHame: { terms: "unknown", survey: 2019 },
  Uusimaa: {
    source: "uusimaa",
    terms: "unknown",
    note: "settings.metadata.approximate"
  },
  Helsinki: { source: "helsinki" },
  Espoo: { source: "espoo" },
  Vantaa: { source: "vantaa" },
  Turku: { source: "turku" },
  Models: { source: "models", freshness: "local" },
  MaisemanMuisti: {
    source: "maisemanMuisti",
    terms: "copyright",
    freshness: "book"
  },
  Viabundus: { source: "viabundus", freshness: "viabundus" }
}

const additionalSources: Record<string, [string, string, string?][]> = {
  pirkanmaa: [
    ["pirkanmaaLandscapes", "https://avoindata.suomi.fi/data/fi/dataset/pirkanmaan-maaseudun-kulttuurimaisemat-2016"]
  ],
  helsinkiMaps: [
    [
      "guideMaps",
      "https://hri.fi/data/fi/dataset/helsingin-historialliset-opaskartat"
    ],
    ["aerialPhotos", "https://hri.fi/data/fi/dataset/helsingin-ortoilmakuvat"]
  ],
  Espoo: [
    ["map1958", "https://hri.fi/data/fi/dataset/espoon-kartta-vuodelta-1958"],
    [
      "guideMaps",
      "https://hri.fi/data/fi/dataset/espoon-opaskartta-vuodelta-1973",
      "1973"
    ],
    [
      "guideMaps",
      "https://hri.fi/data/fi/dataset/espoon-opaskartta-vuodelta-1976",
      "1976"
    ]
  ],
  Vantaa: [
    ["aerialPhotos", "https://hri.fi/data/fi/dataset/vantaan-ortoilmakuvat"]
  ]
}

const ccBy = "https://creativecommons.org/licenses/by/4.0/"
const links = {
  a: externalLink,
  cc: <a href={ccBy} target="_blank" rel="noreferrer" />,
  basic: (
    <a
      href="https://www.gtk.fi/peruslisenssi/"
      target="_blank"
      rel="noreferrer"
    />
  )
}

export function DatasetInfo({
  group,
  panelId
}: {
  group: LayerGroup
  panelId: string
}) {
  const { t } = useTranslation()
  const {
    source = group,
    lounaistieto,
    viaLounaistieto,
    terms,
    boundaries,
    survey,
    note,
    freshness = "live"
  } = datasets[group]
  return (
    <dl className="dataset-info small text-body-secondary border-top pt-2 mt-3 mb-0">
      <dt>{t("settings.metadata.source")}</dt>
      <dd className="mb-2">
        {lounaistieto ? (
          <Trans
            i18nKey={`settings.lounaistieto.${panelId === "overlays" ? "overlaysSource" : lounaistieto}`}
            components={links}
          />
        ) : (
          <SourceAttribution
            source={panelId === "fortifications" ? panelId : source}
          />
        )}
        {(lounaistieto || viaLounaistieto) && " · Lounaistieto"}
        {(lounaistieto || terms === "cc") && (
          <>
            {" "}
            ·{" "}
            <a href={ccBy} target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
          </>
        )}
        {additionalSources[panelId] && (
          <div>
            {additionalSources[panelId].map(([label, url, year], index) => (
              <span key={url}>
                {index > 0 && " · "}
                <a href={url} target="_blank" rel="noreferrer">
                  {t(`settings.metadata.${label}`)}
                  {year && ` ${year}`}
                </a>
              </span>
            ))}
          </div>
        )}
        {terms && terms !== "cc" && (
          <div>
            <Trans i18nKey={`settings.metadata.${terms}`} components={links} />
          </div>
        )}
        {group === LayerGroup.UusimaaHeritage && (
          <div className="mt-1"><SourceAttribution source="helsinkiBuildings" /></div>
        )}
        {boundaries && (
          <div>
            <Trans i18nKey="settings.metadata.boundaries" components={links} />
          </div>
        )}
        {group === LayerGroup.MMLVanhatKartat && (
          <div>
            <Trans
              i18nKey="settings.mml.vanhatKartat.source"
              components={links}
            />
          </div>
        )}
        {group === LayerGroup.Viabundus && (
          <div>
            <a href="./viabundus/Viabundus-finland.geojson" download>
              {t("settings.metadata.download")}
            </a>
          </div>
        )}
      </dd>
      <dt>{t("settings.metadata.updated")}</dt>
      <dd className="mb-0">
        {group === LayerGroup.Museovirasto ? (
          <MuseovirastoFreshness />
        ) : group === LayerGroup.UusimaaHeritage ? (
          t("settings.metadata.uusimaaSurveys")
        ) : (
          t(`settings.metadata.${freshness}`)
        )}
        {survey && <div>{t("settings.metadata.survey", { year: survey })}</div>}
        {note && (
          <div>
            <Trans i18nKey={note} components={links} />
          </div>
        )}
      </dd>
    </dl>
  )
}
