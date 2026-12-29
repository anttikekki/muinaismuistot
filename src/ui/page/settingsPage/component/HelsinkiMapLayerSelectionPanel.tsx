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

export const HelsinkiMapLayerSelectionPanel: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const {
    historicalMap,
    historicalMapEnabled,
    selectedLayers,
    enabled,
    opacity
  } = useAppSelector((settings) => settings.helsinki)
  const onSelectLayer = useCallback(
    (layer: HelsinkiFortificationLayer) => {
      dispatch(
        actions.selectVisibleLayers({
          layerGroup: LayerGroup.Helsinki,
          layers: toggleSelection(layer, selectedLayers)
        })
      )
    },
    [dispatch, selectedLayers]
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

  const title = t(`settings.helsinki.title`)

  return (
    <LayerPanel
      layerGroup={LayerGroup.Helsinki}
      title={title}
      enabled={enabled}
    >
      <Form>
        <h6>
          <Form.Check
            id="helsinkiFortificationsEnabled"
            disabled={!enabled}
            checked={selectedLayers.length > 0}
            onChange={(event) =>
              dispatch(
                actions.selectVisibleLayers({
                  layerGroup: LayerGroup.Helsinki,
                  layers: event.target.checked
                    ? Object.values(HelsinkiFortificationLayer)
                    : []
                })
              )
            }
            label={
              <Trans
                i18nKey="data.register.nameWithLink.maalinnoitus"
                components={{ a: <a /> }}
              />
            }
          />
        </h6>
        <Form.Group className="mb-3">{checkboxes}</Form.Group>

        <fieldset className="mb-3" disabled={!enabled}>
          <legend className="h6">
            <Form.Check
              id="helsinkiHistoricalMapEnabled"
              label={t("settings.helsinki.historicalMap")}
              checked={historicalMapEnabled}
              disabled={!enabled}
              onChange={(event) =>
                dispatch(
                  actions.enableHelsinkiHistoricalMap(event.target.checked)
                )
              }
            />
          </legend>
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
                        disabled={!enabled || !historicalMapEnabled}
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
