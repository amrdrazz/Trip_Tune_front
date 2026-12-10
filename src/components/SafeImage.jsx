import { useState } from 'react'

// Shows a placeholder instead of a broken image box when the URL is missing or fails to load.
function SafeImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} min-h-40 flex items-center justify-center bg-gradient-to-br from-amber-200 to-amber-500 text-amber-900 font-bold text-center p-4`}
      >
        {alt}
      </div>
    )
  }

  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={className} />
}

export default SafeImage
