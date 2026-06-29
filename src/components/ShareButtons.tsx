'use client'

import { useEffect, useState } from 'react'

export default function ShareButtons() {
  const [url, setUrl] = useState('')

  useEffect(() => {
    setUrl(window.location.href)
  }, [])

  const encoded = encodeURIComponent(url)

  return (
    <div className="share-buttons" style={{ marginBottom: '24px' }}>
      <a
        href={`https://twitter.com/share?url=${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="X でシェア"
      >
        𝕏
      </a>
      <a
        href={`https://www.facebook.com/share.php?u=${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook でシェア"
      >
        f
      </a>
      <a
        href={`https://social-plugins.line.me/lineit/share?url=${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LINE でシェア"
      >
        L
      </a>
    </div>
  )
}
