import { isInventoryFeature } from "../../../common/inventory"
import { BuiltHeritagePanel } from "./panel/BuiltHeritagePanel"
import { isAtlasFeature } from "../../../common/uusimaa"
import { AtlasPanel } from "./panel/AtlasPanel"
import { isLounaistietoFeature } from "../../../common/lounaistieto"
import { LounaistietoPanel } from "./panel/LounaistietoPanel"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Accordion } from "react-bootstrap"
import { useAppSelector } from "../../../store/hooks"
import { isModelFeature, ModelFeature } from "../../../common/3dModels.types"
import { isAhvenanmaaFeature } from "../../../common/ahvenanmaa.types"
import {
  AhvenanmaaLayer,
  FeatureLayer,
  MuseovirastoLayer
} from "../../../common/layers.types"
import {
  isMaalinnoitusKohdeFeature,
  isMaalinnoitusRajausFeature,
  isMaalinnoitusYksikkoFeature
} from "../../../common/maalinnoitusHelsinki.types"
import { isMaisemanMuistiFeature } from "../../../common/maisemanMuisti.types"
import { isGeoJSONFeature, MapFeature } from "../../../common/mapFeature.types"
import {
  isMaailmanperintoAlueFeature,
  isMaailmanperintoPisteFeature,
  isMuinaisjäännörekisteriAlueFeature,
  isMuinaisjäännörekisteriPisteFeature,
  isRKYAlueFeature,
  isRKYPisteFeature,
  isRKYViivaFeature,
  isSuojellutRakennuksetAlueFeature,
  isSuojellutRakennuksetPisteFeature,
  isVarkAlueFeature,
  isVarkPisteFeature
} from "../../../common/museovirasto.types"
import { getFeatureIdentity } from "../../../common/util/featureParser"
import {
  isViabundusPlaceFeature,
  isViabundusRoadFeature,
  isViabundusTownOutlineFeature
} from "../../../common/viabundus.types"
import { AhvenanmaaForminnenPanel } from "../../component/feature/panel/AhvenanmaaForminnenPanel"
import { AhvenanmaaMaritimtKulturarvPanel } from "../../component/feature/panel/AhvenanmaaMaritimtKulturarvPanel"
import { MaailmanperintokohdePanel } from "../../component/feature/panel/MaailmanperintokohdePanel"
import { MaisemanMuistiPanel } from "../../component/feature/panel/MaisemanMuistiPanel"
import { MuinaisjaannosAluePanel } from "../../component/feature/panel/MuinaisjaannosAluePanel"
import { MuinaisjaannosPistePanel } from "../../component/feature/panel/MuinaisjaannosPistePanel"
import { RKYPanel } from "../../component/feature/panel/RKYPanel"
import { SuojellutRakennuksetPanel } from "../../component/feature/panel/SuojellutRakennuksetPanel"
import {
  FeatureCollapsePanelCommonExternalProps,
  FeatureTitleClickAction
} from "./component/FeatureCollapsePanel"
import { MaalinnoitusKohdePanel } from "./panel/MaalinnoitusKohdePanel"
import { MaalinnoitusRajausPanel } from "./panel/MaalinnoitusRajausPanel"
import { MaalinnoitusYksikkoPanel } from "./panel/MaalinnoitusYksikkoPanel"
import { ModelPanel } from "./panel/ModelPanel"
import { VarkPanel } from "./panel/VarkPanel"
import { ViabundusPlacePanel } from "./panel/ViabundusPlacePanel"
import { ViabundusRoadPanel } from "./panel/ViabundusRoadPanel"
import { ViabundusTownOutlinePanel } from "./panel/ViabundusTownOutlinePanel"

interface FeatureWithMetaData {
  feature: MapFeature
  featureLayer: FeatureLayer
  featureRegisterId: string
  featureUniqueLayerId: string
  panelId: string
}

const wrapFeatureWithMetadata = (feature: MapFeature): FeatureWithMetaData => {
  const {
    layer,
    registerId: featureRegisterId,
    uniqueId: featureUniqueLayerId
  } = getFeatureIdentity(feature)
  const featureLayer = isModelFeature(feature)
    ? feature.properties.registryItem.type
    : layer
  const panelId = `${featureLayer}-${featureRegisterId}-${featureUniqueLayerId}`

  return {
    feature,
    featureLayer,
    featureRegisterId,
    featureUniqueLayerId,
    panelId
  }
}

interface FeatureListProps {
  titleClickAction: FeatureTitleClickAction
  features?: MapFeature[]
  models?: ModelFeature[]
}

export const FeatureList: React.FC<FeatureListProps> = ({
  titleClickAction,
  features = [],
  models = []
}) => {
  const [openPanelId, setOpenPanelId] = useState<string>()
  const currentLinkedFeature = useAppSelector(
    (settings) => settings.linkedFeature
  )

  const onTogglePanelOpen = useCallback(
    (id: string) => setOpenPanelId(openPanelId === id ? "" : id),
    [openPanelId, setOpenPanelId]
  )

  const featuresWithMetaData = useMemo(
    () => features.map(wrapFeatureWithMetadata),
    [features]
  )

  const linkedFeatureWithMetadata = useMemo(
    () =>
      currentLinkedFeature
        ? featuresWithMetaData.find(
            ({ featureLayer, featureRegisterId }) =>
              featureLayer === currentLinkedFeature?.layer &&
              featureRegisterId === currentLinkedFeature.id
          )
        : undefined,
    [currentLinkedFeature, featuresWithMetaData]
  )
  useEffect(() => {
    if (linkedFeatureWithMetadata) {
      setOpenPanelId(linkedFeatureWithMetadata.panelId)
    } else if (features.length === 1) {
      const { panelId } = wrapFeatureWithMetadata(features[0])
      setOpenPanelId(panelId)
    }
  }, [linkedFeatureWithMetadata, features])

  const getCommonProps = ({
    featureLayer,
    featureRegisterId,
    featureUniqueLayerId,
    panelId
  }: FeatureWithMetaData): FeatureCollapsePanelCommonExternalProps => {
    return {
      titleClickAction,
      isOpen: openPanelId === panelId,
      panelId,
      onToggleOpen: () => onTogglePanelOpen(panelId),
      openPanelId,
      featureLayer,
      featureRegisterId,
      featureUniqueLayerId,
      isLinkedFeature: linkedFeatureWithMetadata?.panelId === panelId
    }
  }

  return (
    <Accordion activeKey={openPanelId}>
      {featuresWithMetaData.map((featureWithMetaData) => {
        const { feature, panelId } = featureWithMetaData
        const params = getCommonProps(featureWithMetaData)
        

        if (isGeoJSONFeature(feature)) {
          if (isInventoryFeature(feature)) {
            return <BuiltHeritagePanel key={panelId} feature={feature} {...params} />
          }
          if (isAtlasFeature(feature)) {
            return <AtlasPanel key={panelId} feature={feature} {...params} />
          }
          if (isLounaistietoFeature(feature)) {
            return <LounaistietoPanel key={panelId} feature={feature} {...params} />
          }
          if (isModelFeature(feature)) {
            return (
              <ModelPanel
                key={panelId}
                feature={feature}
                models={models.filter(({ properties }) =>
                  properties.registryItem.type === params.featureLayer &&
                  String(properties.registryItem.id) === params.featureRegisterId
                )}
                {...params}
              />
            )
          }
          if (isMuinaisjäännörekisteriPisteFeature(feature)) {
            return <MuinaisjaannosPistePanel key={panelId} feature={feature} {...params} />
          }
          if (isMuinaisjäännörekisteriAlueFeature(feature)) {
            return <MuinaisjaannosAluePanel key={panelId} feature={feature} {...params} />
          }
          if (
            isRKYAlueFeature(feature) ||
            isRKYPisteFeature(feature) ||
            isRKYViivaFeature(feature)
          ) {
            return <RKYPanel key={panelId} feature={feature} {...params} />
          }
          if (
            isMaailmanperintoAlueFeature(feature) ||
            isMaailmanperintoPisteFeature(feature)
          ) {
            return <MaailmanperintokohdePanel key={panelId} feature={feature} {...params} />
          }
          if (
            isSuojellutRakennuksetAlueFeature(feature) ||
            isSuojellutRakennuksetPisteFeature(feature)
          ) {
            return <SuojellutRakennuksetPanel key={panelId} feature={feature} {...params} />
          }

          if (isMaalinnoitusYksikkoFeature(feature)) {
            return <MaalinnoitusYksikkoPanel key={panelId} feature={feature} {...params} />
          }
          if (isMaalinnoitusKohdeFeature(feature)) {
            return <MaalinnoitusKohdePanel key={panelId} feature={feature} {...params} />
          }
          if (isMaalinnoitusRajausFeature(feature)) {
            return <MaalinnoitusRajausPanel key={panelId} feature={feature} {...params} />
          }
          if (isVarkPisteFeature(feature) || isVarkAlueFeature(feature)) {
            return <VarkPanel key={panelId} feature={feature} {...params} />
          }
          if (isMaisemanMuistiFeature(feature)) {
            return (
              <MaisemanMuistiPanel key={panelId} 
                feature={feature}
                {...params}
                models={
                  models
                    ? models
                        .filter(
                          (model) =>
                            model.properties.registryItem.type ===
                            MuseovirastoLayer.Muinaisjaannokset_piste
                        )
                        .filter(
                          (model) =>
                            String(model.properties.registryItem.id) ===
                            String(feature.properties.id)
                        )
                    : []
                }
              />
            )
          }
          if (isViabundusPlaceFeature(feature)) {
            return <ViabundusPlacePanel key={panelId} feature={feature} {...params} />
          }
          if (isViabundusRoadFeature(feature)) {
            return <ViabundusRoadPanel key={panelId} feature={feature} {...params} />
          }
          if (isViabundusTownOutlineFeature(feature)) {
            return <ViabundusTownOutlinePanel key={panelId} feature={feature} {...params} />
          }
        }
        if (isAhvenanmaaFeature(feature)) {
          switch (feature.layerName) {
            case AhvenanmaaLayer.Fornminnen:
              return <AhvenanmaaForminnenPanel key={panelId} feature={feature} {...params} />
            case AhvenanmaaLayer.MaritimaFornminnen:
              return (
                <AhvenanmaaMaritimtKulturarvPanel key={panelId} 
                  feature={feature}
                  {...params}
                />
              )
          }
        }
      })}
    </Accordion>
  )
}
