import React from "react"
import { Form } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { Language } from "../../../../common/layers.types"
import type {
  ViabundusPlaceFeature,
  ViabundusFair,
  ViabunduPopulation
} from "../../../../common/viabundus.types"
import {
  FeatureCollapsePanelCommonExternalProps,
  MapFeatureCollapsePanel
} from "../component/FeatureCollapsePanel"
import { FeatureGeometryDownloadLink } from "../component/FeatureGeometryDownloadLink"
import { Field } from "../component/Field"

const newLineToBr = (
  text: string | undefined
): React.JSX.Element[] | undefined =>
  text?.split(/\r\n/).map((desc, i) => (
    <React.Fragment key={i}>
      {desc}
      <br />
    </React.Fragment>
  ))

const getDescription = (
  lang: string,
  fi: string | undefined,
  en: string | undefined
) => (lang === Language.EN ? (en ?? fi) : (fi ?? en))

function Dating({ from, to }: { from?: number; to?: number }) {
  const { t } = useTranslation()
  if (from == null && to == null) return null
  return (
    <Field
      label={t("details.field.dating")}
      value={`${from ?? ""} - ${to ?? ""}`}
    />
  )
}

function Description({ fi, en }: { fi?: string; en?: string }) {
  const { t, i18n } = useTranslation()
  return (
    <Field label={t("details.field.description")}>
      {newLineToBr(getDescription(i18n.language, fi, en))}
    </Field>
  )
}

function Literature({ sources }: { sources?: string[] }) {
  const { t } = useTranslation()
  if (!sources?.length) return null
  return (
    <Field label={t("details.field.lähteet")}>
      <ul>
        {sources.map((source, i) => (
          <li key={i}>
            <cite>{source}</cite>
          </li>
        ))}
      </ul>
    </Field>
  )
}

function Population({ population }: { population?: ViabunduPopulation[] }) {
  const { t } = useTranslation()
  if (!population) return null
  return (
    <Field label={t(`details.field.asukasluku`)}>
      <table className="table">
        <thead>
          <tr>
            <th>{t(`data.viabundus.population.year`)}</th>
            <th>{t(`data.viabundus.population.inhabitants`)}</th>
          </tr>
        </thead>
        <tbody>
          {population.map(({ year, inhabitants }, i) => {
            return (
              <tr key={i}>
                <td>{year}</td>
                <td>{inhabitants === 0 ? "<1000" : `${inhabitants}000`}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Field>
  )
}

function Fairs({ fairs }: { fairs?: ViabundusFair[] }) {
  const { t, i18n } = useTranslation()
  if (!fairs?.length) return null
  return (
    <Field label={t(`details.field.markkinapäivät`)}>
      <ul>
        {fairs.map((fair, i) => (
          <li key={i}>
            <b>{fair.name}:</b>
            <p>
              {getDescription(
                i18n.language,
                fair.descriptionFI,
                fair.descriptionEN
              )}
            </p>
          </li>
        ))}
      </ul>
    </Field>
  )
}

interface Props extends FeatureCollapsePanelCommonExternalProps {
  feature: ViabundusPlaceFeature
}

export const ViabundusPlacePanel: React.FC<Props> = ({
  feature,
  ...commonProps
}) => {
  const { t } = useTranslation()
  const { properties } = feature

  return (
    <MapFeatureCollapsePanel feature={feature} {...commonProps}>
      <Form>
        <Field
          label={t(`details.field.name`)}
          value={properties.name}
          suffixColum={<FeatureGeometryDownloadLink feature={feature} />}
        />
        {properties.Is_Settlement && (
          <>
            <h4>{t("data.viabundus.place.settlement")}</h4>
            <Dating
              from={properties.Settlement_From}
              to={properties.Settlement_To}
            />
            <Description
              fi={properties.Settlement_DescriptionFI}
              en={properties.Settlement_DescriptionEN}
            />
          </>
        )}
        {properties.Is_Town && (
          <>
            <h4>{t("data.viabundus.place.town")}</h4>
            <Dating from={properties.Town_From} to={properties.Town_To} />
            <Population population={properties.population} />
            <Description
              fi={properties.Town_DescriptionFI}
              en={properties.Town_DescriptionEN}
            />
          </>
        )}
        {properties.Is_Bridge && (
          <>
            <h4>{t("data.viabundus.place.bridge")}</h4>
            <Dating from={properties.Bridge_From} to={properties.Bridge_To} />
            <Description
              fi={properties.Bridge_DescriptionFI}
              en={properties.Bridge_DescriptionEN}
            />
            <Literature sources={properties.Bridge_Literature} />
          </>
        )}
        {properties.Is_Fair && (
          <>
            <h4>{t("data.viabundus.place.fair")}</h4>
            <Dating from={properties.Fair_From} to={properties.Fair_To} />
            <Description
              fi={properties.Fair_DescriptionFI}
              en={properties.Fair_DescriptionEN}
            />
            <Fairs fairs={properties.fairs} />
            <Literature sources={properties.Fair_Literature} />
          </>
        )}
        {properties.Is_Toll && (
          <>
            <h4>{t("data.viabundus.place.toll")}</h4>
            <Dating from={properties.Toll_From} to={properties.Toll_To} />
            <Description
              fi={properties.Toll_DescriptionFI}
              en={properties.Toll_DescriptionEN}
            />
            <Literature sources={properties.Toll_Literature} />
          </>
        )}
        {properties.Is_Ferry && (
          <>
            <h4>{t("data.viabundus.place.ferry")}</h4>
            <Dating from={properties.Ferry_From} to={properties.Ferry_To} />
            <Description
              fi={properties.Ferry_DescriptionFI}
              en={properties.Ferry_DescriptionEN}
            />
            <Literature sources={properties.Ferry_Literature} />
          </>
        )}
        {properties.Is_Harbour && (
          <>
            <h4>{t("data.viabundus.place.harbour")}</h4>
            <Dating from={properties.Harbour_From} to={properties.Harbour_To} />
            <Field
              label={t("details.field.description")}
              value={properties.Harbour_DescriptionFI}
            />
          </>
        )}
        {!!properties.Node_Literature?.length && (
          <>
            <h4>{t("details.field.yleisetLähteet")}</h4>
            <Literature sources={properties.Node_Literature} />
          </>
        )}
      </Form>
    </MapFeatureCollapsePanel>
  )
}
