import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  return (
    <div id="product-info">
      <div className="flex flex-col gap-y-2 lg:max-w-[500px]">
        {product.collection && (
          <LocalizedClientLink
            href={`/collections/${product.collection.handle}`}
            className="text-medium text-ui-fg-muted hover:text-ui-fg-subtle"
          >
            {product.collection.title}
          </LocalizedClientLink>
        )}
        <Heading
          level="h2"
          className="text-3xl leading-10 text-ui-fg-base"
          data-testid="product-title"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, fontSize: "clamp(22px, 2.5vw, 30px)", letterSpacing: "0.05em", textTransform: "uppercase", lineHeight: 1.2 }}
        >
          {product.title}
        </Heading>

        {product.variants?.[0]?.sku && (
          <p style={{ fontFamily: "'Montserrat', sans-serif", fontSize: "11px", color: "#aaa", letterSpacing: "0.08em", marginTop: "2px" }}>
            SKU#: {product.variants[0].sku}
          </p>
        )}
      </div>
    </div>
  )
}

export default ProductInfo
