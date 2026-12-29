import type React from "react"
import { Accordion } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import type fi from "../../../../common/translations/fi.json"
import {
  LayerIcon,
  MaalinnoitusFeatureIcon,
  ViabundusFeatureIcon
} from "../../../component/feature/component/Icon"
import {
  AhvenanmaaLayer,
  type FeatureLayer,
  HelsinkiFortificationLayer,
  MaisemanMuistiLayer,
  ModelLayer,
  MuseovirastoLayer
} from "../../../../common/layers.types"
import {
  MaalinnoitusKohdetyyppi,
  MaalinnoitusRajaustyyppi
} from "../../../../common/maalinnoitusHelsinki.types"
import {
  ViabundusFeatureType,
  ViabundusRoadCertainty,
  ViabundusRoadType
} from "../../../../common/viabundus.types"

function SymbolGroup({
  register,
  children
}: {
  register: keyof typeof fi.data.register.nameWithLink
  children: React.ReactNode
}) {
  return (
    <>
      <h6>
        <Trans
          i18nKey={`data.register.nameWithLink.${register}`}
          components={{ a: <a /> }}
        />
      </h6>
      <div className="mb-3">{children}</div>
    </>
  )
}

type SymbolRowProps = { label: string } & (
  { layer: FeatureLayer } | { children: React.ReactElement }
)

function SymbolRow(props: SymbolRowProps) {
  return (
    <div className="ms-3">
      {"layer" in props ? <LayerIcon layer={props.layer} /> : props.children}
      <span>{props.label}</span>
    </div>
  )
}

export const MapSymbolPanel: React.FC = () => {
  const { t } = useTranslation()
  return (
    <Accordion.Item eventKey="info.symbols">
      <Accordion.Header as="div">{t("info.symbols")}</Accordion.Header>
      <Accordion.Body>
        <SymbolGroup register="Valtakunnallisesti merkittävät rakennetut kulttuuriympäristöt">
          <SymbolRow
            layer={MuseovirastoLayer.RKY_piste}
            label={t("common.features.Kohde")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.RKY_viiva}
            label={t("common.features.Viiva")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.RKY_alue}
            label={t("common.features.Alue")}
          />
        </SymbolGroup>

        <SymbolGroup register="Maailmanperintökohteet">
          <SymbolRow
            layer={MuseovirastoLayer.Maailmanperinto_piste}
            label={t("common.features.Kohde")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Maailmanperinto_alue}
            label={t("common.features.Alue")}
          />
        </SymbolGroup>

        <SymbolGroup register="Rakennusperintörekisteri">
          <SymbolRow
            layer={MuseovirastoLayer.Suojellut_rakennukset_piste}
            label={t("common.features.Rakennus")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Suojellut_rakennukset_alue}
            label={t("common.features.Alue")}
          />
        </SymbolGroup>

        <SymbolGroup register="Muinaisjäännösrekisteri">
          <SymbolRow
            layer={MuseovirastoLayer.Muinaisjaannokset_piste}
            label={t("data.featureType.Kiinteä muinaisjäännös")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Muinaisjaannokset_alue}
            label={t("data.featureType.Kiinteä muinaisjäännös (alue)")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Muu_kulttuuriperintokohde_piste}
            label={t("data.featureType.Muu kulttuuriperintökohde")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Muu_kulttuuriperintokohde_alue}
            label={t("data.featureType.Muu kulttuuriperintökohde (alue)")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Löytöpaikka_piste}
            label={t("data.featureType.löytöpaikkaPiste")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Löytöpaikka_alue}
            label={t("data.featureType.löytöpaikkaAlue")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Havaintokohde_piste}
            label={t("data.featureType.havaintokohdePiste")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Havaintokohde_alue}
            label={t("data.featureType.havaintokohdeAlue")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Luonnonmuodostuma_piste}
            label={t("data.featureType.luonnonmuodostumaPiste")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Luonnonmuodostuma_alue}
            label={t("data.featureType.luonnonmuodostumaAlue")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Muu_kohde_piste}
            label={t("data.featureType.muuKohdePiste")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Muu_kohde_alue}
            label={t("data.featureType.muuKohdeAlue")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Mahdollinen_muinaisjäännös_piste}
            label={t("data.featureType.mahdollinenMuinaisjäännösPiste")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Mahdollinen_muinaisjäännös_alue}
            label={t("data.featureType.mahdollinenMuinaisjäännösAlue")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösPiste}
            label={t("data.featureType.poistettuKiinteäMuijaisjäännösPiste")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösAlue}
            label={t("data.featureType.poistettuKiinteäMuijaisjäännösAlue")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.Alakohde_piste}
            label={t("data.featureType.alakohdePiste")}
          />
        </SymbolGroup>

        <SymbolGroup register="vark">
          <SymbolRow
            layer={MuseovirastoLayer.VARK_pisteet}
            label={t("common.features.keskipisteet")}
          />
          <SymbolRow
            layer={MuseovirastoLayer.VARK_alueet}
            label={t("common.features.aluerajaukset")}
          />
        </SymbolGroup>

        <SymbolGroup register="Ahvenanmaan muinaisjäännösrekisteri">
          <SymbolRow
            layer={AhvenanmaaLayer.Fornminnen}
            label={t("common.features.Kohde")}
          />
        </SymbolGroup>

        <SymbolGroup register="Ahvenanmaan merellinen kulttuuriperintörekisteri">
          <SymbolRow
            layer={AhvenanmaaLayer.MaritimaFornminnen}
            label={t("common.features.Kohde")}
          />
        </SymbolGroup>

        <SymbolGroup register="maalinnoitus">
          <SymbolRow label={t("data.helsinki.feature.asema")}>
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Asema}
            />
          </SymbolRow>
          <SymbolRow label={t("data.helsinki.feature.luola")}>
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Luola}
            />
          </SymbolRow>
          <SymbolRow label={t("data.helsinki.feature.tykkitie")}>
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Tykkitie}
            />
          </SymbolRow>
          <SymbolRow label={t("data.helsinki.feature.tykkipatteri")}>
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_kohteet}
              type={MaalinnoitusKohdetyyppi.Tykkipatteri}
            />
          </SymbolRow>
          <SymbolRow label={t("data.helsinki.feature.puolustusasemanRaja")}>
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_rajaukset}
              type={MaalinnoitusRajaustyyppi.Tukikohta}
            />
          </SymbolRow>
          <SymbolRow label={t("data.helsinki.feature.tukikohdanRaja")}>
            <MaalinnoitusFeatureIcon
              layer={HelsinkiFortificationLayer.Maalinnoitus_rajaukset}
              type={MaalinnoitusRajaustyyppi.Puolustusasema}
            />
          </SymbolRow>
        </SymbolGroup>

        <SymbolGroup register="viabundus">
          <SymbolRow label={t("data.viabundus.place.town")}>
            <ViabundusFeatureIcon type={ViabundusFeatureType.place} Is_Town />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.place.settlement")}>
            <ViabundusFeatureIcon
              type={ViabundusFeatureType.place}
              Is_Settlement
            />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.place.bridge")}>
            <ViabundusFeatureIcon type={ViabundusFeatureType.place} Is_Bridge />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.place.harbour")}>
            <ViabundusFeatureIcon
              type={ViabundusFeatureType.place}
              Is_Harbour
            />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.place.ferry")}>
            <ViabundusFeatureIcon type={ViabundusFeatureType.place} Is_Ferry />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.place.toll")}>
            <ViabundusFeatureIcon type={ViabundusFeatureType.place} Is_Toll />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.road.land")}>
            <ViabundusFeatureIcon
              type={ViabundusFeatureType.road}
              roadType={ViabundusRoadType.land}
            />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.road.landUncertain")}>
            <ViabundusFeatureIcon
              type={ViabundusFeatureType.road}
              roadType={ViabundusRoadType.land}
              certainty={ViabundusRoadCertainty.Uncertain}
            />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.road.winter")}>
            <ViabundusFeatureIcon
              type={ViabundusFeatureType.road}
              roadType={ViabundusRoadType.winter}
            />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.road.coast")}>
            <ViabundusFeatureIcon
              type={ViabundusFeatureType.road}
              roadType={ViabundusRoadType.coast}
            />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.road.coastUncertain")}>
            <ViabundusFeatureIcon
              type={ViabundusFeatureType.road}
              roadType={ViabundusRoadType.coast}
              certainty={ViabundusRoadCertainty.Uncertain}
            />
          </SymbolRow>
          <SymbolRow label={t("data.viabundus.townOutline")}>
            <ViabundusFeatureIcon type={ViabundusFeatureType.townOutline} />
          </SymbolRow>
        </SymbolGroup>

        <SymbolGroup register="3Dmodels">
          <SymbolRow
            layer={ModelLayer.ModelLayer}
            label={t("common.features.3D-malli")}
          />
        </SymbolGroup>

        <SymbolGroup register="maisemanMuisti">
          <SymbolRow
            layer={MaisemanMuistiLayer.MaisemanMuisti}
            label={t(
              "common.features.Valtakunnallisesti merkittävä muinaisjäännös"
            )}
          />
        </SymbolGroup>
      </Accordion.Body>
    </Accordion.Item>
  )
}
