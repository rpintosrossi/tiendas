"use client"

import { useState, useEffect, useRef } from "react"
import { Button, Heading, Input, Label, Switch, Text, Container, toast } from "@medusajs/ui"
import { ArrowLeft, InformationCircle, Photo, Trash, Plus, ArrowUpMini, ArrowDownMini } from "@medusajs/icons"
import { useNavigate } from "react-router-dom"

type Collection = {
  id: string
  handle: string
  title: string
}

type SectionConfig = {
  collectionHandle: string
  enabled: boolean
  title: string
  ctaText: string
  ctaHref: string
  bannerImage: string
  maxProducts: number
}

type BannerConfig = {
  id: string
  imageUrl: string
  href: string
  enabled: boolean
  afterSection: string  // "top" | collectionHandle
}

// ─── Image Uploader ───────────────────────────────────────────────────────────

function ImageUploader({
  value,
  onChange,
  aspectHint,
}: {
  value: string
  onChange: (url: string) => void
  aspectHint?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Archivo inválido", { description: "Solo se permiten imágenes." })
      return
    }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("files", file)
      const r = await fetch("/admin/uploads", {
        method: "POST",
        credentials: "include",
        body: fd,
      })
      if (!r.ok) throw new Error()
      const data = await r.json() as { files?: Array<{ url: string }>; uploads?: Array<{ url: string }> }
      const url: string = data?.files?.[0]?.url ?? data?.uploads?.[0]?.url ?? ""
      if (!url) throw new Error("No URL returned")
      onChange(url)
      toast.success("Imagen subida correctamente")
    } catch {
      toast.error("Error al subir la imagen")
    } finally {
      setUploading(false)
    }
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) void uploadFile(file)
    e.target.value = ""
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) void uploadFile(file)
  }

  return (
    <div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onInputChange} />
      {value ? (
        <div className="relative group rounded-lg overflow-hidden border border-ui-border-base" style={{ height: "100px" }}>
          <img src={value} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              onClick={() => inputRef.current?.click()}
              className="flex items-center gap-1.5 bg-white text-black text-xs font-medium px-3 py-1.5 rounded"
              disabled={uploading}
            >
              <Photo />
              {uploading ? "Subiendo..." : "Cambiar"}
            </button>
            <button
              onClick={() => onChange("")}
              className="flex items-center gap-1 bg-white text-red-600 text-xs font-medium px-3 py-1.5 rounded"
            >
              <Trash />
              Quitar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          disabled={uploading}
          className={[
            "w-full rounded-lg border-2 border-dashed transition-colors flex flex-col items-center justify-center gap-1.5 py-5 text-center cursor-pointer",
            dragOver
              ? "border-ui-border-interactive bg-ui-bg-interactive-hover"
              : "border-ui-border-base hover:border-ui-border-strong hover:bg-ui-bg-subtle",
          ].join(" ")}
          style={{ minHeight: "80px" }}
        >
          <Photo />
          <p className="text-xs text-ui-fg-muted">
            {uploading ? "Subiendo imagen..." : "Hacé clic o arrastrá una imagen"}
          </p>
          {aspectHint && <p className="text-xs text-ui-fg-muted opacity-60">{aspectHint}</p>}
        </button>
      )}
    </div>
  )
}

// ─── Main Editor ──────────────────────────────────────────────────────────────

function generateId() {
  return Math.random().toString(36).slice(2, 10)
}

export default function HomePageEditor() {
  const navigate = useNavigate()
  const [collections, setCollections] = useState<Collection[]>([])
  const [sections, setSections] = useState<SectionConfig[]>([])
  const [banners, setBanners] = useState<BannerConfig[]>([])
  const [reservationOnly, setReservationOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [addingSection, setAddingSection] = useState(false)
  const [selectedHandle, setSelectedHandle] = useState("")

  useEffect(() => {
    Promise.all([
      fetch("/admin/page-config", { credentials: "include" }).then((r) => r.json()),
      fetch("/admin/collections?limit=100", { credentials: "include" }).then((r) => r.json()),
    ])
      .then(([configData, collectionsData]: [
        { store?: { reservation_only?: boolean }; home?: { sections?: SectionConfig[]; banners?: BannerConfig[] } },
        { collections?: Collection[] }
      ]) => {
        if (configData?.store?.reservation_only !== undefined) setReservationOnly(configData.store.reservation_only)
        if (configData?.home?.sections?.length) setSections(configData.home.sections)
        if (configData?.home?.banners?.length) setBanners(configData.home.banners)
        if (collectionsData?.collections?.length) setCollections(collectionsData.collections)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const getCollectionTitle = (handle: string): string =>
    collections.find((c) => c.handle === handle)?.title ?? handle

  const availableToAdd = collections.filter(
    (c) => !sections.some((s) => s.collectionHandle === c.handle)
  )

  // ── Sections ────────────────────────────────────────────────────────────────

  const updateSection = (idx: number, field: keyof SectionConfig, value: string | number | boolean) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)))
    setDirty(true)
  }

  const removeSection = (idx: number) => {
    setSections((prev) => prev.filter((_, i) => i !== idx))
    setDirty(true)
  }

  const moveSection = (idx: number, dir: -1 | 1) => {
    setSections((prev) => {
      const next = [...prev]
      const target = idx + dir
      if (target < 0 || target >= next.length) return prev
      ;[next[idx], next[target]] = [next[target]!, next[idx]!]
      return next
    })
    setDirty(true)
  }

  const addSection = () => {
    if (!selectedHandle) return
    const col = collections.find((c) => c.handle === selectedHandle)
    if (!col) return
    setSections((prev) => [
      ...prev,
      { collectionHandle: selectedHandle, enabled: true, title: "", ctaText: `VER ${col.title.toUpperCase()}`, ctaHref: "", bannerImage: "", maxProducts: 8 },
    ])
    setSelectedHandle("")
    setAddingSection(false)
    setDirty(true)
  }

  // ── Banners ─────────────────────────────────────────────────────────────────

  const updateBanner = (id: string, field: keyof BannerConfig, value: string | boolean) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: value } : b)))
    setDirty(true)
  }

  const removeBanner = (id: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== id))
    setDirty(true)
  }

  const addBanner = () => {
    setBanners((prev) => [
      ...prev,
      { id: generateId(), imageUrl: "", href: "", enabled: true, afterSection: "top" },
    ])
    setDirty(true)
  }

  // ── Save ─────────────────────────────────────────────────────────────────────

  const save = async () => {
    setSaving(true)
    try {
      const r = await fetch("/admin/page-config", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store: { reservation_only: reservationOnly }, home: { sections, banners } }),
      })
      if (!r.ok) throw new Error()
      toast.success("Cambios guardados", { description: "La configuración de la home fue actualizada." })
      setDirty(false)
    } catch {
      toast.error("Error al guardar", { description: "No se pudieron guardar los cambios." })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Text className="text-ui-fg-subtle">Cargando configuración...</Text>
      </div>
    )
  }

  // Opciones para "después de" en banners
  const positionOptions = [
    { value: "top", label: "Al inicio (antes de todo)" },
    ...sections.map((s) => ({
      value: s.collectionHandle,
      label: `Después de "${getCollectionTitle(s.collectionHandle)}"`,
    })),
  ]

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <button
        onClick={() => navigate("..")}
        className="flex items-center gap-1.5 text-ui-fg-muted hover:text-ui-fg-base transition-colors text-sm mb-6"
      >
        <ArrowLeft />
        Páginas
      </button>

      <div className="flex justify-between items-start mb-8">
        <div>
          <Heading level="h1">Página Principal</Heading>
          <Text className="text-ui-fg-subtle mt-1">
            Configurá las secciones de productos y los banners de la home.
          </Text>
        </div>
        <Button onClick={() => void save()} isLoading={saving} disabled={!dirty && !saving}>
          Guardar cambios
        </Button>
      </div>

      <div className="flex items-start gap-2 p-3 bg-ui-bg-subtle rounded-lg mb-8 text-xs text-ui-fg-subtle">
        <InformationCircle />
        <span>Los cambios se reflejan en la tienda en ~30 segundos.</span>
      </div>

      {/* ── Modo tienda ───────────────────────────────────────────────────── */}
      <Heading level="h2" className="mb-4">Modo de tienda</Heading>
      <Container className="mb-10">
        <div className="p-5 flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-ui-fg-base">Solo reservas</span>
            <p className="text-xs text-ui-fg-subtle mt-0.5">
              Cuando está activo, el checkout no permite pagos online. Los clientes solo pueden reservar y el pago se coordina de forma manual.
            </p>
          </div>
          <Switch
            checked={reservationOnly}
            onCheckedChange={(v) => { setReservationOnly(v); setDirty(true) }}
          />
        </div>
      </Container>

      {/* ── Secciones de productos ────────────────────────────────────────── */}
      <Heading level="h2" className="mb-4">Secciones de productos</Heading>

      <div className="flex flex-col gap-4 mb-10">
        {sections.map((section, idx) => {
          const collectionTitle = getCollectionTitle(section.collectionHandle)
          const notFound = collections.length > 0 && !collections.some((c) => c.handle === section.collectionHandle)
          return (
            <Container key={section.collectionHandle}>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Switch checked={section.enabled} onCheckedChange={(v) => updateSection(idx, "enabled", v)} />
                    <div>
                      <span className="text-sm font-medium text-ui-fg-base">{collectionTitle}</span>
                      <span className="ml-2 font-mono text-xs text-ui-fg-muted bg-ui-bg-subtle px-1.5 py-0.5 rounded">{section.collectionHandle}</span>
                      {notFound && <span className="ml-2 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Colección no encontrada</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => moveSection(idx, -1)} disabled={idx === 0} title="Subir" className="p-1.5 rounded hover:bg-ui-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed text-ui-fg-muted hover:text-ui-fg-base transition-colors">
                      <ArrowUpMini />
                    </button>
                    <button onClick={() => moveSection(idx, 1)} disabled={idx === sections.length - 1} title="Bajar" className="p-1.5 rounded hover:bg-ui-bg-subtle disabled:opacity-30 disabled:cursor-not-allowed text-ui-fg-muted hover:text-ui-fg-base transition-colors">
                      <ArrowDownMini />
                    </button>
                    <button onClick={() => removeSection(idx)} title="Eliminar" className="p-1.5 rounded hover:bg-red-50 text-ui-fg-muted hover:text-red-600 transition-colors ml-1">
                      <Trash />
                    </button>
                  </div>
                </div>

                {section.enabled && (
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 mt-4 pt-4 border-t border-ui-border-base">
                    <div>
                      <Label size="small">Título (opcional)</Label>
                      <Input size="small" value={section.title} onChange={(e) => updateSection(idx, "title", e.target.value)} placeholder={`Por defecto: "${collectionTitle}"`} className="mt-1" />
                    </div>
                    <div>
                      <Label size="small">Texto del botón</Label>
                      <Input size="small" value={section.ctaText} onChange={(e) => updateSection(idx, "ctaText", e.target.value)} placeholder={`VER ${collectionTitle.toUpperCase()}`} className="mt-1" />
                    </div>
                    <div>
                      <Label size="small">URL del botón (opcional)</Label>
                      <Input size="small" value={section.ctaHref} onChange={(e) => updateSection(idx, "ctaHref", e.target.value)} placeholder={`/collections/${section.collectionHandle}`} className="mt-1" />
                    </div>
                    <div>
                      <Label size="small">Cantidad máx. de productos</Label>
                      <Input size="small" type="number" value={String(section.maxProducts)} onChange={(e) => updateSection(idx, "maxProducts", Math.max(1, Math.min(20, Number(e.target.value))))} min="1" max="20" className="mt-1" />
                    </div>
                    <div className="col-span-2">
                      <Label size="small" className="mb-1 block">Imagen de banner lateral</Label>
                      <ImageUploader value={section.bannerImage} onChange={(url) => updateSection(idx, "bannerImage", url)} />
                    </div>
                  </div>
                )}
              </div>
            </Container>
          )
        })}

        {availableToAdd.length > 0 && (
          !addingSection ? (
            <button onClick={() => setAddingSection(true)} className="flex items-center gap-2 text-sm text-ui-fg-muted hover:text-ui-fg-base border-2 border-dashed border-ui-border-base hover:border-ui-border-strong rounded-lg w-full py-4 justify-center transition-colors">
              <Plus />
              Agregar sección
            </button>
          ) : (
            <Container>
              <div className="p-5">
                <Label size="small">Elegí una colección</Label>
                <div className="flex items-center gap-3 mt-2">
                  <select value={selectedHandle} onChange={(e) => setSelectedHandle(e.target.value)} className="flex-1 h-8 rounded-md border border-ui-border-base bg-ui-bg-field px-3 text-sm text-ui-fg-base focus:outline-none focus:ring-1 focus:ring-ui-border-interactive">
                    <option value="">— Seleccioná una colección —</option>
                    {availableToAdd.map((c) => (
                      <option key={c.id} value={c.handle}>{c.title} ({c.handle})</option>
                    ))}
                  </select>
                  <Button size="small" onClick={addSection} disabled={!selectedHandle}>Agregar</Button>
                  <Button size="small" variant="secondary" onClick={() => { setAddingSection(false); setSelectedHandle("") }}>Cancelar</Button>
                </div>
              </div>
            </Container>
          )
        )}
      </div>

      {/* ── Banners ───────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-4">
        <Heading level="h2">Banners</Heading>
        <Button size="small" variant="secondary" onClick={addBanner}>
          <Plus className="mr-1" />
          Agregar banner
        </Button>
      </div>

      <Text className="text-ui-fg-subtle text-xs mb-4">
        Los banners son imágenes de ancho completo que aparecen entre las secciones. Recomendado: proporción 4:1 (ej. 1600×400px).
      </Text>

      <div className="flex flex-col gap-4">
        {banners.length === 0 && (
          <div className="text-center py-8 text-ui-fg-muted text-sm border-2 border-dashed border-ui-border-base rounded-lg">
            No hay banners configurados. Hacé clic en "Agregar banner" para crear uno.
          </div>
        )}
        {banners.map((banner) => (
          <Container key={banner.id}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Switch checked={banner.enabled} onCheckedChange={(v) => updateBanner(banner.id, "enabled", v)} />
                  <span className="text-sm font-medium text-ui-fg-base">
                    {banner.imageUrl ? "Banner configurado" : "Banner sin imagen"}
                  </span>
                </div>
                <button onClick={() => removeBanner(banner.id)} title="Eliminar" className="p-1.5 rounded hover:bg-red-50 text-ui-fg-muted hover:text-red-600 transition-colors">
                  <Trash />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <Label size="small">Posición</Label>
                  <select
                    value={banner.afterSection}
                    onChange={(e) => updateBanner(banner.id, "afterSection", e.target.value)}
                    className="mt-1 w-full h-8 rounded-md border border-ui-border-base bg-ui-bg-field px-3 text-sm text-ui-fg-base focus:outline-none focus:ring-1 focus:ring-ui-border-interactive"
                  >
                    {positionOptions.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label size="small">URL de destino (opcional)</Label>
                  <Input size="small" value={banner.href} onChange={(e) => updateBanner(banner.id, "href", e.target.value)} placeholder="/collections/carteras" className="mt-1" />
                </div>
                <div className="col-span-2">
                  <Label size="small" className="mb-1 block">Imagen del banner</Label>
                  <ImageUploader
                    value={banner.imageUrl}
                    onChange={(url) => updateBanner(banner.id, "imageUrl", url)}
                    aspectHint="Recomendado: 1600×400px (proporción 4:1)"
                  />
                </div>
              </div>
            </div>
          </Container>
        ))}
      </div>
    </div>
  )
}
