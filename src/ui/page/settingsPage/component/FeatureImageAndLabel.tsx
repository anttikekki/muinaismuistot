import type { ReactNode } from "react"

type Props = { label: string } & ({ iconPath: string } | { icon: ReactNode })

export function FeatureImageAndLabel(props: Props) {
  return (
    <div className="ms-3">
      {"iconPath" in props ? (
        <img className="feature-icon" src={props.iconPath} alt="" />
      ) : (
        props.icon
      )}
      <span>{props.label}</span>
    </div>
  )
}
