import { InventoryLink } from "../component/InventoryLink"
import { useTranslation } from "react-i18next"
import type { LounaistietoFeature } from "../../../../common/lounaistieto"
import {
  type FeatureCollapsePanelCommonExternalProps,
  MapFeatureCollapsePanel
} from "../component/FeatureCollapsePanel"
import { Field } from "../component/Field"

interface Props extends FeatureCollapsePanelCommonExternalProps {
  feature: LounaistietoFeature
}

const fields = [
  "name",
  "municipality",
  "village",
  "type",
  "significance",
  "summary",
  "identifier",
  "sourceMap",
  "description"
] as const

export function LounaistietoPanel({ feature, ...props }: Props) {
  const { t } = useTranslation()
  const { yPakki, description } = feature.properties
  const linkLabel = yPakki?.direct
    ? yPakki.newerInventory
      ? "newerInventory"
      : yPakki.excerpt
        ? "readFull"
        : "open"
    : "search"

  return (
    <MapFeatureCollapsePanel feature={feature} {...props}>
      {fields.map((key) => (
        <Field key={key} label={t(`details.field.${key}`)}>
          {key === "description" && yPakki?.excerpt
            ? `${description}...`
            : feature.properties[key]}
        </Field>
      ))}
      {yPakki && (yPakki.direct || !yPakki.excerpt) && (
        <InventoryLink href={yPakki.url}>
          {t(`details.yPakki.${linkLabel}`)}
        </InventoryLink>
      )}
    </MapFeatureCollapsePanel>
  )
}
