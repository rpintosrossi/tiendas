import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { productId } = req.params

  try {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

    // Obtener variantes del producto con sus links a inventory items
    const { data: variants } = await query.graph({
      entity: "product_variant",
      filters: { product_id: productId },
      fields: [
        "id",
        "inventory_items.inventory_item_id",
      ],
    })

    if (!variants?.length) {
      return res.json({ inventory: {} })
    }

    // Recolectar todos los inventory item IDs únicos
    const inventoryItemIds = [
      ...new Set(
        variants.flatMap((v: any) =>
          (v.inventory_items ?? [])
            .map((ii: any) => ii.inventory_item_id)
            .filter(Boolean)
        )
      ),
    ] as string[]

    if (!inventoryItemIds.length) {
      return res.json({ inventory: {} })
    }

    // Obtener los niveles de inventario por ubicación
    const inventoryService = req.scope.resolve(Modules.INVENTORY)
    const levels = await inventoryService.listInventoryLevels({
      inventory_item_id: inventoryItemIds,
    })

    if (!levels.length) {
      return res.json({ inventory: {} })
    }

    // Obtener nombres de las stock locations
    const locationIds = [...new Set(levels.map((l: any) => l.location_id))] as string[]
    const stockLocationService = req.scope.resolve(Modules.STOCK_LOCATION)
    const locations = await stockLocationService.listStockLocations({ id: locationIds })
    const locationMap = Object.fromEntries(locations.map((l: any) => [l.id, l.name]))

    // Construir mapa variantId → sucursales con stock
    const inventory: Record<
      string,
      Array<{ locationId: string; name: string; available: number }>
    > = {}

    for (const variant of variants as any[]) {
      inventory[variant.id] = []
      for (const ii of variant.inventory_items ?? []) {
        const itemLevels = levels.filter(
          (l: any) => l.inventory_item_id === ii.inventory_item_id
        )
        for (const level of itemLevels) {
          const available =
            (level.stocked_quantity ?? 0) - (level.reserved_quantity ?? 0)
          inventory[variant.id].push({
            locationId: level.location_id,
            name: locationMap[level.location_id] ?? level.location_id,
            available,
          })
        }
      }
    }

    res.json({ inventory })
  } catch (err: any) {
    console.error("[/store/products/:productId/inventory]", err?.message ?? err)
    res.json({ inventory: {} })
  }
}
