import type { ReactNode } from "react"
import type { IconStyle } from "./layerIconStyles"

interface IconParams extends IconStyle {
  uniqueId: string
  has3dModels?: boolean
}

export const SvgIcon: React.FC<IconParams> = ({
  uniqueId,
  type,
  fillColor,
  fillPattern,
  patternColor,
  fillOpacity,
  strokeColor,
  dashed,
  has3dModels
}) => {
  const patternId = fillPattern && `icon-${fillPattern}-${uniqueId}`
  const ink = patternColor ?? fillColor

  return (
    <MapSymbolSvg>
      {patternId && (
        <defs>
          <pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width="8"
            height="8"
          >
            {patternColor && fillColor && (
              <rect
                width="8"
                height="8"
                fill={fillColor}
                fillOpacity={fillOpacity}
              />
            )}
            {fillPattern === "rings" ? (
              <circle cx="4" cy="4" r="2.5" fill="none" stroke={ink} />
            ) : (
              <path d="M 0 8 L 8 0" stroke={ink} strokeWidth="1" />
            )}
            {fillPattern === "crosshatch" && (
              <path d="M 0 0 L 8 8" stroke={ink} strokeWidth="1" />
            )}
          </pattern>
        </defs>
      )}

      {type === "square" && (
        <>
          {has3dModels && (
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              fill="none"
              stroke="#000000"
              strokeWidth="4"
            />
          )}
          <rect
            x={has3dModels ? 5 : 2}
            y={has3dModels ? 5 : 2}
            width={has3dModels ? 14 : 20}
            height={has3dModels ? 14 : 20}
            fill={patternId ? `url(#${patternId})` : fillColor}
            fillOpacity={patternId ? undefined : fillOpacity}
            stroke={strokeColor}
            strokeWidth="2"
          />
        </>
      )}

      {type === "circle" && (
        <>
          {has3dModels && (
            <circle
              cx="12"
              cy="12"
              r="6"
              fill="none"
              stroke="#000000"
              strokeWidth="9"
            />
          )}
          <circle
            cx="12"
            cy="12"
            r={has3dModels ? 6 : 9}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth="2"
          />
        </>
      )}

      {type === "cross" && (
        <path
          d="M9 3H15V9H21V15H15V21H9V15H3V9H9Z"
          fill={fillColor}
          stroke={strokeColor}
        />
      )}

      {type === "circledCross" && (
        <>
          <circle cx="12" cy="12" r="9" fill={fillColor} stroke={strokeColor} />
          <path d="M12 6V18M6 12H18" stroke={strokeColor} strokeWidth="3" />
        </>
      )}

      {type === "anchor" && (
        <g
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="4" r="1.5" />
          <path d="M12 6V21M8 9H16M4 16Q6 21 12 21Q18 21 20 16M4 16L4 20M20 16L20 20" />
        </g>
      )}

      {type === "fishing" && (
        <g stroke={strokeColor} strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" fill="none" />
          <path d="M5 11Q12 6 19 5L19 13" fill="none" />
          <path d="M7 14L18 14L20 19L10 19Z" fill={fillColor} />
        </g>
      )}

      {type === "line" && (
        <line
          x1="4"
          y1="20"
          x2="20"
          y2="4"
          stroke={strokeColor}
          strokeWidth="3"
          strokeDasharray={dashed ? "4" : undefined}
          strokeLinecap="round"
        />
      )}

      {type === "star" && (
        <path
          d="M12 4L14.63 9.32L20.5 10.18L16.25 14.32L17.25 20.17L12 17.4L6.75 20.17L7.75 14.32L3.5 10.18L9.37 9.32L12 4Z"
          fill={fillColor}
          stroke={has3dModels ? "#000000" : strokeColor}
          strokeWidth={has3dModels ? 3 : 2}
          strokeLinejoin="round"
        />
      )}

      {type === "pentagon" && (
        <path
          d="M12 2.5L21.5 9.4L17.9 20.5H6.1L2.5 9.4L12 2.5Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
    </MapSymbolSvg>
  )
}

export function MapSymbolSvg({ children }: { children: ReactNode }) {
  return (
    <svg
      width="25"
      height="25"
      aria-hidden="true"
      viewBox="0 0 24 24"
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        marginRight: "5px"
      }}
    >
      {children}
    </svg>
  )
}
