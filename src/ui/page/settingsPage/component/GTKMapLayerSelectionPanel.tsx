import React, { useCallback } from "react"
import { Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { GtkLayer, LayerGroup } from "../../../../common/layers.types"
import { ActionTypeEnum } from "../../../../store/actionTypes"
import { FeatureImageAndLabel } from "./FeatureImageAndLabel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"
import { LayerPanel } from "./LayerPanel"

const soilLegend = [
  "maalajit_kalliopaljastuma",
  "maalajit_kalliomaa",
  "maalajit_rakka",
  "maalajit_kivia",
  "maalajit_sekalajitteinen_maalaji",
  "maalajit_karkearakenteinen_maalaaji",
  "maalajit_hienorakenteinen_maalaji",
  "maalajit_liejuinen_hienorakenteinen_maalaji",
  "maalajit_savi",
  "maalajit_lieju",
  "maalajit_paksu_turvekerros",
  "maalajit_taytemaa",
  "maalajit_kartoittamaton",
  "maalajit_vesi",
  "maalajit_soistuma",
  "maalajit_ohut_turvekerros"
]

export const GTKMapLayerSelectionPanel: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { enabled, opacity, selectedLayers } = useAppSelector(
    (settings) => settings.gtk
  )

  const onSelectLayer = useCallback(
    (layer: GtkLayer) =>
      dispatch({
        type: ActionTypeEnum.SELECT_VISIBLE_LAYERS,
        layerGroup: LayerGroup.GTK,
        layers: [layer]
      }),
    [dispatch]
  )

  const title = t(`settings.gtk.title`)

  return (
    <LayerPanel layerGroup={LayerGroup.GTK} title={title} enabled={enabled}>
      <Form>
        <div className="h6">
          <Form.Check
            type="radio"
            name="GtkLayer"
            id={GtkLayer.muinaisrannat}
            onChange={() => onSelectLayer(GtkLayer.muinaisrannat)}
            checked={selectedLayers.includes(GtkLayer.muinaisrannat)}
            label={
              <Trans
                i18nKey={`data.gtk.layer.${GtkLayer.muinaisrannat}`}
                components={{ a: <a /> }}
              />
            }
            disabled={!enabled}
          ></Form.Check>
        </div>

        <Form.Group className="mb-4">
          <FeatureImageAndLabel
            iconPath="images/muinaisrannat_supra_akvaattinen.png"
            label={t(`data.gtk.feature.supra-akvaattinen`)}
          />
          <FeatureImageAndLabel
            iconPath="images/muinaisrannat_yoldia.png"
            label={t(`data.gtk.feature.yoldia`)}
          />
          <FeatureImageAndLabel
            iconPath="images/muinaisrannat_litorina.png"
            label={t(`data.gtk.feature.litorina`)}
          />
        </Form.Group>

        <div className="h6">
          <Form.Check
            type="radio"
            name="GtkLayer"
            id={GtkLayer.maapera_200k_maalaji}
            onChange={() => onSelectLayer(GtkLayer.maapera_200k_maalaji)}
            checked={selectedLayers.includes(GtkLayer.maapera_200k_maalaji)}
            label={t(`data.gtk.layer.${GtkLayer.maapera_200k_maalaji}`)}
            disabled={!enabled}
          ></Form.Check>
        </div>

        <Form.Group className="mb-4">
          {soilLegend.map((key) => (
            <FeatureImageAndLabel
              key={key}
              iconPath={`images/${key}.png`}
              label={t(`data.gtk.feature.${key}`)}
            />
          ))}
        </Form.Group>

        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.GTK}
          disabled={!enabled}
        />

        <Form.Text>{t(`settings.gtk.licence`)}</Form.Text>
      </Form>
    </LayerPanel>
  )
}
