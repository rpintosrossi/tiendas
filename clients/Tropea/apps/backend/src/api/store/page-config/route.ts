import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readPageConfig } from "../../admin/page-config/route"

export const GET = async (_req: MedusaRequest, res: MedusaResponse) => {
  res.json(readPageConfig())
}
