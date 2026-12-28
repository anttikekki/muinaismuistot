import React from "react"
import { useTranslation } from "react-i18next"
import { useAppSelector } from "../../../store/hooks"
import { PageId } from "../../../store/storeTypes"
import { FeatureList } from "../../component/feature/FeatureList"
import { FeatureTitleClickAction } from "../../component/feature/component/FeatureCollapsePanel"
import { Page } from "../Page"

export const FeatureDetailsPage: React.FC = () => {
  const { t } = useTranslation()
  const identifiedMapFeatures = useAppSelector(
    (settings) => settings.identifiedMapFeatures
  )

  return (
    <Page title={t(`details.title`)} pageId={PageId.Details}>
      <FeatureList
        titleClickAction={FeatureTitleClickAction.OpenDetails}
        features={identifiedMapFeatures?.features}
        models={identifiedMapFeatures?.models}
      />
    </Page>
  )
}
