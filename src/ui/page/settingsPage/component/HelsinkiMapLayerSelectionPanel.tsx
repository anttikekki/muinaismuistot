import type { SplitLayerProps } from "../useSplitLayers"
import React, { useCallback, useMemo } from "react"
import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import {
  HelsinkiHistoricalMap,
  HelsinkiFortificationLayer,
  LayerGroup
} from "../../../../common/layers.types"
import { actions } from "../../../../store/settingsSlice"
import { toggleSelection } from "../../../util"
import { LayerCheckbox } from "./LayerCheckbox"
import { LayerTransparencyInput } from "./LayerTransparencyInput"
import { MaalinnoitusFeatureIcon } from "../../../component/feature/component/Icon"
import {
  MaalinnoitusKohdetyyppi,
  MaalinnoitusRajaustyyppi
} from "../../../../common/maalinnoitusHelsinki.types"
import { LayerPanel } from "./LayerPanel"

const historicalMaps = Object.values(HelsinkiHistoricalMap)
const plans = [
  HelsinkiHistoricalMap.Helsingfors_generalplan_for_stor_helsingfors_1923,
  HelsinkiHistoricalMap.Helsingin_kaupungin_keskiosien_yleiskaavaehdotus_1932,
  HelsinkiHistoricalMap.Helsingin_yleiskaavaehdotus_1960,
  HelsinkiHistoricalMap.Tarkistettu_maankaytto_v_1980_1972,
  HelsinkiHistoricalMap.Helsingin_yleiskaava_1992
]
const guides = historicalMaps.filter((map) => map.startsWith("Opaskartta_"))
const photos = historicalMaps.filter((map) => map.startsWith("Ortoilmakuva_"))
const mapGroups = {
  maps: historicalMaps.filter(
    (map) =>
      !plans.includes(map) && !guides.includes(map) && !photos.includes(map)
  ),
  plans,
  guides,
  photos
}

const FeatureLabelsForLayer: React.FC<{
  layer: HelsinkiFortificationLayer
}> = ({ layer }) => {
  const { t } = useTranslation()
  switch (layer) {
    case HelsinkiFortificationLayer.Maalinnoitus_kohteet:
      return (
        <>
          <div className="ms-3">
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Asema}
            />
            <span>{t(`data.helsinki.feature.asema`)}</span>
          </div>
          <div className="ms-3">
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Luola}
            />
            <span>{t(`data.helsinki.feature.luola`)}</span>
          </div>
          <div className="ms-3">
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Tykkitie}
            />
            <span>{t(`data.helsinki.feature.tykkitie`)}</span>
          </div>
          <div className="ms-3">
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Tykkipatteri}
            />
            <span>{t(`data.helsinki.feature.tykkipatteri`)}</span>
          </div>
        </>
      )
    case HelsinkiFortificationLayer.Maalinnoitus_rajaukset:
      return (
        <>
          <div className="ms-3">
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_rajaukset}
              type={MaalinnoitusRajaustyyppi.Tukikohta}
            />
            <span>{t(`data.helsinki.feature.puolustusasemanRaja`)}</span>
          </div>
          <div className="ms-3">
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_rajaukset}
              type={MaalinnoitusRajaustyyppi.Puolustusasema}
            />
            <span>{t(`data.helsinki.feature.tukikohdanRaja`)}</span>
          </div>
        </>
      )
    default:
      return null
  }
}

export function HelsinkiFortificationsPanel({
  enabled,
  selectedLayers,
  onChange
}: SplitLayerProps<HelsinkiFortificationLayer>) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const opacity = useAppSelector((s) => s.helsinki.opacity)
  const onSelectLayer = useCallback(
    (layer: HelsinkiFortificationLayer) => {
      if (selectedLayers.length === 1 && selectedLayers.includes(layer))
        return onChange(false)
      dispatch(
        actions.selectVisibleLayers({
          layerGroup: LayerGroup.Helsinki,
          layers: toggleSelection(layer, selectedLayers)
        })
      )
    },
    [dispatch, selectedLayers, onChange]
  )
  const checkboxes = useMemo(
    () =>
      Object.values(HelsinkiFortificationLayer)
        .sort((a, b) =>
          t(`data.helsinki.layer.${a}`).localeCompare(
            t(`data.helsinki.layer.${b}`)
          )
        )
        .map((layer) => (
          <LayerCheckbox
            key={layer}
            label={t(`data.helsinki.layer.${layer}`)}
            layer={layer}
            selectedLayers={selectedLayers}
            onSelectLayer={onSelectLayer}
            showIcon={false}
            disabled={!enabled}
          >
            <FeatureLabelsForLayer layer={layer} />
          </LayerCheckbox>
        )),
    [selectedLayers, onSelectLayer, enabled, t]
  )

  return (
    <LayerPanel
      layerGroup={LayerGroup.Helsinki}
      title={t("settings.helsinki.fortifications")}
      enabled={enabled}
      onChange={onChange}
    >
      <Form>
        <h6>
          <Trans
            i18nKey="data.register.nameWithLink.maalinnoitus"
            components={{ a: <a /> }}
          />
        </h6>
        <Form.Group className="mb-3">{checkboxes}</Form.Group>
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Helsinki}
          disabled={!enabled}
        />

        <Form.Text className="d-block mb-2">
          {t("settings.helsinki.transparencyInfo")}
        </Form.Text>
        <Form.Text>
          <Trans
            i18nKey="settings.helsinki.licence"
            components={{ a: <a /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}

export function HelsinkiMapLayerSelectionPanel({
  enabled,
  onChange
}: {
  enabled: boolean
  onChange: (enabled: boolean) => void
}) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { historicalMap, opacity } = useAppSelector((s) => s.helsinki)
  return (
    <LayerPanel
      layerGroup={LayerGroup.Helsinki}
      title={t("settings.helsinki.title")}
      enabled={enabled}
      onChange={onChange}
    >
      <Form>
        <fieldset className="mb-3" disabled={!enabled}>
          {Object.entries(mapGroups).map(([group, maps]) => {
            const yearsOnly = group === "guides" || group === "photos"
            return (
              <fieldset key={group} className="ms-3 mt-2">
                <legend className="h6">
                  {t(`settings.helsinki.${group}`)}
                </legend>
                <div className={yearsOnly ? "row row-cols-3 g-1" : undefined}>
                  {maps.map((map) => (
                    <div key={map}>
                      <Form.Check
                        type="radio"
                        name="helsinkiHistoricalMap"
                        id={`helsinkiHistoricalMap-${map}`}
                        checked={historicalMap === map}
                        disabled={!enabled}
                        onChange={() =>
                          dispatch(actions.selectHelsinkiHistoricalMap(map))
                        }
                        label={
                          yearsOnly
                            ? map.slice(-4)
                            : t(`data.helsinki.historicalMap.${map}`)
                        }
                      />
                    </div>
                  ))}
                </div>
                {group === "photos" && (
                  <Form.Text>{t("settings.helsinki.coverage")}</Form.Text>
                )}
              </fieldset>
            )
          })}
        </fieldset>

        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Helsinki}
          disabled={!enabled}
        />

        <Form.Text className="d-block mb-2">
          {t("settings.helsinki.transparencyInfo")}
        </Form.Text>
        <Form.Text>
          <Trans
            i18nKey="settings.helsinki.licence"
            components={{ a: <a /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}
