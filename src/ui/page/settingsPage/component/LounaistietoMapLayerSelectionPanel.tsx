import { useEffect, useState } from "react"
import { Button, Form, Modal } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import {
  LayerGroup,
  LounaistietoHistoricalMap,
  LounaistietoLayer
} from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { toggleSelection } from "../../../util"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

export function LounaistietoMapLayerSelectionPanel() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayers, historicalMap, enabled, opacity } = useAppSelector(
    (s) => s.lounaistieto
  )

  function checkbox(layer: LounaistietoLayer) {
    return (
      <Form.Check
        id={`lounaistieto-${layer}`}
        disabled={!enabled}
        checked={selectedLayers.includes(layer)}
        label={t(`settings.lounaistieto.${layer}`)}
        onChange={() =>
          dispatch(
            actions.selectVisibleLayers({
              layerGroup: LayerGroup.Lounaistieto,
              layers: toggleSelection(layer, selectedLayers)
            })
          )
        }
      />
    )
  }

  return (
    <LayerPanel
      layerGroup={LayerGroup.Lounaistieto}
      title={t("settings.lounaistieto.title")}
      enabled={enabled}
    >
      <Form>
        <fieldset className="mb-3">
          <legend className="h6">
            {checkbox(LounaistietoLayer.HistoricalMap)}
          </legend>
          {Object.values(LounaistietoHistoricalMap).map((map) => (
            <div key={map} className="d-flex align-items-center ms-3">
              <Form.Check
                type="radio"
                name="lounaistietoHistoricalMap"
                id={`lounaistietoHistoricalMap-${map}`}
                disabled={
                  !enabled ||
                  !selectedLayers.includes(LounaistietoLayer.HistoricalMap)
                }
                checked={historicalMap === map}
                onChange={() =>
                  dispatch(actions.selectLounaistietoHistoricalMap(map))
                }
                label={t(`settings.lounaistieto.${map}`)}
              />
              {map === LounaistietoHistoricalMap.LandscapeHistory && (
                <LandscapeHistoryLegend />
              )}
            </div>
          ))}
          <Form.Text>{t("settings.lounaistieto.coverage")}</Form.Text>
        </fieldset>
        <Form.Group className="mb-3">
          {checkbox(LounaistietoLayer.LandscapeCoverage)}
          {checkbox(LounaistietoLayer.Roads)}
          {checkbox(LounaistietoLayer.Shoreline)}
        </Form.Group>
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Lounaistieto}
          disabled={!enabled}
        />
        <Form.Text>
          <Trans
            i18nKey="mapAttribution.sources.lounaistieto"
            components={{ a: <a target="_blank" rel="noreferrer" /> }}
          />
        </Form.Text>
      </Form>
    </LayerPanel>
  )
}

function LandscapeHistoryLegend() {
  const { t } = useTranslation()
  const [show, setShow] = useState(false)
  const service = useAppSelector((s) => s.lounaistieto.url.landscapeHistory)
  const title = t("settings.lounaistieto.legend.title")

  // The settings offcanvas also listens for Escape on document.
  useEffect(() => {
    if (!show) return
    function closeLegend(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation()
        setShow(false)
      }
    }
    window.addEventListener("keydown", closeLegend, true)
    return () => window.removeEventListener("keydown", closeLegend, true)
  }, [show])

  return (
    <>
      <Button
        type="button"
        variant="link"
        className="p-1 ms-1"
        aria-label={title}
        aria-haspopup="dialog"
        title={title}
        onClick={() => setShow(true)}
      >
        <i className="bi bi-info-circle" aria-hidden="true" />
      </Button>
      <Modal
        show={show}
        onHide={() => setShow(false)}
        scrollable
        aria-labelledby="landscape-legend-title"
      >
        <Modal.Header closeButton closeLabel={t("common.button.close")}>
          <Modal.Title id="landscape-legend-title">{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {(["alue", "viiva", "piste"] as const).map((type) => {
            const label = t(`settings.lounaistieto.legend.${type}`)
            const url = `${service}?service=WMS&version=1.1.1&request=GetLegendGraphic&format=image/png&layer=maisemahistoria_${type}_kooste`
            return (
              <section key={type} className="mb-3">
                <h6>{label}</h6>
                <img className="img-fluid bg-white" src={url} alt={label} />
              </section>
            )
          })}
        </Modal.Body>
      </Modal>
    </>
  )
}
