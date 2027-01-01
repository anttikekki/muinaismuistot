import { inventoryGroups, InventoryLayer, isHelsinkiBuildingLayer } from "../../common/layers.types"
import { hasVisibleHelsinkiLayers } from "../../common/util/helsinkiLayers"
import React, { useCallback } from "react"
import { Dropdown } from "react-bootstrap"
import { SourceAttribution } from "./SourceAttribution"
import { useTranslation } from "react-i18next"
import { shallowEqual } from "react-redux"
import { useAppDispatch, useAppSelector } from "../../store/hooks"
import { actions } from "../../store/settingsSlice"
import { PageId } from "../../store/storeTypes"

export const MapAttribution: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  const showSettings = useCallback(() => {
    dispatch(actions.showPage(PageId.Settings))
  }, [dispatch])

  const sources = useAppSelector(
    (settings) =>
      [
        settings.maanmittauslaitos.basemap.enabled
          ? "mml"
          : settings.maanmittauslaitos.vanhatKartat.enabled
            ? "oldMaps"
            : undefined,
        settings.museovirasto.enabled &&
        settings.museovirasto.selectedLayers.length > 0
          ? "museovirasto"
          : undefined,
        settings.ahvenanmaa.enabled &&
        settings.ahvenanmaa.selectedLayers.length > 0
          ? "ahvenanmaa"
          : undefined,
        settings.gtk.enabled && settings.gtk.selectedLayers.length > 0
          ? "gtk"
          : undefined,
        settings.historicalAtlases.enabled ||
        (settings.landscapeHistory.enabled && settings.landscapeHistory.selectedLayers.length > 0) ||
        (settings.satakuntaHeritage.enabled && settings.satakuntaHeritage.selectedLayers.length > 0)
          ? "lounaistieto"
          : undefined,
        ...inventoryGroups.filter(group =>
          settings[group].enabled && (group === "uusimaaHeritage"
            ? settings[group].selectedLayers.includes(InventoryLayer.UusimaaHeritageAreas)
            : settings[group].selectedLayers.length > 0)
        ),
        settings.uusimaaHeritage.enabled &&
        settings.uusimaaHeritage.selectedLayers.some(isHelsinkiBuildingLayer)
          ? "helsinkiBuildings"
          : undefined,
        settings.uusimaa.enabled && settings.uusimaa.selectedLayers.length > 0
          ? "uusimaa"
          : undefined,
        settings.espoo.enabled ? "espoo" : undefined,
        settings.vantaa.enabled ? "vantaa" : undefined,
        settings.turku.enabled ? "turku" : undefined,
        hasVisibleHelsinkiLayers(settings.helsinki)
          ? settings.helsinki.historicalMapEnabled ? "helsinki" : "fortifications"
          : undefined,
        settings.maannousuInfo.enabled ? "maannousuInfo" : undefined,
        settings.parishes1938.enabled ? "parishes1938" : undefined,
        settings.viabundus.enabled ? "viabundus" : undefined,
        settings.models.enabled ? "models" : undefined,
        settings.maisemanMuisti.enabled ? "maisemanMuisti" : undefined
      ].filter((source): source is string => source !== undefined),
    shallowEqual
  )

  return (
    <Dropdown id="map-attribution" drop="up" align="end">
      <Dropdown.Toggle
        size="sm"
        variant="light"
        title={t("mapAttribution.title")}
      >
        <i className="bi bi-info-circle me-1" aria-hidden="true" />
        {t("mapAttribution.button")}
      </Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Header>{t("mapAttribution.title")}</Dropdown.Header>
        <div className="map-attribution-sources">
          {sources.map((source) => (
            <div key={source}>
              <SourceAttribution source={source} />
            </div>
          ))}
        </div>
        <Dropdown.Divider />
        <Dropdown.Item as="button" onClick={showSettings}>
          {t("mapAttribution.showAll")}
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  )
}
