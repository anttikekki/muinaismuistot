import { useTranslation } from "react-i18next"
import type { AtlasFeature } from "../../../../common/uusimaa"
import {
  type FeatureCollapsePanelCommonExternalProps,
  MapFeatureCollapsePanel
} from "../component/FeatureCollapsePanel"
import { Field } from "../component/Field"

interface Props extends FeatureCollapsePanelCommonExternalProps {
  feature: AtlasFeature
}

export function AtlasPanel({ feature, ...props }: Props) {
  const { t } = useTranslation()
  const data = feature.properties
  return (
    <MapFeatureCollapsePanel feature={feature} {...props}>
      <Field label={t("details.field.name")} value={data.NIMI} />
      <Field
        label={t("details.field.type")}
        value={[data.TYYPPI, data.TARKENNE, data.LINJAUS]
          .map((value) => value?.trim())
          .filter(Boolean)
          .join(" · ")}
      />
      <Field
        label={t("details.field.description")}
        value={data.HUOMIOITA ?? data.HUOMIOT}
      />
      <Field label={t("details.field.sourceMap")} value={data.LÄHDE} />
      <Field label={t("settings.uusimaa.sheet")}>{data.LEHTI_KK}</Field>
      <Field label={t("settings.uusimaa.seaSheet")}>{data.LEHTI_KMK}</Field>
      <Field
        label={t("settings.uusimaa.digitization")}
        value={data.DIGITOINTI}
      />
    </MapFeatureCollapsePanel>
  )
}
