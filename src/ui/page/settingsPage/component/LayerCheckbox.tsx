import React, { ReactNode } from "react"
import { Form } from "react-bootstrap"
import { FeatureLayer } from "../../../../common/layers.types"
import { LayerIcon } from "../../../component/feature/component/Icon"

interface LayerCheckboxProps<T extends FeatureLayer> {
  label: string
  layer: T
  selectedLayers: T[]
  onSelectLayer: (layer: T) => void
  showIcon?: boolean
  disabled?: boolean
  children?: ReactNode
}

export const LayerCheckbox = <T extends FeatureLayer>(
  props: LayerCheckboxProps<T>
) => {
  const {
    label,
    layer,
    selectedLayers,
    onSelectLayer,
    showIcon = true,
    disabled,
    children
  } = props
  const isSelected = selectedLayers.includes(layer)

  return (
    <Form.Check
      type="checkbox"
      className="ms-3"
      id={`layer-${layer}`}
      onChange={() => onSelectLayer(layer)}
      checked={isSelected}
      disabled={disabled}
      label={
        <>
          {showIcon ? <LayerIcon layer={layer} /> : null}

          <span>{label}</span>
          {children}
        </>
      }
    ></Form.Check>
  )
}
