"use client"

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { updateCertificate } from '@/lib/actions'
import { fontStack, loadCertFont, DEFAULT_FONT, DEFAULT_COLOR } from '@/lib/fonts'
import FieldStylePanel from './FieldStylePanel'
import QrModal from './QrModal'
import PasscodeToggle from './PasscodeToggle'
import DeleteButton from '@/app/dashboard/[id]/stats/DeleteButton'
import { fabric } from 'fabric'
import type { Database } from '@/types/supabase'

type CertificateRow = Database['public']['Tables']['certificates']['Row']

interface CertificateEditorProps {
  certificate?: CertificateRow
  isNew?: boolean
}

const MAX_FILE_BYTES = 10 * 1024 * 1024
const ACCEPTED_TYPES = ['image/png', 'image/jpeg']

export default function CertificateEditor({
  certificate,
  isNew = false,
}: CertificateEditorProps) {
  const router = useRouter()
  const supabaseRef = useRef<any>(null)
  const canvasElRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const fabricRef = useRef<any>(null)
  const textFieldRef = useRef<any>(null)
  const templateRef = useRef<{ url: string; width: number; height: number } | null>(null)

  const [certId, setCertId] = useState(certificate?.id || '')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<'draft' | 'published'>(certificate?.status || 'draft')
  const [title, setTitle] = useState(certificate?.title || '')
  const [imagePath, setImagePath] = useState(certificate?.image_path || '')
  const [imageSize, setImageSize] = useState({
    width: certificate?.image_width || 0,
    height: certificate?.image_height || 0,
  })
  const [fieldConfig, setFieldConfig] = useState({
    fontFamily: certificate?.font_family || DEFAULT_FONT,
    fontSize: certificate?.font_size || 48,
    fontColor: certificate?.font_color || DEFAULT_COLOR,
    textAlign: (certificate?.text_align || 'center') as 'left' | 'center' | 'right',
  })
  const fieldPosRef = useRef({
    x: Number(certificate?.field_x ?? 50),
    y: Number(certificate?.field_y ?? 50),
  })
  const fieldConfigRef = useRef(fieldConfig)
  fieldConfigRef.current = fieldConfig

  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [hasField, setHasField] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [passcodeEnabled, setPasscodeEnabled] = useState(
    certificate?.passcode_protected ?? false
  )

  function getSupabase() {
    if (!supabaseRef.current) {
      supabaseRef.current = createClient()
    }
    return supabaseRef.current
  }

  function syncFieldPos(fCanvas: any) {
    const obj = textFieldRef.current
    if (!obj) return
    fieldPosRef.current = {
      x: (obj.left / fCanvas.getWidth()) * 100,
      y: (obj.top / fCanvas.getHeight()) * 100,
    }
  }

  function clampTextField(fCanvas: any) {
    const t = textFieldRef.current
    if (!t) return
    const bw = t.getScaledWidth()
    const bh = t.getScaledHeight()
    const W = fCanvas.getWidth()
    const H = fCanvas.getHeight()
    const anchorOffset = (a: string) => (a === 'left' ? 0 : a === 'center' ? bw / 2 : bw)
    const minX = anchorOffset(t.originX)
    const maxX = W - (bw - anchorOffset(t.originX))
    const newY = Math.min(Math.max(t.top, bh / 2), Math.max(bh / 2, H - bh / 2))
    const newX = Math.min(Math.max(t.left, Math.min(minX, maxX)), Math.max(minX, maxX))
    t.set({ left: newX, top: newY })
  }

  function addTextField(fCanvas: any, w: number, h: number) {
    const tpl = templateRef.current
    const cfg = fieldConfigRef.current
    if (!tpl) return
    const scaleFactor = tpl.width / w
    const text = new fabric.IText('Recipient Name', {
      left: (fieldPosRef.current.x / 100) * w,
      top: (fieldPosRef.current.y / 100) * h,
      originX: cfg.textAlign,
      originY: 'middle',
      textAlign: cfg.textAlign,
      fontFamily: fontStack(cfg.fontFamily),
      fontSize: cfg.fontSize / scaleFactor,
      fill: cfg.fontColor,
      editable: false,
      hasControls: false,
      borderColor: '#e5484d',
      borderScaleFactor: 2,
      lockScalingX: true,
      lockScalingY: true,
      lockRotation: true,
      hoverCursor: 'move',
    })
    fCanvas.add(text)
    textFieldRef.current = text
    loadCertFont(cfg.fontFamily, cfg.fontSize).then(() => {
      text.set({ fontFamily: fontStack(cfg.fontFamily) })
      fabric.util.clearFabricFontCache()
      text.initDimensions?.()
      text.dirty = true
      fCanvas.requestRenderAll()
    })
    setHasField(true)
    fCanvas.setActiveObject(text)
    fCanvas.requestRenderAll()
  }

  const layoutCanvas = useCallback(() => {
    const tpl = templateRef.current
    const wrap = wrapRef.current
    if (!tpl || !wrap || !canvasElRef.current) return

    const availW = Math.max(260, wrap.clientWidth - 4)
    const maxH = 620
    const scale = Math.min(availW / tpl.width, maxH / tpl.height, 1)
    const w = Math.max(1, Math.round(tpl.width * scale))
    const h = Math.max(1, Math.round(tpl.height * scale))

    if (!fabricRef.current) {
      const fCanvas = new fabric.Canvas(canvasElRef.current, {
        width: w,
        height: h,
        backgroundColor: '#f2f1ec',
        selection: false,
        preserveObjectStacking: true,
      })
      fabric.Image.fromURL(
        tpl.url,
        (img: any) => {
          img.set({ selectable: false, evented: false })
          img.scaleToWidth(w)
          fCanvas.setBackgroundImage(img, fCanvas.renderAll.bind(fCanvas))
        },
        { crossOrigin: 'anonymous' }
      )
      addTextField(fCanvas, w, h)
      fCanvas.on('object:moving', (e: any) => {
        if (e.target === textFieldRef.current) {
          clampTextField(fCanvas)
        }
      })
      fCanvas.on('object:modified', (e: any) => {
        if (e.target === textFieldRef.current) {
          syncFieldPos(fCanvas)
        }
      })
      fabricRef.current = fCanvas
    } else {
      const fc = fabricRef.current
      fc.setWidth(w)
      fc.setHeight(h)
      if (fc.backgroundImage) {
        fc.backgroundImage.set({ scaleX: w / tpl.width, scaleY: h / tpl.height })
      }
      const t = textFieldRef.current
      if (t) {
        const scaleFactor = tpl.width / w
        t.set({
          left: (fieldPosRef.current.x / 100) * w,
          top: (fieldPosRef.current.y / 100) * h,
          fontSize: fieldConfigRef.current.fontSize / scaleFactor,
        })
      }
      fc.requestRenderAll()
    }
  }, [])

  // Load the template image and build the canvas whenever the image changes.
  useEffect(() => {
    if (!imagePath) return
    let cancelled = false

    const url = getSupabase()
      .storage.from('certificate-templates')
      .getPublicUrl(imagePath).data.publicUrl

    const imgEl = new Image()
    imgEl.crossOrigin = 'anonymous'
    imgEl.onload = () => {
      if (cancelled) return
      templateRef.current = {
        url,
        width: imgEl.naturalWidth,
        height: imgEl.naturalHeight,
      }
      setImageSize({ width: imgEl.naturalWidth, height: imgEl.naturalHeight })
      layoutCanvas()
    }
    imgEl.src = url

    return () => {
      cancelled = true
      if (fabricRef.current) {
        fabricRef.current.dispose()
        fabricRef.current = null
      }
      textFieldRef.current = null
      setHasField(false)
    }
  }, [imagePath, layoutCanvas])

  // Keep the canvas fitted when the viewport changes.
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => layoutCanvas())
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [imagePath, layoutCanvas])

  // Live style updates on the text field. Anchor semantics (originX) mirror
  // the claim renderer exactly, so what you see is what recipients download.
  useEffect(() => {
    const fc = fabricRef.current
    const t = textFieldRef.current
    const tpl = templateRef.current
    if (!fc || !t || !tpl) return
    const scaleFactor = tpl.width / fc.getWidth()
    const cfg = fieldConfigRef.current

    const prevAnchor = t.originX
    if (prevAnchor !== cfg.textAlign) {
      // Re-anchor around the same anchor point so the text doesn't teleport.
      const bw = t.getScaledWidth()
      const offset = (a: string) => (a === 'left' ? 0 : a === 'center' ? bw / 2 : bw)
      t.set({ left: t.left - (offset(prevAnchor) - offset(cfg.textAlign)) })
    }

    t.set({
      originX: cfg.textAlign,
      textAlign: cfg.textAlign,
      fontFamily: fontStack(cfg.fontFamily),
      fontSize: cfg.fontSize / scaleFactor,
      fill: cfg.fontColor,
    })
    fc.requestRenderAll()
    syncFieldPos(fc)
    // Re-measure and redraw once the web font is actually available.
    loadCertFont(cfg.fontFamily, cfg.fontSize).then(() => {
      t.set({ fontFamily: fontStack(cfg.fontFamily) })
      fabric.util.clearFabricFontCache()
      t.initDimensions?.()
      t.dirty = true
      fc.requestRenderAll()
      syncFieldPos(fc)
    })
  }, [fieldConfig])

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a PNG or JPG image.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Image must be 10MB or smaller.')
      return
    }

    const {
      data: { user },
    } = await getSupabase().auth.getUser()
    if (!user) {
      setError('Not authenticated')
      return
    }

    setUploading(true)
    const ext = file.type === 'image/png' ? 'png' : 'jpg'
    const newPath = `${user.id}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await getSupabase()
      .storage.from('certificate-templates')
      .upload(newPath, file)

    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }

    // Keep storage tidy: the file this replaces is no longer referenced.
    const oldPath = imagePath
    if (oldPath && oldPath !== newPath) {
      if (certId) {
        await updateCertificate(certId, { image_path: newPath })
      }
      await getSupabase().storage.from('certificate-templates').remove([oldPath])
    }

    setImagePath(newPath)
    setUploading(false)
  }

  function validateForPublish(): string | null {
    if (!title.trim()) return 'Please enter a title.'
    if (!imagePath) return 'Please upload a template image first.'
    if (!hasField) return 'The name field has not been placed on the template yet.'
    return null
  }

  async function persistDraft(): Promise<string | null> {
    const invalid = !title.trim()
      ? 'Please enter a title.'
      : !imagePath
        ? 'Please upload a template image first.'
        : null
    if (invalid) {
      setError(invalid)
      return null
    }

    const payload = {
      title: title.trim(),
      image_path: imagePath,
      image_width: imageSize.width || 1200,
      image_height: imageSize.height || 800,
      field_x: fieldPosRef.current.x,
      field_y: fieldPosRef.current.y,
      font_family: fieldConfig.fontFamily,
      font_size: fieldConfig.fontSize,
      font_color: fieldConfig.fontColor,
      text_align: fieldConfig.textAlign,
    }

    if (!certId) {
      const {
        data: { user },
      } = await getSupabase().auth.getUser()
      if (!user) {
        setError('Not authenticated')
        return null
      }
      const { data, error: createError } = await (getSupabase() as any)
        .from('certificates')
        .insert({ owner_id: user.id, ...payload })
        .select()
        .single()

      if (createError || !data) {
        setError(createError?.message || 'Could not save the certificate.')
        return null
      }
      setCertId(data.id)
      if (isNew) {
        window.history.replaceState(null, '', `/dashboard/${data.id}/edit`)
      }
      return data.id as string
    }

    const result = await updateCertificate(certId, payload)
    if (result.error) {
      setError(result.error)
      return null
    }
    return certId
  }

  function flashSaved() {
    setSavedFlash(true)
    setTimeout(() => setSavedFlash(false), 2000)
  }

  async function handleSaveDraft() {
    setError(null)
    setSaving(true)
    const id = await persistDraft()
    setSaving(false)
    if (id) {
      flashSaved()
      router.refresh()
    }
  }

  async function handlePublish() {
    setError(null)
    const invalid = validateForPublish()
    if (invalid) {
      setError(invalid)
      return
    }

    setPublishing(true)
    const id = await persistDraft()
    if (!id) {
      setPublishing(false)
      return
    }
    const result = await updateCertificate(id, { status: 'published' })
    setPublishing(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setStatus('published')
    setShowQr(true)
    router.refresh()
  }

  async function handleUnpublish() {
    if (!certId) return
    setSaving(true)
    const result = await updateCertificate(certId, { status: 'draft' })
    setSaving(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setStatus('draft')
    router.refresh()
  }

  const published = status === 'published'
  const currentCertId = certId || certificate?.id || ''

  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="btn-secondary btn-sm shrink-0"
            >
              ← Back
            </button>
            {published && (
              <span className="badge hidden bg-coal text-brand sm:inline-flex">
                Published — edits go live
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <label htmlFor="template-upload" className="btn-secondary btn-sm cursor-pointer">
              {uploading ? 'UPLOADING…' : 'UPLOAD IMAGE'}
              <input
                ref={fileInputRef}
                id="template-upload"
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  handleFile(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
            <button
              onClick={handleSaveDraft}
              disabled={saving || publishing}
              className="btn-secondary btn-sm"
            >
              {savedFlash ? 'SAVED ✓' : saving ? 'SAVING…' : 'SAVE'}
            </button>
            {published ? (
              <>
                <button
                  onClick={() => setShowQr(true)}
                  className="btn-secondary btn-sm"
                >
                  SHARE
                </button>
                <button
                  onClick={handleUnpublish}
                  disabled={saving}
                  className="btn-danger btn-sm"
                >
                  UNPUBLISH
                </button>
              </>
            ) : (
              <button
                onClick={handlePublish}
                disabled={saving || publishing}
                className="btn-primary btn-sm"
              >
                {publishing ? 'PUBLISHING…' : 'PUBLISH'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {error && (
          <div className="card mb-6 flex items-start justify-between gap-4 border-danger p-3 shadow-brut-xs">
            <span className="font-sans text-sm font-bold text-danger">{error}</span>
            <button
              onClick={() => setError(null)}
              className="font-sans text-xs font-bold text-mute hover:text-ink"
            >
              ×
            </button>
          </div>
        )}

        <div className="mb-6">
          <label htmlFor="cert-title" className="label">
            Certificate Title
          </label>
          <input
            id="cert-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Hack4Change 2026 Participation"
            maxLength={120}
            className="input max-w-xl text-base"
          />
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="min-w-0 flex-1">
            <div
              ref={wrapRef}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOver(false)
                handleFile(e.dataTransfer.files?.[0])
              }}
              className={`card relative overflow-hidden p-2 shadow-brutal transition-shadow ${
                dragOver ? 'border-brand-deep shadow-brutal-lg' : ''
              }`}
            >
              {imagePath ? (
                <div key={imagePath}>
                  <canvas ref={canvasElRef} />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex min-h-[320px] w-full flex-col items-center justify-center gap-4 border-2 border-dashed border-black/40 p-10 text-center transition-colors hover:border-black hover:bg-brand/20 disabled:cursor-wait"
                >
                  <span className="badge bg-sage">Step 1 — click to choose</span>
                  <span className="btn-primary pointer-events-none">
                    {uploading ? 'UPLOADING…' : 'CHOOSE TEMPLATE IMAGE'}
                  </span>
                  <span className="max-w-sm font-sans text-sm font-medium text-mute">
                    Or drag &amp; drop your certificate template here
                    (PNG or JPG, max 10MB).
                  </span>
                </button>
              )}
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-paper/80">
                  <span className="badge animate-pulse bg-brand text-sm">
                    Uploading…
                  </span>
                </div>
              )}
            </div>
            {hasField && (
              <p className="mt-3 text-center font-sans text-xs font-bold text-mute">
                Drag the red-boxed name field to position it — use the panel to style it.
              </p>
            )}
          </div>

          <div className="w-full shrink-0 space-y-4 lg:w-72">
            <FieldStylePanel config={fieldConfig} onChange={setFieldConfig} />

            {currentCertId && (
              <PasscodeToggle
                certificateId={currentCertId}
                enabled={passcodeEnabled}
                onToggle={setPasscodeEnabled}
              />
            )}

            {currentCertId && !published && (
              <DeleteButton certificateId={currentCertId} />
            )}
          </div>
        </div>
      </main>

      {showQr && currentCertId && (
        <QrModal
          certificateId={currentCertId}
          passcodeProtected={passcodeEnabled}
          onClose={() => setShowQr(false)}
        />
      )}
    </div>
  )
}
