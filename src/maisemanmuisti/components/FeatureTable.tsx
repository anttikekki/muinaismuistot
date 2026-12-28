import React from "react"
import { SortableColumnHeader } from "../../common/SortableColumnHeader"
import { useTableSort } from "../../common/useTableSort"
import { Table } from "react-bootstrap"
import { MuseovirastoLayer } from "../../common/layers.types"
import { MaisemanMuistiFeature } from "../../common/maisemanMuisti.types"
import { getGeoJSONFeatureLocation } from "../../common/util/featureParser"
import { createLinkedFeatureUrl } from "../../common/util/URLHashHelper"

interface Props {
  features: MaisemanMuistiFeature[]
}

export const FeatureTable: React.FC<Props> = ({ features }) => {
  const { sortedRows: sortedFeatures, ...sort } = useTableSort(features)

  return (
    <>
      <h2 id="listaus">Aineiston listaus</h2>
      <p>
        Tässä listattu koko tietokannan sisältö. Kaikki tämän taulukon tiedot
        löytyvät suoraan{" "}
        <a href="https://en.wikipedia.org/wiki/GeoJSON" target="_blank">
          GeoJSON
        </a>
        -tietokannasta. Rivejä voi järjestää klikkaamalla sarakkeen otsikkoa.
      </p>
      <ul>
        <li>
          Kohteen nimi on linkki suoraan Museoviraston{" "}
          <a
            href="https://www.kyppi.fi/palveluikkuna/mjreki/read/asp/r_default.aspx"
            target="_blank"
          >
            Muinaisjäännösrekisteriin
          </a>
          .
        </li>
        <li>
          Kohteen nimen perässä on linkki kohteeseen{" "}
          <a href="https://muinaismuistot.info" target="_blank">
            muinaismuistot.info
          </a>{" "}
          -sivuston kartalla.
        </li>
      </ul>
      <p>
        Tämän aineiston näkee kokonaisuudessaan kartalla{" "}
        <a href="https://muinaismuistot.info" target="_blank">
          muinaismuistot.info
        </a>{" "}
        -sivustolta. Kohteet on merkitty punaisella tähdellä.
      </p>

      <Table striped bordered hover>
        <thead>
          <tr>
            <SortableColumnHeader
              {...sort}
              name="Numero kirjassa"
              valueFn={(v) => v.properties.number}
            />
            <SortableColumnHeader
              {...sort}
              name="Nimi"
              valueFn={(v) => v.properties.name}
            />
            <SortableColumnHeader
              {...sort}
              name="Nimi rekisterissä"
              valueFn={(v) => v.properties.registerName}
            />
            <th></th>
            <SortableColumnHeader
              {...sort}
              name="Tyyppi"
              valueFn={(v) => v.properties.type}
            />
            <SortableColumnHeader
              {...sort}
              name="Kunta"
              valueFn={(v) => v.properties.municipality}
            />
            <SortableColumnHeader
              {...sort}
              name="Maakunta"
              valueFn={(v) => v.properties.region}
            />
          </tr>
        </thead>
        <tbody>
          {sortedFeatures.map((feature) => {
            const {
              id,
              name,
              registerName,
              number,
              type,
              municipality,
              region
            } = feature.properties
            const [x, y] = getGeoJSONFeatureLocation(feature)
            return (
              <tr key={id}>
                <td>{number}</td>
                <td>{name}</td>
                <td>
                  <a
                    href={`https://www.kyppi.fi/to.aspx?id=112.${id}`}
                    target="_blank"
                  >
                    {registerName}
                  </a>
                </td>
                <td>
                  [
                  <a
                    href={`../${createLinkedFeatureUrl({
                      coordinates: [x, y],
                      layer: MuseovirastoLayer.Muinaisjaannokset_piste,
                      id: String(id),
                      name: registerName
                    })}`}
                    target="_blank"
                  >
                    kartta
                  </a>
                  ]
                </td>
                <td>{type}</td>
                <td>{municipality}</td>
                <td>{region}</td>
              </tr>
            )
          })}
        </tbody>
      </Table>
    </>
  )
}
