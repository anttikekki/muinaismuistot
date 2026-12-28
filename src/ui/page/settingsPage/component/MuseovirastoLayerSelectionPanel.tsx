import React from "react"
import { Alert, Form } from "react-bootstrap"
import { Trans, useTranslation } from "react-i18next"
import { useAppDispatch, useAppSelector } from "../../../../store/hooks"
import { LayerGroup, MuseovirastoLayer } from "../../../../common/layers.types"
import {
  MuinaisjaannosAjoitus,
  MuinaisjaannosTyyppi
} from "../../../../common/museovirasto.types"
import { ActionTypeEnum } from "../../../../store/actionTypes"
import { ToggleAllCheckbox } from "../../../component/ToggleAllCheckbox"
import { toggleSelection } from "../../../util"
import { LayerCheckbox } from "./LayerCheckbox"
import { LayerTransparencyInput } from "./LayerTransparencyInput"
import { LayerPanel } from "./LayerPanel"

const registers = [
  {
    register: "Valtakunnallisesti merkittävät rakennetut kulttuuriympäristöt",
    layers: [
      { layer: MuseovirastoLayer.RKY_alue, label: "common.features.Alue" },
      { layer: MuseovirastoLayer.RKY_viiva, label: "common.features.Viiva" },
      { layer: MuseovirastoLayer.RKY_piste, label: "common.features.Rakennus" }
    ]
  },
  {
    register: "Maailmanperintökohteet",
    layers: [
      {
        layer: MuseovirastoLayer.Maailmanperinto_alue,
        label: "common.features.Alue"
      },
      {
        layer: MuseovirastoLayer.Maailmanperinto_piste,
        label: "common.features.Kohde"
      }
    ]
  },
  {
    register: "Rakennusperintörekisteri",
    layers: [
      {
        layer: MuseovirastoLayer.Suojellut_rakennukset_alue,
        label: "common.features.Rakennettu alue"
      },
      {
        layer: MuseovirastoLayer.Suojellut_rakennukset_piste,
        label: "common.features.Rakennus"
      }
    ]
  },
  {
    register: "Muinaisjäännösrekisteri",
    layers: [
      {
        layer: MuseovirastoLayer.Muinaisjaannokset_alue,
        label: "data.featureType.Kiinteä muinaisjäännös (alue)"
      },
      {
        layer: MuseovirastoLayer.Muu_kulttuuriperintokohde_alue,
        label: "data.featureType.Muu kulttuuriperintökohde (alue)"
      },
      {
        layer: MuseovirastoLayer.Muinaisjaannokset_piste,
        label: "data.featureType.Kiinteä muinaisjäännös"
      },
      {
        layer: MuseovirastoLayer.Muu_kulttuuriperintokohde_piste,
        label: "data.featureType.Muu kulttuuriperintökohde"
      },
      {
        layer: MuseovirastoLayer.Löytöpaikka_piste,
        label: "data.featureType.löytöpaikkaPiste"
      },
      {
        layer: MuseovirastoLayer.Löytöpaikka_alue,
        label: "data.featureType.löytöpaikkaAlue"
      },
      {
        layer: MuseovirastoLayer.Havaintokohde_piste,
        label: "data.featureType.havaintokohdePiste"
      },
      {
        layer: MuseovirastoLayer.Havaintokohde_alue,
        label: "data.featureType.havaintokohdeAlue"
      },
      {
        layer: MuseovirastoLayer.Luonnonmuodostuma_piste,
        label: "data.featureType.luonnonmuodostumaPiste"
      },
      {
        layer: MuseovirastoLayer.Luonnonmuodostuma_alue,
        label: "data.featureType.luonnonmuodostumaAlue"
      },
      {
        layer: MuseovirastoLayer.Muu_kohde_piste,
        label: "data.featureType.muuKohdePiste"
      },
      {
        layer: MuseovirastoLayer.Muu_kohde_alue,
        label: "data.featureType.muuKohdeAlue"
      },
      {
        layer: MuseovirastoLayer.Mahdollinen_muinaisjäännös_piste,
        label: "data.featureType.mahdollinenMuinaisjäännösPiste"
      },
      {
        layer: MuseovirastoLayer.Mahdollinen_muinaisjäännös_alue,
        label: "data.featureType.mahdollinenMuinaisjäännösAlue"
      },
      {
        layer: MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösPiste,
        label: "data.featureType.poistettuKiinteäMuijaisjäännösPiste"
      },
      {
        layer: MuseovirastoLayer.PoistettuKiinteäMuijaisjäännösAlue,
        label: "data.featureType.poistettuKiinteäMuijaisjäännösAlue"
      },
      {
        layer: MuseovirastoLayer.Alakohde_piste,
        label: "data.featureType.alakohdePiste"
      }
    ]
  },
  {
    register: "vark",
    layers: [
      {
        layer: MuseovirastoLayer.VARK_alueet,
        label: "common.features.aluerajaukset"
      },
      {
        layer: MuseovirastoLayer.VARK_pisteet,
        label: "common.features.keskipisteet"
      }
    ]
  }
]

export const MuseovirastoLayerSelectionPanel: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const { selectedLayers, enabled, opacity } = useAppSelector(
    (settings) => settings.museovirasto
  )
  function selectLayers(layers: MuseovirastoLayer[]) {
    dispatch({
      type: ActionTypeEnum.SELECT_VISIBLE_LAYERS,
      layerGroup: LayerGroup.Museovirasto,
      layers
    })
  }

  const title = t(`settings.museovirasto.title`)

  return (
    <LayerPanel
      layerGroup={LayerGroup.Museovirasto}
      title={title}
      enabled={enabled}
    >
      <Form>
        {registers.map(({ register, layers }) => (
          <React.Fragment key={register}>
            <h6>
              <ToggleAllCheckbox
                allValues={layers.map(({ layer }) => layer)}
                selectedValues={selectedLayers}
                onSelectValues={selectLayers}
                disabled={!enabled}
              >
                <Trans
                  i18nKey={`data.register.nameWithLink.${register}`}
                  components={{ a: <a /> }}
                />
              </ToggleAllCheckbox>
            </h6>
            <Form.Group className="mb-3">
              {layers.map(({ layer, label }) => (
                <LayerCheckbox
                  key={layer}
                  label={t(label)}
                  layer={layer}
                  selectedLayers={selectedLayers}
                  onSelectLayer={(value) =>
                    selectLayers(toggleSelection(value, selectedLayers))
                  }
                  disabled={!enabled}
                />
              ))}
            </Form.Group>
          </React.Fragment>
        ))}
        <LayerTransparencyInput
          opacity={opacity}
          layerGroup={LayerGroup.Museovirasto}
          disabled={!enabled}
        />

        <Form.Text>
          <Trans
            i18nKey="settings.museovirasto.licence"
            components={{ a: <a /> }}
          />
        </Form.Text>
      </Form>

      <FeatureLayerFilterPanel />
    </LayerPanel>
  )
}

interface FilterProps<T extends string> {
  title: string
  values: T[]
  selected: T[]
  label: (value: T) => string
  onChange: (values: T[]) => void
  disabled: boolean
}

function FilterGroup<T extends string>({
  title,
  values,
  selected,
  label,
  onChange,
  disabled
}: FilterProps<T>) {
  const id = React.useId()
  return (
    <>
      <h6>
        <ToggleAllCheckbox
          allValues={values}
          selectedValues={selected}
          onSelectValues={onChange}
          disabled={disabled}
        >
          {title}
        </ToggleAllCheckbox>
      </h6>
      <Form.Group className="mb-3">
        {values.map((value, index) => (
          <Form.Check
            key={value}
            type="checkbox"
            className="ms-3"
            id={`${id}-${index}`}
            onChange={() => onChange(toggleSelection(value, selected))}
            checked={selected.includes(value)}
            disabled={disabled}
            label={label(value)}
          />
        ))}
      </Form.Group>
    </>
  )
}

const FeatureLayerFilterPanel: React.FC = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  const {
    selectedMuinaisjaannosTypes,
    selectedMuinaisjaannosDatings,
    enabled
  } = useAppSelector((settings) => settings.museovirasto)
  return (
    <>
      <h5 className="mt-4">{t(`settings.museovirasto.filters.title`)}</h5>

      <Form>
        <Alert variant="light">
          <Trans
            i18nKey="settings.museovirasto.filters.info"
            components={{ img: <img /> }}
          />
        </Alert>

        <FilterGroup
          title={t("settings.museovirasto.filters.type")}
          values={Object.values(MuinaisjaannosTyyppi)}
          selected={selectedMuinaisjaannosTypes}
          label={(value) => t(`data.museovirasto.type.${value}`)}
          onChange={(types) =>
            dispatch({
              type: ActionTypeEnum.SELECT_VISIBLE_MUINAISJÄÄNNÖS_TYPE,
              types
            })
          }
          disabled={!enabled}
        />
        <FilterGroup
          title={t("settings.museovirasto.filters.dating")}
          values={Object.values(MuinaisjaannosAjoitus)}
          selected={selectedMuinaisjaannosDatings}
          label={(value) =>
            t(`data.museovirasto.muinaisjäännösAjoitus.${value}`)
          }
          onChange={(datings) =>
            dispatch({
              type: ActionTypeEnum.SELECT_VISIBLE_MUINAISJÄÄNNÖS_DATING,
              datings
            })
          }
          disabled={!enabled}
        />
      </Form>
    </>
  )
}
