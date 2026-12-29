import React from "react"
import { isModelFeature } from "../../../../common/3dModels.types"
import {
  isGeoJSONFeature,
  MapFeature
} from "../../../../common/mapFeature.types"
import {
  isMaalinnoitusKohdeFeature,
  isMaalinnoitusRajausFeature,
  MaalinnoitusKohdetyyppi,
  MaalinnoitusRajaustyyppi
} from "../../../../common/maalinnoitusHelsinki.types"
import {
  FeatureLayer,
  HelsinkiFortificationLayer,
  LounaistietoHistoricalMap,
  MaisemanMuistiLayer,
  ModelLayer,
  MuseovirastoLayer,
  ViabundusLayer
} from "../../../../common/layers.types"
import {
  isViabundusPlaceFeature,
  isViabundusRoadFeature,
  isViabundusTownOutlineFeature,
  ViabundusFeatureType,
  ViabundusRoadCertainty,
  ViabundusRoadType
} from "../../../../common/viabundus.types"
import { isLounaistietoFeature } from "../../../../common/lounaistieto"
import { getFeatureLayer } from "../../../../common/util/featureParser"

import { LandscapeHistoryIcon } from "./LandscapeHistoryIcon"
import {
  getLandscapeHistoryLegendEntry,
  landscapeHistorySymbolGroup
} from "../../../../common/landscapeHistorySymbols"
import { SvgIcon } from "./SvgIcon"
import { isAtlasFeature } from "../../../../common/uusimaa"
import { getAtlasIconStyle, layerIconStyles } from "./layerIconStyles"
import { getSatakuntaIconStyle } from "./satakuntaIconStyles"

interface LayerIconParams {
  layer: FeatureLayer
  uniqueId?: string
  has3dModels?: boolean
}

export const LayerIcon: React.FC<LayerIconParams> = ({
  layer,
  uniqueId = layer,
  has3dModels
}) => {
  switch (layer) {
    case ModelLayer.ModelLayer:
      return (
        <>
          <LayerIcon
            layer={MuseovirastoLayer.Muinaisjaannokset_piste}
            uniqueId="ModelLayer-Muinaisjaannokset_piste"
            has3dModels={true}
          />
          <LayerIcon
            layer={MuseovirastoLayer.RKY_alue}
            uniqueId="ModelLayer-RKY_alue"
            has3dModels={true}
          />
          <LayerIcon
            layer={MuseovirastoLayer.Suojellut_rakennukset_piste}
            uniqueId="ModelLayer-Suojellut_rakennukset_piste"
            has3dModels={true}
          />
          <LayerIcon
            layer={MaisemanMuistiLayer.MaisemanMuisti}
            uniqueId="ModelLayer-MaisemanMuisti"
            has3dModels={true}
          />
        </>
      )
    case ViabundusLayer.Viabundus:
      return <ViabundusFeatureIcon type={ViabundusFeatureType.place} Is_Town />
    default: {
      const style = layerIconStyles[layer]
      return style ? (
        <SvgIcon {...style} uniqueId={uniqueId} has3dModels={has3dModels} />
      ) : null
    }
  }
}

interface FeatureIconParams {
  feature: MapFeature
  uniqueFeatureId: string
}

export const FeatureIcon: React.FC<FeatureIconParams> = ({
  feature,
  uniqueFeatureId
}) => {
  if (isModelFeature(feature)) {
    return (
      <LayerIcon
        layer={feature.properties.registryItem.type}
        uniqueId={uniqueFeatureId}
        has3dModels
      />
    )
  }
  const has3dModels = "models" in feature ? feature.models.length > 0 : false

  if (isGeoJSONFeature(feature)) {
    if (isAtlasFeature(feature)) {
      const { atlasLayer, TYYPPI } = feature.properties
      const style = getAtlasIconStyle(atlasLayer, TYYPPI)
      return style ? <SvgIcon {...style} uniqueId={uniqueFeatureId} /> : null
    }
    if (isLounaistietoFeature(feature)) {
      const { sourceLayer, type, symbolCategory } = feature.properties
      if (sourceLayer === LounaistietoHistoricalMap.LandscapeHistory) {
        const group = landscapeHistorySymbolGroup(feature.geometry.type)
        const symbol = getLandscapeHistoryLegendEntry(group, symbolCategory ?? type)?.[2]
        return symbol ? <LandscapeHistoryIcon symbol={symbol} /> : null
      }
      const style = getSatakuntaIconStyle(sourceLayer, type)
      return style ? <SvgIcon {...style} uniqueId={uniqueFeatureId} /> : null
    }
    if (isMaalinnoitusKohdeFeature(feature)) {
      return (
        <MaalinnoitusFeatureIcon
          layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
          type={feature.properties.kohdetyyppi}
          uniqueId={uniqueFeatureId}
        />
      )
    }
    if (
      isMaalinnoitusRajausFeature(feature) &&
      feature.properties.rajaustyyppi
    ) {
      return (
        <MaalinnoitusFeatureIcon
          layer={HelsinkiFortificationLayer.Maalinnoitus_rajaukset}
          type={feature.properties.rajaustyyppi}
          uniqueId={uniqueFeatureId}
        />
      )
    }
    if (isViabundusPlaceFeature(feature)) {
      const {
        Is_Town,
        Is_Settlement,
        Is_Bridge,
        Is_Ferry,
        Is_Fair,
        Is_Toll,
        Is_Harbour
      } = feature.properties
      return (
        <ViabundusFeatureIcon
          type={ViabundusFeatureType.place}
          Is_Town={Is_Town}
          Is_Settlement={Is_Settlement}
          Is_Bridge={Is_Bridge}
          Is_Ferry={Is_Ferry}
          Is_Fair={Is_Fair}
          Is_Toll={Is_Toll}
          Is_Harbour={Is_Harbour}
          uniqueId={uniqueFeatureId}
        />
      )
    }
    if (isViabundusRoadFeature(feature)) {
      const { roadType, certainty } = feature.properties
      return (
        <ViabundusFeatureIcon
          type={ViabundusFeatureType.road}
          roadType={roadType}
          certainty={certainty}
          uniqueId={uniqueFeatureId}
        />
      )
    }
    if (isViabundusTownOutlineFeature(feature)) {
      return (
        <ViabundusFeatureIcon
          type={ViabundusFeatureType.townOutline}
          uniqueId={uniqueFeatureId}
        />
      )
    }
  }

  const layer = getFeatureLayer(feature)
  return (
    <LayerIcon
      layer={layer}
      uniqueId={uniqueFeatureId}
      has3dModels={has3dModels}
    />
  )
}

type MaalinnoitusFeatureIconParams =
  | {
      layer: HelsinkiFortificationLayer.Maalinnoitus_kohteet
      type: MaalinnoitusKohdetyyppi
      uniqueId?: string
    }
  | {
      layer: HelsinkiFortificationLayer.Maalinnoitus_rajaukset
      type: MaalinnoitusRajaustyyppi
      uniqueId?: string
    }

export const MaalinnoitusFeatureIcon: React.FC<
  MaalinnoitusFeatureIconParams
> = ({ layer, type, uniqueId = `${layer}-${type}` }) => {
  switch (layer) {
    case HelsinkiFortificationLayer.Maalinnoitus_kohteet:
      switch (type) {
        case MaalinnoitusKohdetyyppi.Asema:
          return (
            <SvgIcon uniqueId={uniqueId} type="line" strokeColor="#934539" />
          )
        case MaalinnoitusKohdetyyppi.Luola:
          return (
            <SvgIcon uniqueId={uniqueId} type="line" strokeColor="#0006ff" />
          )
        case MaalinnoitusKohdetyyppi.Tykkipatteri:
          return (
            <SvgIcon uniqueId={uniqueId} type="line" strokeColor="#ff0204" />
          )
        case MaalinnoitusKohdetyyppi.Tykkitie:
          return (
            <SvgIcon uniqueId={uniqueId} type="line" strokeColor="#680401" />
          )
        default:
          return null
      }
    case HelsinkiFortificationLayer.Maalinnoitus_rajaukset:
      if (
        type === MaalinnoitusRajaustyyppi.Tukikohta ||
        type === MaalinnoitusRajaustyyppi.Puolustusasema
      ) {
        return <LayerIcon layer={layer} uniqueId={uniqueId} />
      }
      return null
    default:
      return null
  }
}

type ViabundusFeatureIconParams =
  | {
      type: ViabundusFeatureType.place
      Is_Town?: boolean
      Is_Settlement?: boolean
      Is_Bridge?: boolean
      Is_Ferry?: boolean
      Is_Fair?: boolean
      Is_Toll?: boolean
      Is_Harbour?: boolean
      uniqueId?: string
    }
  | {
      type: ViabundusFeatureType.road
      roadType: ViabundusRoadType
      certainty?: ViabundusRoadCertainty
      uniqueId?: string
    }
  | {
      type: ViabundusFeatureType.townOutline
      uniqueId?: string
    }

// Ensimmäinen täsmäävä tyyppi määrää kuvakkeen, jos paikalla on useita tyyppejä.
const placeIcons = [
  ["Is_Town", "kaupunki"],
  ["Is_Settlement", "asuttu-paikka"],
  ["Is_Bridge", "silta"],
  ["Is_Ferry", "lossi"],
  ["Is_Fair", "markkinat"],
  ["Is_Toll", "tulli"],
  ["Is_Harbour", "satama"]
] as const

export const ViabundusFeatureIcon: React.FC<ViabundusFeatureIconParams> = (
  params
) => {
  switch (params.type) {
    case ViabundusFeatureType.place: {
      const icon = placeIcons.find(([key]) => params[key])
      return icon ? (
        <img className="feature-icon" src={`images/viabundus-${icon[1]}.png`} />
      ) : null
    }
    case ViabundusFeatureType.road: {
      const {
        type,
        roadType,
        certainty,
        uniqueId = `${type}-${roadType}-${certainty}`
      } = params
      const winter = roadType === ViabundusRoadType.winter
      const strokeColor = winter
        ? "#663300"
        : roadType === ViabundusRoadType.coast
          ? "#017acc"
          : "#cc0000"
      return (
        <SvgIcon
          uniqueId={uniqueId}
          type="line"
          strokeColor={strokeColor}
          dashed={winter || certainty === ViabundusRoadCertainty.Uncertain}
        />
      )
    }
    case ViabundusFeatureType.townOutline: {
      const { type, uniqueId = type } = params
      return (
        <SvgIcon
          uniqueId={uniqueId}
          type="square"
          fillColor="#eedad8"
          strokeColor="#000000"
        />
      )
    }
    default:
      return null
  }
}
