import { Form } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import {
  historicalAtlasMaps,
  landscapeHistoryLayers,
  LayerGroup,
  satakuntaLayers,
  type SatakuntaLayer
} from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { LandscapeHistoryIcon } from "../../../component/feature/component/LandscapeHistoryIcon"
import { landscapeHistoryLegend } from "../../../../common/landscapeHistorySymbols"
import { SvgIcon } from "../../../component/feature/component/SvgIcon"
import {
  satakuntaAreaIconStyles,
  satakuntaPointIconStyles
} from "../../../component/feature/component/satakuntaIconStyles"
import { toggleSelection } from "../../../util"
import { FeatureImageAndLabel } from "./FeatureImageAndLabel"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

export function LounaistietoMapLayerSelectionPanel() {
  return (
    <>
      <HistoricalAtlasesPanel />
      <LandscapeHistoryPanel />
      <SatakuntaHeritagePanel />
    </>
  )
}

function LounaistietoSource({
  source
}: {
  source: "atlasSource" | "landscapeSource" | "satakuntaSource"
}) {
  const { t } = useTranslation()
  return (
    <Form.Text>
      {t(`settings.lounaistieto.${source}`)}
      {" · Lounaistieto · "}
      <a
        href="https://creativecommons.org/licenses/by/4.0/"
        target="_blank"
        rel="noreferrer"
      >
        CC BY 4.0
      </a>
    </Form.Text>
  )
}

function HistoricalAtlasesPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayer, enabled, opacity } = useAppSelector(
    (s) => s.historicalAtlases
  )
  const layerGroup = LayerGroup.HistoricalAtlases

  return (
    <LayerPanel
      layerGroup={layerGroup}
      enabled={enabled}
      title={t("settings.lounaistieto.historicalMapsTitle")}
    >
      <fieldset className="mb-3" disabled={!enabled}>
        <legend className="h6">
          {t("settings.lounaistieto.chooseHistoricalMap")}
        </legend>
        {Object.values(historicalAtlasMaps).map((layer) => (
          <Form.Check
            key={layer}
            type="radio"
            name="historicalAtlasMap"
            id={`historicalAtlasMap-${layer}`}
            checked={selectedLayer === layer}
            label={t(`settings.lounaistieto.${layer}`)}
            onChange={() =>
              dispatch(actions.selectVisibleLayers({ layerGroup, layer }))
            }
          />
        ))}
        <Form.Text>{t("settings.lounaistieto.coverage")}</Form.Text>
      </fieldset>
      <LayerTransparencyInput
        layerGroup={layerGroup}
        opacity={opacity}
        disabled={!enabled}
      />
      <LounaistietoSource source="atlasSource" />
    </LayerPanel>
  )
}

function LandscapeHistoryPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayers, enabled, opacity } = useAppSelector(
    (s) => s.landscapeHistory
  )
  const layerGroup = LayerGroup.LandscapeHistory
  const { Map: map, Coverage: coverage } = landscapeHistoryLayers

  return (
    <LayerPanel
      layerGroup={layerGroup}
      enabled={enabled}
      title={t("settings.lounaistieto.landscapeTitle")}
    >
      <div className="mb-3">
        {[map, coverage].map((layer) => (
          <div key={layer} className="d-flex align-items-center">
            <Form.Check
              id={`landscapeHistory-${layer}`}
              checked={selectedLayers.includes(layer)}
              disabled={!enabled}
              label={t(`settings.lounaistieto.${layer}`)}
              onChange={() =>
                dispatch(
                  actions.selectVisibleLayers({
                    layerGroup,
                    layers: toggleSelection(layer, selectedLayers)
                  })
                )
              }
            />
          </div>
        ))}
      </div>
      <details className="mb-3">
        <summary>{t("settings.lounaistieto.heritageLegend")}</summary>
        <LandscapeHistoryLegend />
      </details>
      <LayerTransparencyInput
        layerGroup={layerGroup}
        opacity={opacity}
        disabled={!enabled}
      />
      <LounaistietoSource source="landscapeSource" />
    </LayerPanel>
  )
}

function SatakuntaHeritagePanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayers, enabled, opacity } = useAppSelector(
    (s) => s.satakuntaHeritage
  )
  const layerGroup = LayerGroup.SatakuntaHeritage

  function checkbox(layer: SatakuntaLayer) {
    return (
      <Form.Check
        id={`satakuntaHeritage-${layer}`}
        checked={selectedLayers.includes(layer)}
        disabled={!enabled}
        label={t(`settings.lounaistieto.${layer}`)}
        onChange={() =>
          dispatch(
            actions.selectVisibleLayers({
              layerGroup,
              layers: toggleSelection(layer, selectedLayers)
            })
          )
        }
      />
    )
  }

  return (
    <LayerPanel
      layerGroup={layerGroup}
      enabled={enabled}
      title={t("settings.lounaistieto.satakuntaTitle")}
    >
      <fieldset className="mb-3">
        <legend className="h6">{t("settings.lounaistieto.heritage")}</legend>
        {checkbox(satakuntaLayers.Areas)}
        {checkbox(satakuntaLayers.Settlements)}
        {checkbox(satakuntaLayers.Sites)}
        <Form.Text>{t("settings.lounaistieto.heritageScale")}</Form.Text>
        <details className="mt-2">
          <summary>{t("settings.lounaistieto.heritageLegend")}</summary>
          <SatakuntaLegend />
        </details>
      </fieldset>
      <fieldset className="border-top pt-3 mb-3">
        <legend className="h6">
          {t("settings.lounaistieto.satakuntaOverlaysTitle")}
        </legend>
        {checkbox(satakuntaLayers.Roads)}
        {checkbox(satakuntaLayers.Shoreline)}
      </fieldset>
      <LayerTransparencyInput
        layerGroup={layerGroup}
        opacity={opacity}
        disabled={!enabled}
      />
      <LounaistietoSource source="satakuntaSource" />
    </LayerPanel>
  )
}

const satakuntaLegendSections = [
  ["areaSymbols", satakuntaAreaIconStyles],
  ["pointSymbols", satakuntaPointIconStyles]
] as const

function SatakuntaLegend() {
  const { t, i18n } = useTranslation()
  return satakuntaLegendSections.map(([section, styles]) => {
    const symbols = Object.entries(styles)
      .map(([category, style]) => ({
        category,
        style,
        label: t(`settings.lounaistieto.heritageSymbols.${category}`)
      }))
      .sort((a, b) => a.label.localeCompare(b.label, i18n.language))
    return (
      <Form.Group key={section} className="mt-3 mb-4">
        <h6>{t(`settings.lounaistieto.${section}`)}</h6>
        {symbols.map(({ category, style, label }) => (
          <FeatureImageAndLabel
            key={category}
            label={label}
            icon={
              <SvgIcon
                {...style}
                uniqueId={`satakunta-legend-${section}-${category.replaceAll(" ", "-")}`}
              />
            }
          />
        ))}
      </Form.Group>
    )
  })
}

function LandscapeHistoryLegend() {
  const { t } = useTranslation()
  const sections = [
    ["alue", "area"],
    ["viiva", "line"],
    ["piste", "point"]
  ] as const
  return sections.map(([section, group]) => (
    <Form.Group key={group} className="mt-3 mb-4">
      <h6>{t(`settings.lounaistieto.legend.${section}`)}</h6>
      {landscapeHistoryLegend[group].map(([key, , symbol]) => (
        <FeatureImageAndLabel
          key={key}
          label={t(`settings.lounaistieto.landscapeSymbols.${group}.${key}`)}
          icon={<LandscapeHistoryIcon symbol={symbol} />}
        />
      ))}
    </Form.Group>
  ))
}
