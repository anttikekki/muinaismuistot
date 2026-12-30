import React, { useState } from "react"
import type { AccordionEventKey } from "react-bootstrap/AccordionContext"
import { Accordion } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { PageId } from "../../../store/storeTypes"
import { Page } from "../Page"
import { AhvenanmaaLayerSelectionPanel } from "./component/AhvenanmaaLayerSelectionPanel"
import { GTKMapLayerSelectionPanel } from "./component/GTKMapLayerSelectionPanel"
import { InventoryPanels } from "./component/InventoryPanels"
import { UusimaaPanel } from "./component/UusimaaPanel"
import { LounaistietoMapLayerSelectionPanel } from "./component/LounaistietoMapLayerSelectionPanel"
import { HelsinkiMapLayerSelectionPanel } from "./component/HelsinkiMapLayerSelectionPanel"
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
import { ViabundusMapLayerSelectionPanel } from "./component/ViabundusMapLayerSelectionPanel"

export const SettingsPage: React.FC = () => {
  const { t } = useTranslation()
  const [openSections, setOpenSections] = useState<AccordionEventKey>([])
  return (
    <Page
      title={t(`settings.title`)}
      pageId={PageId.Settings}
      rememberScrollPosition
    >
      <Accordion alwaysOpen activeKey={openSections} onSelect={setOpenSections}>
        <MMLMapLayerSelectionPanel />
        <MMLHistoricalMapLayerSelectionPanel />
        <GTKMapLayerSelectionPanel />
        <MaannousuInfoLayerSettingsPanel />
        <MuseovirastoLayerSelectionPanel />
        <AhvenanmaaLayerSelectionPanel />
        <LounaistietoMapLayerSelectionPanel />
        <InventoryPanels />
        <UusimaaPanel />
        <HelsinkiMapLayerSelectionPanel />
        <EspooMapLayerSelectionPanel />
        <VantaaMapLayerSelectionPanel />
        <TurkuMapLayerSelectionPanel />
        <ViabundusMapLayerSelectionPanel />
        <ModelsLayerSelectionPanel />
        <MaisemanMuistiLayerSelectionPanel />
      </Accordion>
    </Page>
  )
}
