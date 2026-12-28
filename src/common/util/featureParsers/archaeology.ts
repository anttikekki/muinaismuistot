import {
  MuinaisjaannosAjoitus,
  MuinaisjaannosTyyppi,
  type MuseovirastoFeature,
  VarkAjoitus,
  isMuinaisjäännörekisteriPisteFeature,
  isVarkPisteFeature,
  isVarkAlueFeature
} from "../../museovirasto.types"
import { trim } from "./trim"

export const isMuinaisjaannosTyyppi = (
  type: string
): type is MuinaisjaannosTyyppi =>
  Object.values(MuinaisjaannosTyyppi).includes(type as MuinaisjaannosTyyppi)

export const isMuinaisjaannosAjoitus = (
  dating: string
): dating is MuinaisjaannosAjoitus =>
  Object.values(MuinaisjaannosAjoitus).includes(dating as MuinaisjaannosAjoitus)

export const isVarkAjoitus = (dating: string): dating is VarkAjoitus =>
  Object.values(VarkAjoitus).includes(dating as VarkAjoitus)

// VARK uses different field names and can include a second dating.
function classifications(feature: MuseovirastoFeature) {
  if (isMuinaisjäännörekisteriPisteFeature(feature)) {
    const { tyyppi, alatyyppi, ajoitus } = feature.properties
    return { type: tyyppi, subtype: alatyyppi, datings: [ajoitus] }
  }
  if (isVarkPisteFeature(feature) || isVarkAlueFeature(feature)) {
    const { Tyyppi, Alatyyppi, Ajoitus, Ajoitus2 } = feature.properties
    return { type: Tyyppi, subtype: Alatyyppi, datings: [Ajoitus, Ajoitus2] }
  }
}

// A comma inside a recognized term is part of its name.
function splitTerms(value: string | null | undefined, compound: string) {
  const protectedTerm = compound.replace(", ", "-")
  return trim(value)
    .replaceAll(compound, protectedTerm)
    .split(", ")
    .filter(Boolean)
    .map((term) => (term === protectedTerm ? compound : term))
}

function omitUnspecified(values: string[]) {
  return values.length > 1
    ? values.filter((value) => value !== "ei määritelty")
    : values
}

export function splitMuinaisjaannosTyyppi(
  feature: MuseovirastoFeature
): string[] {
  return splitTerms(classifications(feature)?.type, "taide, muistomerkit")
}

export function splitMuinaisjaannosAlatyyppi(
  feature: MuseovirastoFeature
): string[] {
  return omitUnspecified(
    splitTerms(classifications(feature)?.subtype, "rajamerkit, puu")
  )
}

export function splitMuinaisjaannosAjoitus(
  feature: MuseovirastoFeature
): string[] {
  const datings = classifications(feature)?.datings ?? []
  return omitUnspecified(
    datings.flatMap((value) => trim(value).split(", ")).filter(Boolean)
  )
}
