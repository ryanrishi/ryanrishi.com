'use client'

import Image from 'next/image'
import { type ReactNode, useState } from 'react'

export type Photo = {
  src: string
  width: number
  height: number
  alt: string
  caption: ReactNode
}

export default function PhotoMosaic({ photos }: { photos: Photo[] }) {
  const [openSrc, setOpenSrc] = useState<string | null>(null)

  return (
    <div className="not-prose columns-2 gap-2 sm:columns-3">
      {photos.map(({ src, width, height, alt, caption }) => {
        const open = openSrc === src

        return (
          <figure key={src} className="group relative mb-2 break-inside-avoid overflow-hidden rounded">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenSrc(open ? null : src)}
              className="block w-full cursor-default"
            >
              <Image
                src={src}
                width={width}
                height={height}
                alt={alt}
                sizes="(min-width: 640px) 33vw, 50vw"
                className="w-full"
              />
            </button>
            <figcaption
              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pt-16 pb-3 font-mono text-xs text-white transition-opacity duration-200 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            >
              {caption}
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}
