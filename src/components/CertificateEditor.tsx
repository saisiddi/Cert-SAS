"use client"

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { updateCertificate } from '@/lib/actions'
import FieldStylePanel from './FieldStylePanel'
import QrModal from './QrModal'
import PasscodeToggle from './PasscodeToggle'
import { fabric } from 'fabric'

interface CertificateEditorProps {
  certificate?: any
  isNew?: boolean
}

export default function CertificateEditor({
  certificate,
  isNew,
}: CertificateEditorProps) {
  const router = useRouter()
  const supabaseRef = useRef<any>(null)
  const canvasElRef = useRef<HTMLCanvasElement>(null)
  const textFieldRef = useRef<any>(null)
  const imageSizeRef = useRef({ width: 0, height: 0 })

  function getSupabase() {
    if (!supabaseRef.current) {
      supabaseRef.current = createClient()
    }
    return supabaseRef.current
  }
  const [canvas, setCanvas] = useState<any>(null)
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [title, setTitle] = useState(certificate?.title || '')
  const [imagePath, setImagePath] = useState(certificate?.image_path || '')
  const [certId, setCertId] = useState(certificate?.id || '')
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fieldPosRef = useRef({ fieldX: certificate?.field_x ?? 50, fieldY: certificate?.field_y ?? 50 })

  const [fieldConfig, setFieldConfig] = useState({
    fieldX: certificate?.field_x ?? 50,
    fieldY: certificate?.field_y ?? 50,
    fontFamily: certificate?.font_family || 'Helvetica',
    fontSize: certificate?.font_size || 32,
    fontColor: certificate?.font_color || '#000000',
    textAlign: (certificate?.text_align || 'center') as 'left' | 'center' | 'right',
  })

  const [passcodeEnabled, setPasscodeEnabled] = useState(
    certificate?.passcode_protected ?? false
  )

  useEffect(() => {
    const fCanvas = new fabric.Canvas(canvasElRef.current!, {
      width: 800,
      height: 600,
      backgroundColor: '#12121a',
      selection: false,
    })
    setCanvas(fCanvas)

    if (imagePath) {
      const { data: urlData } = getSupabase().storage
        .from('certificate-templates')
        .getPublicUrl(imagePath)
      loadBackgroundImage(fCanvas, urlData.publicUrl)
    }

    fCanvas.on('object:moving', (e: any) => {
      if (e.target === textFieldRef.current) {
        updateFieldPosFromCanvas(fCanvas)
      }
    })

    fCanvas.on('object:modified', (e: any) => {
      if (e.target === textFieldRef.current) {
        updateFieldPosFromCanvas(fCanvas)
      }
    })

    return () => {
      fCanvas.dispose()
    }
  }, [imagePath])

  function updateFieldPosFromCanvas(fCanvas: any) {
    if (!textFieldRef.current || !imageSizeRef.current.width || !imageSizeRef.current.height) return
    const obj = fCanvas.getObjects().find((o: any) => o === textFieldRef.current)
    if (!obj) return
    const fieldX = ((obj.left || 0) / fCanvas.width!) * 100
    const fieldY = ((obj.top || 0) / fCanvas.height!) * 100
    fieldPosRef.current = { fieldX, fieldY }
    setFieldConfig((prev) => ({ ...prev, fieldX, fieldY }))
  }

  function loadBackgroundImage(fCanvas: any, url: string) {
    const imgEl = new Image()
    imgEl.crossOrigin = 'anonymous'
    imgEl.onload = () => {
      const maxW = 800
      const maxH = 600
      const scale = Math.min(maxW / imgEl.width, maxH / imgEl.height, 1)
      const w = imgEl.width * scale
      const h = imgEl.height * scale
      imageSizeRef.current = { width: imgEl.width, height: imgEl.height }
      setImageSize({ width: imgEl.width, height: imgEl.height })
      fCanvas.setWidth(w)
      fCanvas.setHeight(h)

      fabric.Image.fromURL(
        url,
        (img: any) => {
          img.set({ selectable: false, evented: false })
          fCanvas.clear()
          fCanvas.setBackgroundImage(img, fCanvas.renderAll.bind(fCanvas), {
            scaleX: w / imgEl.width,
            scaleY: h / imgEl.height,
          })
          addTextField(fCanvas, w, h)
        },
        { crossOrigin: 'anonymous' }
      )
    }
    imgEl.src = url
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const {
      data: { user },
    } = await getSupabase().auth.getUser()
    if (!user) return

    const ext = file.name.split('.').pop() || 'png'
    const filePath = `${user.id}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await getSupabase().storage
      .from('certificate-templates')
      .upload(filePath, file)

    if (uploadError) {
      setError(uploadError.message)
      return
    }

    setImagePath(filePath)
    const { data: urlData } = getSupabase().storage
      .from('certificate-templates')
      .getPublicUrl(filePath)

    if (canvas) {
      loadBackgroundImage(canvas, urlData.publicUrl)
    }
    setError(null)
  }

  function addTextField(fCanvas: any, cw: number, ch: number) {
    const sf = imageSizeRef.current.width / cw || 1
    const text = new fabric.IText('Recipient Name', {
      left: (fieldConfig.fieldX / 100) * cw,
      top: (fieldConfig.fieldY / 100) * ch,
      fontFamily: fieldConfig.fontFamily,
      fontSize: fieldConfig.fontSize / sf,
      fill: fieldConfig.fontColor,
      textAlign: 'center',
      originX: 'center',
      originY: 'middle',
      editable: false,
    })
    fCanvas.add(text)
    textFieldRef.current = text
    fCanvas.renderAll()
  }

  useEffect(() => {
    if (!canvas || !textFieldRef.current || !imageSizeRef.current.width) return
    const obj = canvas.getObjects().find((o: any) => o === textFieldRef.current)
    if (!obj) return
    const sf = imageSizeRef.current.width / canvas.width!
    obj.set({
      fontFamily: fieldConfig.fontFamily,
      fontSize: fieldConfig.fontSize / sf,
      fill: fieldConfig.fontColor,
      textAlign: fieldConfig.textAlign,
    })
    canvas.renderAll()
  }, [fieldConfig.fontFamily, fieldConfig.fontSize, fieldConfig.fontColor, fieldConfig.textAlign])

  async function saveDraft() {
    setSaving(true)
    setError(null)

    if (!certId && !isNew) {
      setSaving(false)
      return
    }

    if (isNew) {
      const {
        data: { user },
      } = await getSupabase().auth.getUser()
      if (!user) {
        setError('Not authenticated')
        setSaving(false)
        return
      }

      const { data, error: createError } = await (getSupabase() as any)
        .from('certificates')
        .insert({
          owner_id: user.id,
          title,
          image_path: imagePath,
          image_width: imageSize.width || 1200,
          image_height: imageSize.height || 800,
          field_x: fieldPosRef.current.fieldX,
          field_y: fieldPosRef.current.fieldY,
          font_family: fieldConfig.fontFamily,
          font_size: fieldConfig.fontSize,
          font_color: fieldConfig.fontColor,
          text_align: fieldConfig.textAlign,
        })
        .select()
        .single()

      if (createError) {
        setError(createError.message)
        setSaving(false)
        return
      }
      setCertId(data.id)
      router.push(`/dashboard/${data.id}/edit`)
    } else {
      const result = await updateCertificate(certId, {
        title,
        field_x: fieldPosRef.current.fieldX,
        field_y: fieldPosRef.current.fieldY,
        font_family: fieldConfig.fontFamily,
        font_size: fieldConfig.fontSize,
        font_color: fieldConfig.fontColor,
        text_align: fieldConfig.textAlign,
        image_width: imageSize.width || undefined,
        image_height: imageSize.height || undefined,
      })
      if (result.error) setError(result.error)
    }

    setSaving(false)
    router.refresh()
  }

  async function publish() {
    if (!title.trim()) {
      setError('Please enter a title')
      return
    }
    if (!imagePath) {
      setError('Please upload an image')
      return
    }
    if (!textFieldRef.current) {
      setError('Please place the name field on the canvas')
      return
    }

    if (isNew || !certId) {
      await saveDraft()
    }

    setPublishing(true)
    const id = certId
    const result = await updateCertificate(id, {
      status: 'published',
      title,
      field_x: fieldPosRef.current.fieldX,
      field_y: fieldPosRef.current.fieldY,
      font_family: fieldConfig.fontFamily,
      font_size: fieldConfig.fontSize,
      font_color: fieldConfig.fontColor,
      text_align: fieldConfig.textAlign,
    })

    if (result.error) {
      setError(result.error)
      setPublishing(false)
      return
    }

    setShowQr(true)
    setPublishing(false)
    router.refresh()
  }

  const currentCertId = certId || certificate?.id || ''

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b-2 border-neon-border px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="font-mono text-xs text-neon-muted hover:text-white transition-colors"
          >
            ← BACK
          </button>
          <span className="text-lg font-bold tracking-tight text-neon-green">CertSaS</span>
        </div>
        <div className="flex items-center gap-3">
          {isNew ? (
            <label className="neon-btn-secondary text-xs cursor-pointer">
              UPLOAD IMAGE
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
          ) : null}
          <button
            onClick={saveDraft}
            disabled={saving}
            className="neon-btn-secondary text-xs"
          >
            {saving ? 'SAVING...' : 'SAVE DRAFT'}
          </button>
          <button
            onClick={publish}
            disabled={publishing}
            className="neon-btn-primary text-xs"
          >
            {publishing ? 'PUBLISHING...' : 'PUBLISH'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {error && (
          <div className="mb-6 border-2 border-neon-danger/40 bg-neon-danger/5 p-3">
            <span className="font-mono text-sm text-neon-danger">{error}</span>
          </div>
        )}

        <div className="mb-6">
          <label className="neon-label">Certificate Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Hack4Change 2026 Participation"
            className="neon-input max-w-xl"
          />
        </div>

        <div className="flex gap-6 flex-col lg:flex-row">
          <div className="flex-1">
            <div className="neon-card overflow-hidden">
              <canvas ref={canvasElRef} />
            </div>
            {!imagePath && !isNew && certificate?.image_path ? null : null}
          </div>

          <div className="w-full lg:w-72 space-y-4">
            <FieldStylePanel config={fieldConfig} onChange={setFieldConfig} />

            {currentCertId && (
              <PasscodeToggle
                certificateId={currentCertId}
                enabled={passcodeEnabled}
                onToggle={setPasscodeEnabled}
              />
            )}
          </div>
        </div>
      </main>

      {showQr && (
        <QrModal
          certificateId={currentCertId}
          onClose={() => setShowQr(false)}
          passcode={passcodeEnabled ? 'set' : undefined}
        />
      )}
    </div>
  )
}
