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
  strokeColor,
  dashed,
  has3dModels
}) => {
  const size = 25

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        marginRight: "5px"
      }}
    >
      {fillPattern === "crosshatch" && (
        <defs>
          <pattern
            id={`icon-crosshatch-${uniqueId}`}
            patternUnits="userSpaceOnUse"
            width="8"
            height="8"
          >
            <path d="M 0 8 L 8 0" stroke={fillColor} strokeWidth="1" />
            <path d="M 0 0 L 8 8" stroke={fillColor} strokeWidth="1" />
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
            fill={
              fillPattern === "crosshatch"
                ? `url(#icon-crosshatch-${uniqueId})`
                : fillColor
            }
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
    </svg>
  )
}
