import { Form } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import {
  helsinkiBuildingLayers,
  inventoryLayers,
  InventoryLayer,
  LayerGroup,
  type InventoryGroup
} from "../../../../common/layers.types"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { actions } from "../../../../store/settingsSlice"
import { LayerCheckbox } from "./LayerCheckbox"
import { toggleSelection } from "../../../util"
import { LayerPanel } from "./LayerPanel"
import { LayerTransparencyInput } from "./LayerTransparencyInput"

const coatsOfArms: Record<InventoryGroup, string> = {
  alandHeritage: "aland",
  etelaKarjala: "etela-karjala",
  etelaPohjanmaa: "etela-pohjanmaa",
  esku: "etela-savo",
  kainuu: "kainuu",
  kantaHame: "kanta-hame",
  keskiPohjanmaa: "keski-pohjanmaa",
  kioski: "keski-suomi",
  kymenlaakso: "kymenlaakso",
  lappi: "lappi",
  pirkanmaa: "pirkanmaa",
  pohjanmaa: "pohjanmaa",
  pohjoisKarjala: "pohjois-karjala",
  pohjoisPohjanmaa: "pohjois-pohjanmaa",
  pohjoisSavo: "pohjois-savo",
  paijatHame: "paijat-hame",
  uusimaaHeritage: "uusimaa",
  mip: "varsinais-suomi"
}

export function InventorySelection({ group }: { group: InventoryGroup }) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { enabled, opacity, selectedLayers } = useAppSelector((s) => s[group])
  const selected: InventoryLayer[] = selectedLayers
  function toggle(layer: InventoryLayer) {
    const layers = toggleSelection(layer, selected)
    function selection<T extends InventoryLayer>(values: Record<string, T>) {
      return Object.values(values).filter((item) => layers.includes(item))
    }
    switch (group) {
      case LayerGroup.Mip:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.mip)
          })
        )
      case LayerGroup.Kioski:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.kioski)
          })
        )
      case LayerGroup.Esku:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.esku)
          })
        )
      case LayerGroup.EtelaPohjanmaa:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.etelaPohjanmaa)
          })
        )
      case LayerGroup.PohjoisSavo:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.pohjoisSavo)
          })
        )
      case LayerGroup.Pirkanmaa:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.pirkanmaa)
          })
        )
      case LayerGroup.Pohjanmaa:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.pohjanmaa)
          })
        )
      case LayerGroup.Lappi:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.lappi)
          })
        )
      case LayerGroup.KeskiPohjanmaa:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.keskiPohjanmaa)
          })
        )
      case LayerGroup.Kainuu:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.kainuu)
          })
        )
      case LayerGroup.PohjoisKarjala:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.pohjoisKarjala)
          })
        )
      case LayerGroup.EtelaKarjala:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.etelaKarjala)
          })
        )
      case LayerGroup.Kymenlaakso:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.kymenlaakso)
          })
        )
      case LayerGroup.PohjoisPohjanmaa:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.pohjoisPohjanmaa)
          })
        )
      case LayerGroup.PaijatHame:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.paijatHame)
          })
        )
      case LayerGroup.UusimaaHeritage:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.uusimaaHeritage)
          })
        )
      case LayerGroup.AlandHeritage:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.alandHeritage)
          })
        )
      case LayerGroup.KantaHame:
        return dispatch(
          actions.selectVisibleLayers({
            layerGroup: group,
            layers: selection(inventoryLayers.kantaHame)
          })
        )
    }
  }
  function checkbox(layer: InventoryLayer) {
    return (
      <LayerCheckbox
        key={layer}
        layer={layer}
        selectedLayers={selected}
        onSelectLayer={toggle}
        label={t(`settings.inventory.${layer}`)}
      />
    )
  }
  return (
    <LayerPanel
      layerGroup={group}
      coatOfArms={coatsOfArms[group]}
      enabled={enabled}
      title={t(`settings.inventory.${group}`)}
    >
      <fieldset disabled={!enabled} className="mb-3">
        {group === LayerGroup.UusimaaHeritage ? (
          <>
            {checkbox(InventoryLayer.UusimaaHeritageAreas)}
            <div className="mt-3 mb-1">{t("settings.inventory.helsinkiBuildings")}</div>
            {Object.values(helsinkiBuildingLayers).map(checkbox)}
          </>
        ) : Object.values(inventoryLayers[group]).map(checkbox)}
        {group === LayerGroup.Mip && (
          <Form.Text>{t("settings.inventory.zoom")}</Form.Text>
        )}
      </fieldset>
      <LayerTransparencyInput
        layerGroup={group}
        opacity={opacity}
        disabled={!enabled}
      />
    </LayerPanel>
  )
}
