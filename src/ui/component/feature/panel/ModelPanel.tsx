import React from "react"
import { useTranslation } from "react-i18next"
import { ModelFeature } from "../../../../common/3dModels.types"
import { getLayerRegisterName } from "../../../../common/util/featureParser"
import { EmbeddedModels } from "../component/EmbeddedModels"
import {
  FeatureCollapsePanelCommonExternalProps,
  MapFeatureCollapsePanel
} from "../component/FeatureCollapsePanel"
import { Field } from "../component/Field"

interface Props extends FeatureCollapsePanelCommonExternalProps {
  feature: ModelFeature
  models: ModelFeature[]
}

export const ModelPanel: React.FC<Props> = ({
  feature,
  models,
  ...commonProps
}) => {
  const { t } = useTranslation()
  const { registryItem } = feature.properties
  return (
    <MapFeatureCollapsePanel feature={feature} {...commonProps}>
      <Field
        label={t("details.field.municipality")}
        value={registryItem.municipality}
      />
      <Field label={getLayerRegisterName(t, registryItem.type)}>
        <a href={registryItem.url} target="_blank" rel="noreferrer">
          {registryItem.name}
        </a>
      </Field>
      {commonProps.isOpen && <EmbeddedModels models={models} />}
    </MapFeatureCollapsePanel>
  )
}
