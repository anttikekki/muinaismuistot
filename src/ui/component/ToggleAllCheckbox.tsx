import React, { useId } from "react"
import { Form } from "react-bootstrap"

interface ToggleAllCheckboxProps<T> {
  allValues: T[]
  selectedValues: T[]
  onSelectValues: (types: T[]) => void
  disabled?: boolean
  children: React.ReactNode
}

export const ToggleAllCheckbox = <T,>({
  allValues,
  selectedValues,
  onSelectValues,
  disabled,
  children
}: ToggleAllCheckboxProps<T>): React.ReactElement => {
  const id = useId()
  const isAllSelected = allValues.every((value) => selectedValues.includes(value))
  return (
    <Form.Check
      type="checkbox"
      id={id}
      onChange={() =>
        onSelectValues(
          isAllSelected
            ? selectedValues.filter((v) => !allValues.includes(v))
            : [...new Set([...selectedValues, ...allValues])]
        )
      }
      checked={isAllSelected}
      disabled={disabled}
      label={children}
    />
  )
}
