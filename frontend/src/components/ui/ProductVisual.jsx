import { useState } from 'react'
import { productImageSrc } from '../../utils/media'

export function ImageFallback({ label = 'MỘC AN', className = '' }) {
  return (
    <div className={`flex h-full w-full items-center justify-center bg-cream ${className}`}>
      <div className="px-6 text-center">
        <p className="font-serif text-5xl text-wood/80">M</p>
        <p className="mt-2 text-[10px] tracking-[0.28em] text-muted uppercase">{label}</p>
      </div>
    </div>
  )
}

export default function ProductVisual({ image, alt = '', className = '', thumb = false }) {
  const src = productImageSrc(image, { thumb })
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <ImageFallback className={className} />
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}

export function OptionalImage({ image, alt = '', className = '' }) {
  const src = productImageSrc(image)
  const [failed, setFailed] = useState(false)
  if (!src || failed) return null
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />
}
