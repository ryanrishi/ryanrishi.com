'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Image from 'next/image'
import { type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

export type Photo = {
  src: string
  width: number
  height: number
  alt: string
  caption: ReactNode
}

const MARGIN = 16
const CAPTION_SPACE = 64

function subscribeToResize(onResize: () => void) {
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}

function enlargedWidth({ width, height }: Photo) {
  const maxHeight = Math.min(window.innerHeight * 0.8, window.innerHeight - 2 * MARGIN - CAPTION_SPACE)
  return Math.min(window.innerWidth - 2 * MARGIN, maxHeight * (width / height))
}

type Offset = { x: number, y: number, scale: number }

type Opened = {
  photo: Photo
  from: Offset
}

function offsetFrom(photo: Photo, origin: DOMRect): Offset {
  return {
    x: origin.left + origin.width / 2 - window.innerWidth / 2,
    y: origin.top + origin.height / 2 - (window.innerHeight - CAPTION_SPACE) / 2,
    scale: origin.width / enlargedWidth(photo),
  }
}

export default function PhotoMosaic({ photos }: { photos: Photo[] }) {
  const [opened, setOpened] = useState<Opened | null>(null)
  const [exitTo, setExitTo] = useState<Offset | null>(null)
  const [hiddenSrc, setHiddenSrc] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const triggers = useRef(new Map<string, HTMLButtonElement>())
  const focusAfterClose = useRef<string | null>(null)
  const viewport = useSyncExternalStore(subscribeToResize, () => `${window.innerWidth}x${window.innerHeight}`, () => null)

  useEffect(() => {
    if (!hiddenSrc) {
      return
    }

    const background = [...document.body.children].filter(element => element !== dialogRef.current)

    document.documentElement.style.overflow = 'hidden'
    background.forEach(element => element.setAttribute('inert', ''))

    return () => {
      document.documentElement.style.overflow = ''
      background.forEach(element => element.removeAttribute('inert'))
    }
  }, [hiddenSrc])

  const open = (photo: Photo, trigger: HTMLButtonElement) => {
    setHiddenSrc(photo.src)
    setOpened({ photo, from: offsetFrom(photo, trigger.getBoundingClientRect()) })
  }

  const close = useCallback(() => {
    const trigger = opened && triggers.current.get(opened.photo.src)
    if (opened && trigger) {
      setExitTo(offsetFrom(opened.photo, trigger.getBoundingClientRect()))
    }
    setOpened(null)
  }, [opened])

  useEffect(() => {
    if (!opened) {
      return
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
      }
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [opened, close])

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

      {viewport && createPortal(
        <AnimatePresence custom={exitTo} onExitComplete={restoreTrigger}>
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
                onClick={close}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
              <div className="relative" style={{ width: enlargedWidth(opened.photo), marginBottom: CAPTION_SPACE }}>
                <motion.button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  autoFocus
                  className="block w-full cursor-zoom-out overflow-hidden rounded"
                  initial={opened.from}
                  animate={{ x: 0, y: 0, scale: 1 }}
                  variants={{ exit: (to: Offset | null) => to ?? opened.from }}
                  exit="exit"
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
