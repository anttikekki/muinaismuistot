import { useTranslation } from "react-i18next"
import type { InventoryFeature } from "../../../../common/inventory"
import {
  type FeatureCollapsePanelCommonExternalProps,
  MapFeatureCollapsePanel
} from "../component/FeatureCollapsePanel"
import { InventoryLink } from "../component/InventoryLink"
import { Field } from "../component/Field"
import { List } from "../component/List"

interface Props extends FeatureCollapsePanelCommonExternalProps {
  feature: InventoryFeature
}

export function BuiltHeritagePanel({ feature, ...props }: Props) {
  const { t } = useTranslation()
  const data = feature.properties
  const values = (data.values ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value && value.toLowerCase() !== "null")
  return (
    <MapFeatureCollapsePanel feature={feature} {...props}>
      {(
        [
          "name",
          "municipality",
          "village",
          "type",
          "dating",
          "significance",
          "summary"
        ] as const
      ).map((key) => (
        <Field key={key} label={t(`details.field.${key}`)} value={data[key]} />
      ))}
      <Field
        label={t("settings.inventory.identifier")}
        value={data.identifier}
      />
      {values.length > 0 && (
        <Field label={t("settings.inventory.values")}>
          <List data={values} contentFn={(value) => value} />
        </Field>
      )}
      {(
        ["history", "landscape", "current", "project", "inventoryDate"] as const
      ).map((key) => (
        <Field
          key={key}
          label={t(`settings.inventory.${key}`)}
          value={data[key]}
        />
      ))}
      {data.image && (
        <figure className="my-2">
          <a href={data.image} target="_blank" rel="noreferrer">
            <img
              className="img-fluid rounded"
              loading="lazy"
              src={data.image}
              alt={data.name}
            />
          </a>
          <figcaption className="small">
            {t("settings.inventory.photo")}
          </figcaption>
        </figure>
      )}
      {data.card && (
        <InventoryLink href={data.card}>
          {t("settings.inventory.card")}
        </InventoryLink>
      )}
    </MapFeatureCollapsePanel>
  )
}
