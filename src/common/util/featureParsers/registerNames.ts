import type { TFunction } from "i18next"
import {
  AhvenanmaaLayer,
  type FeatureLayer,
  HelsinkiFortificationLayer,
  MaisemanMuistiLayer,
  InventoryLayer,
  UusimaaLayer,
  LounaistietoLayer,
  LounaistietoHistoricalMap,
  ModelLayer,
  MuseovirastoLayer,
  ViabundusLayer
} from "../../layers.types"
export const getLayerRegisterName = (
  t: TFunction,
  layer: FeatureLayer
): string => {
  switch (layer) {
    case MuseovirastoLayer.Muinaisjaannokset_piste:
    case MuseovirastoLayer.Muinaisjaannokset_alue:
    case MuseovirastoLayer.Muu_kulttuuriperintokohde_piste:
    case MuseovirastoLayer.Muu_kulttuuriperintokohde_alue:
    case MuseovirastoLayer.Löytöpaikka_piste:
    case MuseovirastoLayer.Löytöpaikka_alue:
    case MuseovirastoLayer.Havaintokohde_piste:
    case MuseovirastoLayer.Havaintokohde_alue:
    case MuseovirastoLayer.Luonnonmuodostuma_piste:
    case MuseovirastoLayer.Luonnonmuodostuma_alue:
    case MuseovirastoLayer.Mahdollinen_muinaisjäännös_piste:
    case MuseovirastoLayer.Mahdollinen_muinaisjäännös_alue:
    case MuseovirastoLayer.Muu_kohde_piste:
    case MuseovirastoLayer.Muu_kohde_alue:
    case MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösPiste:
    case MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösAlue:
    case MuseovirastoLayer.Alakohde_piste:
      return t(`data.register.name.Muinaisjäännösrekisteri`)
    case MuseovirastoLayer.RKY_alue:
    case MuseovirastoLayer.RKY_viiva:
    case MuseovirastoLayer.RKY_piste:
      return t(
        `data.register.name.Valtakunnallisesti merkittävät rakennetut kulttuuriympäristöt`
      )
    case MuseovirastoLayer.Maailmanperinto_alue:
    case MuseovirastoLayer.Maailmanperinto_piste:
      return t(`data.register.name.Maailmanperintökohteet`)
    case MuseovirastoLayer.Suojellut_rakennukset_alue:
    case MuseovirastoLayer.Suojellut_rakennukset_piste:
      return t(`data.register.name.Rakennusperintörekisteri`)
    case MuseovirastoLayer.VARK_pisteet:
    case MuseovirastoLayer.VARK_alueet:
      return t(`data.register.name.vark`)
    case AhvenanmaaLayer.Fornminnen:
      return t(`data.register.name.Ahvenanmaan muinaisjäännösrekisteri`)
    case AhvenanmaaLayer.MaritimaFornminnen:
      return t(
        `data.register.name.Ahvenanmaan merellinen kulttuuriperintörekisteri`
      )
    case ModelLayer.ModelLayer:
      return t(`data.register.name.3Dmodels`)
    case MaisemanMuistiLayer.MaisemanMuisti:
      return t(`data.register.name.maisemanMuisti`)
    case HelsinkiFortificationLayer.Maalinnoitus_kohteet:
    case HelsinkiFortificationLayer.Maalinnoitus_rajaukset:
    case HelsinkiFortificationLayer.Maalinnoitus_karttatekstit:
    case HelsinkiFortificationLayer.Maalinnoitus_yksikot:
      return t(`data.register.name.maalinnoitus`)
    case LounaistietoHistoricalMap.LandscapeHistory:
      return t("settings.lounaistieto.maisemahistoria")
    case InventoryLayer.MipSites:
    case InventoryLayer.MipAreas:
    case InventoryLayer.MipValueAreas:
      return t("settings.inventory.mip")
    case InventoryLayer.KioskiSites:
    case InventoryLayer.KioskiAreas:
      return t("settings.inventory.kioski")
    case InventoryLayer.PohjoisSavoModern:
    case InventoryLayer.PohjoisSavoOrthodox:
      return t("settings.inventory.pohjoisSavo")
    case InventoryLayer.PirkanmaaCoreAreas:
    case InventoryLayer.PirkanmaaAreas:
      return t("settings.inventory.pirkanmaa")
    case InventoryLayer.AlandMonuments:
    case InventoryLayer.AlandChurches:
    case InventoryLayer.AlandEnvironments:
    case InventoryLayer.AlandLandscapes:
      return t("settings.inventory.alandHeritage")
    case InventoryLayer.PohjanmaaAreas:
      return t("settings.inventory.pohjanmaa")
    case InventoryLayer.LappiSites:
    case InventoryLayer.LappiRoutes:
    case InventoryLayer.LappiAreas:
      return t("settings.inventory.lappi")
    case InventoryLayer.KeskiPohjanmaaSites:
    case InventoryLayer.KeskiPohjanmaaRoutes:
    case InventoryLayer.KeskiPohjanmaaAreas:
      return t("settings.inventory.keskiPohjanmaa")
    case InventoryLayer.KainuuSites:
      return t("settings.inventory.kainuu")
    case InventoryLayer.PohjoisKarjalaSites:
    case InventoryLayer.PohjoisKarjalaAreas:
      return t("settings.inventory.pohjoisKarjala")
    case InventoryLayer.EtelaKarjalaSites:
    case InventoryLayer.EtelaKarjalaRoutes:
    case InventoryLayer.EtelaKarjalaAreas:
      return t("settings.inventory.etelaKarjala")
    case InventoryLayer.KymenlaaksoSites:
    case InventoryLayer.KymenlaaksoAreas:
      return t("settings.inventory.kymenlaakso")
    case InventoryLayer.PohjoisPohjanmaaRoutes:
    case InventoryLayer.PohjoisPohjanmaaAreas:
      return t("settings.inventory.pohjoisPohjanmaa")
    case InventoryLayer.PaijatHameAreas:
      return t("settings.inventory.paijatHame")
    case InventoryLayer.HelsinkiLaajasalo:
    case InventoryLayer.HelsinkiLauttasaari:
    case InventoryLayer.HelsinkiMunkkiniemi:
    case InventoryLayer.HelsinkiPohjoisHaaga:
      return t("settings.inventory.helsinkiBuildings")
    case InventoryLayer.UusimaaHeritageAreas:
      return t("settings.inventory.uusimaaHeritage")
    case InventoryLayer.KantaHameSites:
    case InventoryLayer.KantaHameRoutes:
    case InventoryLayer.KantaHameAreas:
      return t("settings.inventory.kantaHame")
    case InventoryLayer.EtelaPohjanmaaSites:
    case InventoryLayer.EtelaPohjanmaaAreas:
    case InventoryLayer.EtelaPohjanmaaRoads:
      return t("settings.inventory.etelaPohjanmaa")
    case InventoryLayer.EskuSites:
    case InventoryLayer.EskuAreas:
      return t("settings.inventory.esku")
    case UusimaaLayer.Places:
    case UusimaaLayer.Roads:
    case UusimaaLayer.Areas:
      return t("settings.uusimaa.title")
    case LounaistietoLayer.HeritageAreas:
    case LounaistietoLayer.HeritageSites:
    case LounaistietoLayer.HeritageSettlements:
      return t("settings.lounaistieto.heritage")
    case ViabundusLayer.Viabundus:
      return t(`data.register.name.viabundus`)
  }
}
