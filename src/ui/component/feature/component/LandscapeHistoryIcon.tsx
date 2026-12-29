import { useId } from "react"
import { MapSymbolSvg } from "./SvgIcon"
import type { LandscapeHistorySymbol } from "../../../../common/landscapeHistorySymbols"

const patterns = {
  slash: "M0 6L6 0",
  backslash: "M0 0L6 6",
  times: "M0 6L6 0M0 0L6 6",
  horline: "M0 3H6",
  vertline: "M3 0V6",
  triangle: "M1 5L3 1L5 5Z",
  grid: "M0 3H6M3 0V6"
}

const cross = "M10 3H14V10H21V14H14V21H10V14H3V10H10Z"
const triangle = "M12 4L21 20H3Z"

function PointMark({
  shape,
  color
}: Extract<LandscapeHistorySymbol, { kind: "point" }>) {
  switch (shape) {
    case "target":
      return (
        <>
          <circle
            cx="12"
            cy="12"
            r="8"
            fill="#ffffff"
            stroke={color}
            strokeWidth="1.5"
          />
          <circle cx="12" cy="12" r="4" fill={color} />
        </>
      )
    case "diamond":
      return <path d="M12 3L21 12L12 21L3 12Z" fill={color} stroke="#555" />
    case "mill":
      return (
        <g fill="none" stroke={color} strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 5L12 9L16 5L19 8L15 12L19 16L16 19L12 15L8 19L5 16L9 12L5 8Z" />
        </g>
      )
    case "shop":
      return (
        <rect x="7" y="7" width="10" height="10" fill={color} stroke="#000" />
      )
    case "cross":
      return <path d={cross} fill={color} />
    case "outlinedCross":
      return <path d={cross} fill="none" stroke={color} strokeWidth="1.4" />
    case "pole":
      return <path d="M12 4V20" stroke={color} strokeWidth="2" />
    case "arrow":
      return <path d="M3 12L10 5V9H21V15H10V19Z" fill={color} stroke="#000" />
    case "triangle":
      return <path d={triangle} fill={color} stroke="#000" />
    case "ring":
      return (
        <circle
          cx="12"
          cy="12"
          r="8"
          fill="none"
          stroke={color}
          strokeWidth="2.5"
        />
      )
    case "x":
      return <path d="M6 6L18 18M6 18L18 6" stroke={color} strokeWidth="4" />
    case "outlinedSquare":
      return (
        <rect
          x="6"
          y="6"
          width="12"
          height="12"
          fill="none"
          stroke={color}
          strokeWidth="2.5"
        />
      )
    case "dot":
      return <circle cx="12" cy="12" r="5" fill={color} />
    case "tree":
      return (
        <path
          d="M11 22V16H6C1 16 1 11 5 10C3 6 6 4 9 5C9 1 16 1 16 6C20 5 22 9 19 11C23 13 21 17 17 17H13V22Z"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      )
    case "conifer":
      return (
        <path
          d="M12 1V23M6 7L12 3L18 7M4 13L12 8L20 13M2 20L12 13L22 20"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      )
    case "deciduous":
      return (
        <path
          d="M12 1L18 5L21 10L20 16L16 20L12 18L8 20L4 16L3 10L6 5ZM12 18V23"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      )
    case "anchor":
      return (
        <g fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="4" r="1.5" />
          <path d="M12 6V21M8 9H16M4 15Q6 21 12 21Q18 21 20 15M4 15V19M20 15V19" />
        </g>
      )
    case "island":
      return (
        <path
          d="M3 12L7 9L9 6L13 7L15 5L18 8L17 11L21 14L18 17L14 17L11 19L7 17L5 16Z"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
      )
  }
}

export function LandscapeHistoryIcon({
  symbol
}: {
  symbol: LandscapeHistorySymbol
}) {
  const patternId = useId()
  switch (symbol.kind) {
    case "area":
      return (
        <MapSymbolSvg>
          <rect
            x="2"
            y="2"
            width="20"
            height="20"
            fill={symbol.fill}
            stroke={symbol.stroke}
            strokeWidth="1.5"
            strokeDasharray={symbol.dashed ? "2 2" : undefined}
          />
        </MapSymbolSvg>
      )
    case "pattern":
      return (
        <MapSymbolSvg>
          <defs>
            <pattern
              id={patternId}
              patternUnits="userSpaceOnUse"
              width="6"
              height="6"
            >
              <rect width="6" height="6" fill={symbol.fill} />
              <path
                d={patterns[symbol.pattern]}
                fill="none"
                stroke={symbol.ink}
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect
            x="2"
            y="2"
            width="20"
            height="20"
            fill={`url(#${patternId})`}
            stroke={symbol.stroke}
            strokeWidth="1.5"
          />
        </MapSymbolSvg>
      )
    case "line":
      return (
        <MapSymbolSvg>
          {symbol.mark !== "dots" && (
            <path
              d="M3 21L21 3"
              fill="none"
              stroke={symbol.stroke}
              strokeWidth={symbol.width}
              strokeDasharray={symbol.dash}
            />
          )}
          {symbol.mark === "dots" &&
            [6, 12, 18].map((x) => (
              <circle
                key={x}
                cx={x}
                cy={24 - x}
                r={symbol.width}
                fill={symbol.stroke}
              />
            ))}
          {symbol.mark === "fence" && (
            <circle cx="18" cy="6" r="3" fill="#fff" stroke={symbol.stroke} />
          )}
        </MapSymbolSvg>
      )
    case "point":
      return (
        <MapSymbolSvg>
          <PointMark {...symbol} />
        </MapSymbolSvg>
      )
  }
}
