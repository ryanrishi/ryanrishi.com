'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Image from 'next/image'
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

export type Photo = {
  src: string
  width: number
  height: number
  alt: string
  caption: ReactNode
}

type Opened = {
  photo: Photo
  origin: DOMRect
}

function enlargedWidth({ width, height }: Photo) {
  return Math.min(window.innerWidth - 32, window.innerHeight * 0.8 * (width / height))
}

function fromOrigin({ photo, origin }: Opened) {
  return {
    x: origin.left + origin.width / 2 - window.innerWidth / 2,
    y: origin.top + origin.height / 2 - window.innerHeight / 2,
    scale: origin.width / enlargedWidth(photo),
  }
}

export default function PhotoMosaic({ photos }: { photos: Photo[] }) {
  const [opened, setOpened] = useState<Opened | null>(null)
  const [hiddenSrc, setHiddenSrc] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const triggers = useRef(new Map<string, HTMLButtonElement>())
  const focusAfterClose = useRef<string | null>(null)
  const isClient = useSyncExternalStore(() => () => {}, () => true, () => false)

  useEffect(() => {
    if (!opened) {
      return
    }

    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpened(null)
      }
    }

    const background = [...document.body.children].filter(element => element !== dialogRef.current)

    document.addEventListener('keydown', close)
    document.documentElement.style.overflow = 'hidden'
    background.forEach(element => element.setAttribute('inert', ''))

    return () => {
      document.removeEventListener('keydown', close)
      document.documentElement.style.overflow = ''
      background.forEach(element => element.removeAttribute('inert'))
    }
  }, [opened])

  const open = (photo: Photo, trigger: HTMLButtonElement) => {
    setHiddenSrc(photo.src)
    setOpened({ photo, origin: trigger.getBoundingClientRect() })
  }

  useEffect(() => {
    if (hiddenSrc === null && focusAfterClose.current) {
      triggers.current.get(focusAfterClose.current)?.focus({ preventScroll: true })
      focusAfterClose.current = null
    }
  }, [hiddenSrc])

  const restoreTrigger = () => {
    focusAfterClose.current = hiddenSrc
    setHiddenSrc(null)
  }

  return (
    <>
      <div className="not-prose columns-2 gap-2 sm:columns-3">
        {photos.map((photo) => {
          const { src, width, height, alt, caption } = photo

          return (
            <figure key={src} className="group relative mb-2 break-inside-avoid overflow-hidden rounded">
              <button
                type="button"
                ref={(element) => {
                  if (element) {
                    triggers.current.set(src, element)
                  }
                }}
                onClick={event => open(photo, event.currentTarget)}
                className={`block w-full cursor-zoom-in ${hiddenSrc === src ? 'invisible' : ''}`}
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
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pt-16 pb-3 font-mono text-xs text-white opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-focus-within:[&_a]:pointer-events-auto group-hover:opacity-100 group-hover:[&_a]:pointer-events-auto">
                {caption}
              </figcaption>
            </figure>
          )
        })}
      </div>

      {isClient && createPortal(
        <AnimatePresence onExitComplete={restoreTrigger}>
          {opened && (
            <motion.div
              ref={dialogRef}
              key={opened.photo.src}
              role="dialog"
              aria-modal="true"
              aria-label={opened.photo.alt}
              className="not-prose fixed inset-0 z-50 flex items-center justify-center"
            >
              <motion.div
                className="absolute inset-0 cursor-zoom-out bg-black/85"
                onClick={() => setOpened(null)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <div className="relative" style={{ width: enlargedWidth(opened.photo) }}>
                <motion.button
                  type="button"
                  onClick={() => setOpened(null)}
                  aria-label="Close"
                  autoFocus
                  className="block w-full cursor-zoom-out overflow-hidden rounded"
                  initial={fromOrigin(opened)}
                  animate={{ x: 0, y: 0, scale: 1 }}
                  exit={fromOrigin(opened)}
                  transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                >
                  <Image
                    src={opened.photo.src}
                    width={opened.photo.width}
                    height={opened.photo.height}
                    alt={opened.photo.alt}
                    sizes="100vw"
                    className="h-auto w-full"
                  />
                </motion.button>
                <motion.p
                  className="absolute inset-x-0 top-full mt-4 text-center font-mono text-sm text-white"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {opened.photo.caption}
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
