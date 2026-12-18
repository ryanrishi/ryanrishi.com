'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Image from 'next/image'
import { type ReactNode, useEffect, useState } from 'react'

export type Photo = {
  src: string
  width: number
  height: number
  alt: string
  caption: ReactNode
}

export default function PhotoMosaic({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<Photo | null>(null)

  useEffect(() => {
    if (!selected) {
      return
    }

    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null)
      }
    }

    document.addEventListener('keydown', close)
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', close)
      document.documentElement.style.overflow = ''
    }
  }, [selected])

  return (
    <>
      <div className="not-prose columns-2 gap-2 sm:columns-3">
        {photos.map((photo) => {
          const { src, width, height, alt, caption } = photo

          return (
            <figure key={src} className="group relative mb-2 break-inside-avoid overflow-hidden rounded">
              {selected?.src === src
                ? <div style={{ aspectRatio: `${width} / ${height}` }} />
                : (
                    <motion.button
                      type="button"
                      layoutId={src}
                      onClick={() => setSelected(photo)}
                      className="block w-full cursor-zoom-in"
                      style={{ borderRadius: 4 }}
                    >
                      <Image
                        src={src}
                        width={width}
                        height={height}
                        alt={alt}
                        sizes="(min-width: 640px) 33vw, 50vw"
                        className="w-full"
                      />
                    </motion.button>
                  )}
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pt-16 pb-3 font-mono text-xs text-white opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-focus-within:[&_a]:pointer-events-auto group-hover:opacity-100 group-hover:[&_a]:pointer-events-auto">
                {caption}
              </figcaption>
            </figure>
          )
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.src}
            role="dialog"
            aria-modal="true"
            aria-label={selected.alt}
            className="not-prose fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4"
          >
            <motion.div
              className="absolute inset-0 cursor-zoom-out bg-black/85"
              onClick={() => setSelected(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.button
              type="button"
              layoutId={selected.src}
              onClick={() => setSelected(null)}
              aria-label="Close"
              autoFocus
              className="relative cursor-zoom-out overflow-hidden"
              style={{ borderRadius: 4 }}
            >
              <Image
                src={selected.src}
                width={selected.width}
                height={selected.height}
                alt={selected.alt}
                sizes="100vw"
                className="h-auto"
                style={{ width: `min(100vw - 2rem, 80vh * ${selected.width / selected.height})` }}
              />
            </motion.button>
            <motion.p
              className="relative text-center font-mono text-sm text-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {selected.caption}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
