import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

type LineItemOptionsProps = {
  variant: HttpTypes.StoreProductVariant | undefined
  "data-testid"?: string
  "data-value"?: HttpTypes.StoreProductVariant
}

const LineItemOptions = ({
  variant,
  "data-testid": dataTestid,
  "data-value": dataValue,
}: LineItemOptionsProps) => {
  const optionValues = variant?.options?.map((o) => o.value).join(" / ")

  // Si options no vino de la API, extraer del title quitando el nombre del producto
  const fallbackText = (() => {
    if (!variant?.title) return undefined
    const parts = variant.title.split(" - ")
    return parts.length > 1 ? parts.slice(1).join(" - ") : variant.title
  })()

  return (
    <Text
      data-testid={dataTestid}
      data-value={dataValue}
      className="inline-block txt-medium text-ui-fg-subtle w-full overflow-hidden text-ellipsis"
    >
      {optionValues || fallbackText || variant?.title}
    </Text>
  )
}

export default LineItemOptions
