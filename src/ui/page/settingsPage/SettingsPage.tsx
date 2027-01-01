import { SettingsFooter } from "./component/SettingsFooter"
import React, { useState } from "react"
import type { AccordionEventKey } from "react-bootstrap/AccordionContext"
import { Accordion, Badge, Form } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { PageId } from "../../../store/storeTypes"
import { Page } from "../Page"
import { AhvenanmaaLayerSelectionPanel } from "./component/AhvenanmaaLayerSelectionPanel"
import { GTKMapLayerSelectionPanel } from "./component/GTKMapLayerSelectionPanel"
import { InventorySelection } from "./component/InventoryPanels"
import { UusimaaPanel } from "./component/UusimaaPanel"
import {
  HistoricalAtlasesPanel,
  LandscapeHistoryPanel,
  SatakuntaHeritagePanel
} from "./component/LounaistietoMapLayerSelectionPanel"
import {
  HelsinkiMapLayerSelectionPanel,
  HelsinkiFortificationsPanel
} from "./component/HelsinkiMapLayerSelectionPanel"
import { MaannousuInfoLayerSettingsPanel } from "./component/MaannousuInfoLayerSettingsPanel"
import { MaisemanMuistiLayerSelectionPanel } from "./component/MaisemanMuistiLayerSelectionPanel"
import {
  MMLHistoricalMapLayerSelectionPanel,
  MMLMapLayerSelectionPanel
} from "./component/MMLMapLayerSelectionPanel"
import { ModelsLayerSelectionPanel } from "./component/ModelsLayerSelectionPanel"
import { MuseovirastoLayerSelectionPanel } from "./component/MuseovirastoLayerSelectionPanel"
import { EspooMapLayerSelectionPanel } from "./component/EspooMapLayerSelectionPanel"
import { VantaaMapLayerSelectionPanel } from "./component/VantaaMapLayerSelectionPanel"
import { TurkuMapLayerSelectionPanel } from "./component/TurkuMapLayerSelectionPanel"
import { Parishes1938Panel } from "./component/Parishes1938Panel"
import { ViabundusMapLayerSelectionPanel } from "./component/ViabundusMapLayerSelectionPanel"

import { shallowEqual } from "react-redux"
import { inventoryGroups, LayerGroup } from "../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../store/hooks"
import { actions, layerSettings } from "../../../store/settingsSlice"
import { LayerPanelContext } from "./component/LayerPanel"
import { useSplitLayers } from "./useSplitLayers"

export const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation()
  const [openSections, setOpenSections] = useState<string[]>([])
  const [expanded, setExpanded] = useState<Record<string, string | undefined>>(
    {}
  )
  const dispatch = useAppDispatch()
  const layers = useAppSelector(layerSettings, shallowEqual)
  const { maps, fortifications, heritage, overlays } = useSplitLayers()
  function toggleBuildings(enabled: boolean) {
    dispatch(actions.enableInventoryGroups(enabled))
    if (heritage.enabled !== enabled) heritage.onChange(enabled)
  }

  function row(id: LayerGroup, panel: React.ReactNode) {
    return { id, panel, enabled: layers[id].enabled }
  }
  const sections = [
    {
      key: "base",
      rows: [row(LayerGroup.MMLPohjakartta, <MMLMapLayerSelectionPanel />)]
    },
    {
      key: "culture",
      rows: [
        row(LayerGroup.Museovirasto, <MuseovirastoLayerSelectionPanel />),
        row(LayerGroup.Ahvenanmaa, <AhvenanmaaLayerSelectionPanel />),
        row(LayerGroup.MaisemanMuisti, <MaisemanMuistiLayerSelectionPanel />),
        row(LayerGroup.Models, <ModelsLayerSelectionPanel />),
        {
          id: "fortifications",
          enabled: fortifications.enabled,
          panel: <HelsinkiFortificationsPanel {...fortifications} />
        }
      ]
    },
    {
      key: "buildings",
      rows: [
        ...inventoryGroups.map((group) => ({
          id: group,
          panel: <InventorySelection group={group} />,
          enabled: layers[group].enabled && layers[group].selectedLayers.length > 0,
          title: t(`settings.regions.${group}`)
        })),
        {
          id: "heritage",
          title: t("settings.regions.satakunta"),
          enabled: heritage.enabled,
          panel: <SatakuntaHeritagePanel {...heritage} />
        }
      ].sort((a, b) =>
        a.title.localeCompare(b.title, i18n.language)
      )
    },
    {
      key: "maps",
      rows: [
        row(
          LayerGroup.MMLVanhatKartat,
          <MMLHistoricalMapLayerSelectionPanel />
        ),
        row(LayerGroup.HistoricalAtlases, <HistoricalAtlasesPanel />),
        ...[
          {
            id: "helsinkiMaps",
            enabled: maps.enabled,
            panel: <HelsinkiMapLayerSelectionPanel {...maps} />,
            title: t("settings.helsinki.title")
          },
          {
            ...row(LayerGroup.Espoo, <EspooMapLayerSelectionPanel />),
            title: t("settings.espoo.title")
          },
          {
            ...row(LayerGroup.Turku, <TurkuMapLayerSelectionPanel />),
            title: t("settings.turku.title")
          },
          {
            ...row(LayerGroup.Vantaa, <VantaaMapLayerSelectionPanel />),
            title: t("settings.vantaa.title")
          }
        ].sort((a, b) => a.title.localeCompare(b.title, i18n.language))
      ]
    },
    {
      key: "land",
      rows: [
        {
          ...row(LayerGroup.Parishes1938, <Parishes1938Panel />),
          title: t("settings.parishes1938.title")
        },
        {
          ...row(LayerGroup.Viabundus, <ViabundusMapLayerSelectionPanel />),
          title: t("settings.viabundus.title")
        },
        {
          ...row(LayerGroup.Uusimaa, <UusimaaPanel />),
          title: t("settings.uusimaa.title")
        },
        {
          ...row(LayerGroup.LandscapeHistory, <LandscapeHistoryPanel />),
          title: t("settings.lounaistieto.landscapeTitle")
        },
        {
          id: "overlays",
          title: t("settings.lounaistieto.satakuntaOverlaysTitle"),
          enabled: overlays.enabled,
          panel: <SatakuntaHeritagePanel {...overlays} overlays />
        }
      ].sort((a, b) => a.title.localeCompare(b.title, i18n.language))
    },
    {
      key: "soil",
      rows: [
        row(LayerGroup.GTK, <GTKMapLayerSelectionPanel />),
        row(LayerGroup.MaannousuInfo, <MaannousuInfoLayerSettingsPanel />)
      ]
    }
  ] as const
  function selectSections(selection: AccordionEventKey) {
    const next = Array.isArray(selection)
      ? selection
      : selection
        ? [selection]
        : []
    const opened = sections.find(
      ({ key }) => next.includes(key) && !openSections.includes(key)
    )
    if (opened && opened.rows.length === 1) {
      setExpanded((prev) => ({ ...prev, [opened.key]: opened.rows[0].id }))
    }
    setOpenSections(next)
  }

  const topics = sections.map(({ key, rows }) => {
    const active = rows.filter((row) => row.enabled).length
    const countLabel = t("settings.topics.datasetCount", {
      active,
      total: rows.length
    })
    return (
      <Accordion.Item key={key} eventKey={key}>
        <Accordion.Header>
          <span className="flex-grow-1">
            {t(`settings.topics.${key}`)}
          </span>
          <Badge
            pill
            bg={active ? "primary" : "secondary"}
            className="mx-2"
            title={countLabel}
            aria-hidden="true"
          >
            {active}/{rows.length}
          </Badge>
          <span className="visually-hidden">{countLabel}</span>
        </Accordion.Header>
        <Accordion.Collapse eventKey={key} mountOnEnter>
          <div className="accordion-body d-grid gap-2 p-2 p-sm-3">
            {key === "buildings" && (
              <Form.Check
                type="switch"
                id="switch-all-building-datasets"
                className="ms-3 mb-0"
                label={t("settings.inventory.allDatasets")}
                checked={active === rows.length}
                onChange={(event) => toggleBuildings(event.target.checked)}
              />
            )}
            {rows.map(({ id, panel }) => (
              <LayerPanelContext.Provider
                key={id}
                value={{
                  id,
                  open: expanded[key] === id,
                  toggle: () =>
                    setExpanded((prev) => ({
                      ...prev,
                      [key]: prev[key] === id ? undefined : id
                    }))
                }}
              >
                {panel}
              </LayerPanelContext.Provider>
            ))}
          </div>
        </Accordion.Collapse>
      </Accordion.Item>
    )
  })
  return (
    <Page
      title={t("settings.title")}
      pageId={PageId.Settings}
      rememberScrollPosition
    >
      <Accordion alwaysOpen activeKey={openSections} onSelect={selectSections}>
        {topics}
      </Accordion>
      <SettingsFooter />
    </Page>
  )
}
