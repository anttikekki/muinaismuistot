import React from "react"
import { SortableColumnHeader } from "../../common/SortableColumnHeader"
import { useTableSort } from "../../common/useTableSort"
import { Table } from "react-bootstrap"
import { useTranslation } from "react-i18next"
import { ModelFeature } from "../../common/3dModels.types"
import {
  getGeoJSONFeatureLocation,
  getLayerRegisterName
} from "../../common/util/featureParser"
import { createLinkedFeatureUrl } from "../../common/util/URLHashHelper"

interface Props {
  models: ModelFeature[]
}

export const ModelsTable: React.FC<Props> = ({ models }) => {
  const { t } = useTranslation()
  const { sortedRows: sortedModels, ...sort } = useTableSort(models, "Lisätty")

  return (
    <>
      <h2 id="listaus">Aineiston listaus</h2>
      <p>
        Tässä listattu koko tietokannan sisältö. Kaikki tämän taulukon tiedot
        löytyvät suoraan tietokannasta. Rivejä voi järjestää klikkaamalla
        sarakkeen otsikkoa.
      </p>
      <ul>
        <li>
          Kohteen nimi on linkki suoraan Museoviraston tai Ahvenanmaan
          paikallishallinnon <a href="#rekisterit">rekisteriin</a>.
        </li>
        <li>
          Kohteen nimen perässä on linkki kohteeseen{" "}
          <a href="https://muinaismuistot.info" target="_blank">
            muinaismuistot.info
          </a>{" "}
          -sivuston kartalla.
        </li>
        <li>
          Mallin nimi on linkki 3D-malliin{" "}
          <a href="https://sketchfab.com" target="_blank">
            Sketchfab
          </a>
          -sivustolla.
        </li>
      </ul>
      <p>
        Tämän aineiston näkee kokonaisuudessaan kartalla{" "}
        <a href="https://muinaismuistot.info" target="_blank">
          muinaismuistot.info
        </a>{" "}
        -sivustolta. Kohteet joissa on 3D-malleja on merkitty tummalla
        kehyksellä.
      </p>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <SortableColumnHeader
              {...sort}
              name="Kohde"
              valueFn={(v) => v.properties.registryItem.name}
            />
            <th></th>
            <SortableColumnHeader
              {...sort}
              name="Kunta"
              valueFn={(v) => v.properties.registryItem.municipality}
            />
            <SortableColumnHeader
              {...sort}
              name="Rekisteri"
              valueFn={(v) => v.properties.registryItem.type}
            />
            <SortableColumnHeader
              {...sort}
              name="Mallin nimi"
              valueFn={(v) => v.properties.model.name}
            />
            <SortableColumnHeader
              {...sort}
              name="Lisätty"
              valueFn={(v) => v.properties.createdDate}
            />
            <SortableColumnHeader
              {...sort}
              name="Tekijä/Julkaisija"
              valueFn={(v) => v.properties.author}
            />
            <SortableColumnHeader
              {...sort}
              name="Lisenssi"
              valueFn={(v) => v.properties.licence}
            />
          </tr>
        </thead>
        <tbody>
          {sortedModels.map((feature, i) => {
            const { properties } = feature
            const { registryItem } = properties
            const [x, y] = getGeoJSONFeatureLocation(feature)
            return (
              <tr key={properties.model.url}>
                <td>{i + 1}</td>
                <td>
                  <a href={registryItem.url} target="_blank">
                    {registryItem.name}
                  </a>
                </td>
                <td>
                  [
                  <a
                    href={`../${createLinkedFeatureUrl({
                      coordinates: [x, y],
                      layer: registryItem.type,
                      id: String(registryItem.id),
                      name: registryItem.name
                    })}`}
                    target="_blank"
                  >
                    kartta
                  </a>
                  ]
                </td>
                <td>{registryItem.municipality}</td>
                <td>{getLayerRegisterName(t, registryItem.type)}</td>
                <td>
                  <a href={properties.model.url} target="_blank">
                    {properties.model.name}
                  </a>
                </td>
                <td>
                  {new Date(properties.createdDate).toLocaleDateString("fi")}
                </td>
                <td>
                  <a href={properties.authorUrl} target="_blank">
                    {properties.author}
                  </a>
                </td>
                <td>
                  {properties.licenceUrl ? (
                    <a href={properties.licenceUrl} target="_blank">
                      {properties.licence}
                    </a>
                  ) : (
                    properties.licence
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </Table>
    </>
  )
}
