import { useState, useCallback, useRef, useEffect } from 'react'
import Cropper from 'react-easy-crop'
import Modal from './Modal'
import Button from './Button'
import 'react-easy-crop/react-easy-crop.css'

export default function ImageCropperModal({
  isOpen,
  onClose,
  onSave,
  imageUrl,
  aspectRatio = 1.4,
  initialCrop = { x: 0, y: 0 },
  initialZoom = 1,
  title = 'Adjust Image Position',
}) {
  const [crop, setCrop] = useState(initialCrop)
  const [zoom, setZoom] = useState(initialZoom)
  const cropRef = useRef(null)

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    cropRef.current = { area: croppedArea, pixels: croppedAreaPixels }
  }, [])

  useEffect(() => {
    if (isOpen) {
      setCrop(initialCrop)
      setZoom(initialZoom)
      cropRef.current = null
    }
  }, [isOpen, initialCrop, initialZoom])

  async function handleSave() {
    const saved = cropRef.current
    if (!saved) {
      onSave({ crop, zoom, objectPosition: '50% 50%' })
      onClose()
      return
    }

    // Prefer pixel-accurate center if available
    if (saved.pixels && finalImageUrl) {
      const createImage = url =>
        new Promise((resolve, reject) => {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => resolve(img)
          img.onerror = e => reject(e)
          img.src = url
        })
      try {
        const img = await createImage(finalImageUrl)
        const px = saved.pixels
        const centerX = Math.round(((px.x + px.width / 2) / img.naturalWidth) * 100)
        const centerY = Math.round(((px.y + px.height / 2) / img.naturalHeight) * 100)
        const objPos = `${Math.max(0, Math.min(100, centerX))}% ${Math.max(0, Math.min(100, centerY))}%`
        onSave({ crop, zoom, objectPosition: objPos })
        onClose()
        return
      } catch (err) {
        // fallback to percent-area below
      }
    }

    // fallback: use percent-area values
    const area = saved.area || { x: 50, y: 50, width: 0, height: 0 }
    const cx = Math.round((area.x || 0) + (area.width || 0) / 2)
    const cy = Math.round((area.y || 0) + (area.height || 0) / 2)
    const objPos = `${Math.max(0, Math.min(100, cx))}% ${Math.max(0, Math.min(100, cy))}%`
    onSave({ crop, zoom, objectPosition: objPos })
    onClose()
  }

  // Resolve relative URLs against the API base, not the frontend origin
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
  const finalImageUrl = imageUrl
    ? (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')
        ? imageUrl
        : `${apiBase}${imageUrl}`)
    : ''

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        <div
          className="relative overflow-hidden rounded-xl border-2 border-primary-300 bg-black/5 w-full"
          style={{ maxHeight: 480, height: 320 }}
        >
          {finalImageUrl ? (
            <Cropper
              image={finalImageUrl}
              crop={crop}
              zoom={zoom}
              aspect={aspectRatio}
              objectFit="cover"
              crossOrigin="anonymous"
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              restrictPosition
            />
          ) : (
            <div className="h-40 flex items-center justify-center text-sm text-gray-500">No image available</div>
          )}
        </div>

        <div className="flex items-center gap-3 px-1">
          <span className="text-xs text-stone-500 font-medium">1×</span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="accent-primary-500 flex-1"
          />
          <span className="text-xs text-stone-500 font-medium">3×</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-stone-400">
            X: {crop.x}% Y: {crop.y}%
          </span>
          <button
            type="button"
            onClick={() => {
              setCrop(initialCrop)
              setZoom(initialZoom)
            }}
            className="text-xs text-primary-600 hover:text-primary-700 underline underline-offset-2"
          >
            Reset
          </button>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Position
          </Button>
        </div>
      </div>
    </Modal>
  )
}
