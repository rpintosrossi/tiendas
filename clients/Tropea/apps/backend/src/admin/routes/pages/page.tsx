"use client"

import { defineRouteConfig } from "@medusajs/admin-sdk"
import { DocumentText, ChevronRight } from "@medusajs/icons"
import { Container, Heading, Text } from "@medusajs/ui"
import { useNavigate } from "react-router-dom"

const AVAILABLE_PAGES = [
  {
    id: "home",
    title: "Página Principal",
    description: "Configurá las secciones de productos que aparecen en la home.",
    path: "home",
  },
]

const PagesIndexPage = () => {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-y-2 p-8">
      <Heading level="h1" className="mb-1">Páginas</Heading>
      <Text className="text-ui-fg-subtle mb-6">
        Personalizá el contenido de cada página de tu tienda.
      </Text>

      <div className="flex flex-col gap-3 max-w-2xl">
        {AVAILABLE_PAGES.map((page) => (
          <Container key={page.id}>
            <button
              className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-ui-bg-subtle transition-colors rounded-xl"
              onClick={() => navigate(page.path, { relative: "path" })}
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-ui-bg-subtle rounded-lg flex items-center justify-center">
                  <DocumentText className="text-ui-fg-subtle" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ui-fg-base">{page.title}</p>
                  <p className="text-xs text-ui-fg-subtle mt-0.5">{page.description}</p>
                </div>
              </div>
              <ChevronRight className="text-ui-fg-muted flex-shrink-0" />
            </button>
          </Container>
        ))}
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Páginas",
  icon: DocumentText,
})

export default PagesIndexPage
