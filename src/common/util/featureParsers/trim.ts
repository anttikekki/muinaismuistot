export const trim = (value: string | undefined | null): string => {
  if (!value) {
    return ""
  }

  value = value.trim()
  if (value.toLowerCase() === "null") {
    return "" //For  example RKY ajoitus field may sometimes be 'Null'
  }

  return value
    .split(", ")
    .map((v) => v.trim())
    .filter((v) => !!v)
    .map((v) => v.replace(",", ""))
    .filter((v) => !!v)
    .join(", ")
}
