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
      backgroundColor: '#f3f4f6',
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

    return () => {
      fCanvas.dispose()
    }
  }, [imagePath])

  function updateFieldPosFromCanvas(fCanvas: any) {
    if (!textFieldRef.current || !imageSize.width || !imageSize.height) return
    const obj = fCanvas.getObjects().find((o: any) => o === textFieldRef.current)
    if (!obj) return
    setFieldConfig((prev) => ({
      ...prev,
      fieldX: ((obj.left || 0) / fCanvas.width!) * 100,
      fieldY: ((obj.top || 0) / fCanvas.height!) * 100,
    }))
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
          field_x: fieldConfig.fieldX,
          field_y: fieldConfig.fieldY,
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
        field_x: fieldConfig.fieldX,
        field_y: fieldConfig.fieldY,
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
      field_x: fieldConfig.fieldX,
      field_y: fieldConfig.fieldY,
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
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isNew ? 'New Certificate' : 'Edit Certificate'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {isNew ? (
            <label className="cursor-pointer rounded-md bg-white px-4 py-2 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50">
              Upload Image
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
            className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save draft'}
          </button>
          <button
            onClick={publish}
            disabled={publishing}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {publishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="flex gap-6">
        <div className="flex-1">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Certificate Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Hack4Change 2026 Participation"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
            <canvas ref={canvasElRef} />
          </div>

          {!imagePath && !isNew && certificate?.image_path ? null : null}
        </div>

        <div className="w-72">
          <FieldStylePanel config={fieldConfig} onChange={setFieldConfig} />

          {currentCertId && (
            <div className="mt-4">
              <PasscodeToggle
                certificateId={currentCertId}
                enabled={passcodeEnabled}
                onToggle={setPasscodeEnabled}
              />
            </div>
          )}
        </div>
      </div>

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
