import { InventoryLayer } from "../../../../common/layers.types"
import { getInventoryType } from "../../../../common/util/featureParsers/inventory"
import { useTranslation } from "react-i18next"
import {
  isLappiLayer,
  isKeskiPohjanmaaLayer,
  isEtelaPohjanmaaLayer,
  isEtelaKarjalaLayer,
  type InventoryDetail,
  type InventoryFeature
} from "../../../../common/inventory"
import {
  type FeatureCollapsePanelCommonExternalProps,
  MapFeatureCollapsePanel
} from "../component/FeatureCollapsePanel"
import { InventoryLink } from "../component/InventoryLink"
import { Field } from "../component/Field"
import { List } from "../component/List"

function renderDetails(details: InventoryDetail[]): React.ReactNode {
  return details.map((detail, index) => {
    if (typeof detail === "string") return detail
    const Tag = detail.tag
    switch (detail.tag) {
      case "br":
      case "hr":
        return <Tag key={index} />
      case "a":
        return (
          <a
            key={index}
            href={detail.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {renderDetails(detail.children)}
          </a>
        )
      default:
        return (
          <Tag key={index} className={Tag === "p" ? "mb-2" : undefined}>
            {renderDetails(detail.children)}
          </Tag>
        )
    }
  })
}

interface Props extends FeatureCollapsePanelCommonExternalProps {
  feature: InventoryFeature
}

export function BuiltHeritagePanel({ feature, ...props }: Props) {
  const { t, i18n } = useTranslation()
  const data = feature.properties
  const isLappi = isLappiLayer(data.inventoryLayer)
  const isKeskiPohjanmaa = isKeskiPohjanmaaLayer(data.inventoryLayer)
  const isEtelaKarjala = isEtelaKarjalaLayer(data.inventoryLayer)
  const isEtelaPohjanmaa = isEtelaPohjanmaaLayer(data.inventoryLayer)
  const significance =
    data.significance &&
    (data.inventoryLayer === InventoryLayer.PohjoisPohjanmaaAreas ||
      data.inventoryLayer === InventoryLayer.PohjoisPohjanmaaRoutes)
      ? t(
          `data.pohjoisPohjanmaaSignificance.${data.significance}`,
          data.significance
        )
      : data.significance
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
        <Field
          key={key}
          label={t(`details.field.${key}`)}
          value={
            key === "type"
              ? getInventoryType(t, data)
              : key === "significance"
                ? significance
                : data[key]
          }
        />
      ))}
      <Field
        label={t("settings.inventory.identifier")}
        value={data.identifier}
      />
      <Field label={t("details.field.id")} value={data.siteId} />
      {data.lengthM != null && (
        <Field label={t("settings.inventory.routeLength")}>
          {(data.lengthM / 1000).toLocaleString(i18n.language, {
            maximumFractionDigits: 2
          })}{" "}
          km
        </Field>
      )}
      {data.areaHa != null && (
        <Field label={t("settings.inventory.areaHa")}>
          {data.areaHa.toLocaleString(i18n.language, {
            maximumFractionDigits: 2
          })}{" "}
          ha
        </Field>
      )}
      <Field label={t("settings.inventory.mainValue")} value={data.mainValue} />
      {values.length > 0 && (
        <Field label={t("settings.inventory.values")}>
          <List
            data={values}
            contentFn={(value) =>
              data.inventoryLayer === InventoryLayer.KainuuSites
                ? t(`data.kainuuValues.${value}`, value)
                : value
            }
          />
        </Field>
      )}
      {(
        ["history", "landscape", "current", "project", "inventoryDate"] as const
      ).map((key) => (
        <Field
          key={key}
          label={
            (isLappi || isEtelaKarjala || isKeskiPohjanmaa) && key === "project"
              ? t("settings.inventory.siteSource")
              : t(`settings.inventory.${key}`)
          }
          value={data[key]}
        />
      ))}
      {data.building && Object.entries(data.building).map(([key, value]) => (
        <Field key={key} label={t(`settings.helsinkiBuilding.${key}`)}>
          <span lang="fi" className="text-break">{value}</span>
        </Field>
      ))}
      {data.aland &&
        (
          [
            "inventoryYear",
            "description",
            "assessment",
            "protectionType",
            "protectionDecision",
            "protectionDate",
            "protectionScope",
            "notes"
          ] as const
        ).map((key) => {
          const value = data.aland?.[key]
          return (
            value && (
              <Field key={key} label={t(`settings.inventory.${key}`)}>
                <span lang="sv" style={{ whiteSpace: "pre-line" }}>
                  {value}
                </span>
              </Field>
            )
          )
        })}
      {data.rationale && (
        <Field label={t("settings.inventory.rationale")}>
          {data.rationale}
        </Field>
      )}
      {props.isOpen && data.details && (
        <div className="mt-2 text-break" lang="fi">
          {renderDetails(data.details)}
        </div>
      )}
      {props.isOpen && data.image && (
        <figure className="my-2">
          <a href={data.image} target="_blank" rel="noreferrer">
            <img
              className="img-fluid rounded"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(event) => {
                event.currentTarget.hidden = true
              }}
              src={data.image}
              alt={data.name}
            />
          </a>
          <figcaption className="small">
            {isEtelaPohjanmaa ? (
              <a href={data.image} target="_blank" rel="noreferrer">
                {t("settings.inventory.etelaPohjanmaaPhoto")}
              </a>
            ) : (
              t("settings.inventory.photo")
            )}
          </figcaption>
        </figure>
      )}
      {data.reports?.map((url, index, reports) => {
        const label = isKeskiPohjanmaa || isLappi
          ? t("settings.inventory.planReport", { page: url.split("#page=")[1] })
          : isEtelaKarjala
            ? t("settings.inventory.etelaKarjalaReport")
            : data.reportPage
              ? t("settings.inventory.downloadReport", { page: data.reportPage })
              : t("settings.inventory.openReport", {
                  number: reports.length > 1 ? ` ${index + 1}` : ""
                })
        return (
          <InventoryLink key={url} href={url}>
            {label}
          </InventoryLink>
        )
      })}
      {isEtelaPohjanmaa && (
        <InventoryLink href="https://epliitto.fi/kulttuuriympariston-teemakartta/">
          {t("settings.inventory.openThemeMap")}
        </InventoryLink>
      )}
      {data.card && (
        <InventoryLink href={data.card}>
          {isEtelaKarjala
            ? t("settings.inventory.etelaKarjalaRegister")
            : t("settings.inventory.card")}
        </InventoryLink>
      )}
    </MapFeatureCollapsePanel>
  )
}
