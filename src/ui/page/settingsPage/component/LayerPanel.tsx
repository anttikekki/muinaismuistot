import type { ReactNode } from "react"
import { Accordion, Form } from "react-bootstrap"
import { LayerGroup } from "../../../../common/layers.types"
import { ActionTypeEnum } from "../../../../store/actionTypes"
import { useAppDispatch } from "../../../../store/hooks"

interface Props {
  layerGroup: LayerGroup
  title: string
  enabled: boolean
  disabled?: boolean
  onChange?: (enabled: boolean) => void
  children: ReactNode
}

export function LayerPanel({
  layerGroup,
  title,
  enabled,
  disabled,
  onChange,
  children
}: Props) {
  const dispatch = useAppDispatch()
  function toggle() {
    if (onChange) return onChange(!enabled)
    dispatch({
      type: ActionTypeEnum.ENABLE_LAYER_GROUP,
      layerGroup,
      enabled: !enabled
    })
  }

  return (
    <Accordion.Item eventKey={layerGroup}>
      <Accordion.Header as="div">
        <Form.Check
          type="switch"
          id={title}
          aria-label={title}
          checked={enabled}
          disabled={disabled}
          onClick={(event) => event.stopPropagation()}
          onChange={toggle}
        />
        {title}
      </Accordion.Header>
      <Accordion.Body>{children}</Accordion.Body>
    </Accordion.Item>
  )
}
