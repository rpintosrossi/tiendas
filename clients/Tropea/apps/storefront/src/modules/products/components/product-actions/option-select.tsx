import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import React from "react"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  updateOption: (title: string, value: string) => void
  title: string
  disabled: boolean
  "data-testid"?: string
  swatchImages?: Record<string, string>
}

const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  current,
  updateOption,
  title,
  "data-testid": dataTestId,
  disabled,
  swatchImages,
}) => {
  const filteredOptions = (option.values ?? []).map((v) => v.value)
  const hasSwatches = swatchImages && Object.keys(swatchImages).length > 0

  return (
    <div className="flex flex-col gap-y-3">
      {/* Label: "COLOR  NEGRO" */}
      <div className="flex items-center gap-x-3">
        <span
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "#1a1a1a",
          }}
        >
          {title}
        </span>
        {current && (
          <span
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: "11px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#666",
              fontWeight: 400,
            }}
          >
            {current}
          </span>
        )}
      </div>

      {/* Swatches */}
      <div className="flex flex-wrap gap-2" data-testid={dataTestId}>
        {filteredOptions.map((v) => {
          const isSelected = v === current
          const imgUrl = swatchImages?.[v]

          if (hasSwatches && imgUrl) {
            return (
              <button
                key={v}
                onClick={() => updateOption(option.id, v)}
                disabled={disabled}
                title={v}
                style={{
                  width: "56px",
                  height: "56px",
                  padding: 0,
                  border: isSelected ? "2px solid #1a1a1a" : "2px solid transparent",
                  outline: isSelected ? "1px solid #1a1a1a" : "1px solid #d1d5db",
                  outlineOffset: "1px",
                  cursor: disabled ? "not-allowed" : "pointer",
                  overflow: "hidden",
                  position: "relative",
                  flexShrink: 0,
                  opacity: disabled ? 0.5 : 1,
                  transition: "border-color 0.15s ease, outline-color 0.15s ease",
                }}
                data-testid="option-button"
              >
                <Image
                  src={imgUrl}
                  alt={v}
                  fill
                  sizes="56px"
                  style={{ objectFit: "cover" }}
                />
              </button>
            )
          }

          return (
            <button
              onClick={() => updateOption(option.id, v)}
              key={v}
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: "11px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                border: isSelected ? "2px solid #1a1a1a" : "1px solid #d1d5db",
                backgroundColor: isSelected ? "#1a1a1a" : "#fff",
                color: isSelected ? "#fff" : "#444",
                padding: "6px 14px",
                cursor: disabled ? "not-allowed" : "pointer",
                transition: "all 0.15s ease",
                opacity: disabled ? 0.5 : 1,
              }}
              disabled={disabled}
              data-testid="option-button"
            >
              {v}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default OptionSelect
