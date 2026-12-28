import vocabulary from "../../../infra/museovirasto-map-data/contract/filter-vocabulary.json"
import {
  MuinaisjaannosAjoitus,
  MuinaisjaannosTyyppi
} from "../../common/museovirasto.types"

const unspecifiedType =
  2 ** vocabulary.types.indexOf(MuinaisjaannosTyyppi.eiMääritelty)
const unspecifiedDating =
  2 ** vocabulary.datings.indexOf(MuinaisjaannosAjoitus.eiMääritelty)

export function matchesArchaeologicalPoint(
  typeMask: number,
  datingMask: number,
  selectedTypeMask: number,
  selectedDatingMask: number
): boolean {
  // A zero tile mask means missing source data. A zero selection still matches nothing.
  return (
    ((typeMask || unspecifiedType) & selectedTypeMask) !== 0 &&
    ((datingMask || unspecifiedDating) & selectedDatingMask) !== 0
  )
}
