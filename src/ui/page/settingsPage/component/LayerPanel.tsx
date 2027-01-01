import { createContext, useContext, type ReactNode } from "react"
import { DatasetInfo } from "./DatasetInfo"
import { Form } from "react-bootstrap"
import { LayerGroup } from "../../../../common/layers.types"
import { actions } from "../../../../store/settingsSlice"
import { useAppDispatch } from "../../../../store/hooks"

export const LayerPanelContext = createContext<{
  id: string
  open: boolean
  toggle: () => void
} | null>(null)

interface Props {
  layerGroup: LayerGroup
  title: string
  coatOfArms?: string
  enabled: boolean
  disabled?: boolean
  onChange?: (enabled: boolean) => void
  children: ReactNode
}

export function LayerPanel({
  layerGroup,
  title,
  coatOfArms,
  enabled,
  disabled,
  onChange,
  children
}: Props) {
  const dispatch = useAppDispatch()
  function toggle() {
    if (onChange) return onChange(!enabled)
    dispatch(actions.enableLayerGroup({ layerGroup, enabled: !enabled }))
  }

  const panel = useContext(LayerPanelContext)
  if (!panel) throw new Error("Missing layer panel context")
  const { id, open } = panel

  return (
    <section className="layer-panel border rounded" aria-label={title}>
      <div
        className={`layer-panel-header d-flex align-items-center ${open ? "rounded-top border-bottom" : "rounded"}`}
      >
        <Form.Check
          type="switch"
          className="ms-3 mb-0"
          id={`switch-${id}`}
          aria-label={title}
          checked={enabled}
          disabled={disabled}
          onChange={toggle}
        />
        <button
          type="button"
          className="d-flex align-items-center justify-content-between gap-2 flex-grow-1 border-0 bg-transparent text-start"
          aria-expanded={open}
          aria-controls={`options-${id}`}
          onClick={(event) => {
            const button = event.currentTarget
            panel.toggle()
            if (!open)
              requestAnimationFrame(() =>
                button.scrollIntoView({ block: "nearest" })
              )
          }}
        >
          {coatOfArms && (
            <img
              src={`images/regions/${coatOfArms}.svg`}
              alt=""
              width={24}
              height={24}
              className="flex-shrink-0 object-fit-contain"
            />
          )}
          <span className="flex-grow-1">{title}</span>
          <i
            className={`bi bi-chevron-${open ? "down" : "right"}`}
            aria-hidden="true"
          />
        </button>
      </div>
      <div id={`options-${id}`} hidden={!open} className="p-3">
        {open && (
          <>
            {children}
            <DatasetInfo group={layerGroup} panelId={id} />
          </>
        )}
      </div>
    </section>
  )
}
