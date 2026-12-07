'use client'

import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

interface Source {
  src: string
  poster: string
}

interface LoopingVideoProps {
  light: Source
  dark: Source
  title: string
  className?: string
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

const subscribeToNothing = () => () => {}

export default function LoopingVideo({ light, dark, title, className = '' }: LoopingVideoProps) {
  const { resolvedTheme } = useTheme()
  const mounted = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  )

  const source = mounted ? (resolvedTheme === 'dark' ? dark : light) : undefined

  return (
    <video
      key={source?.src}
      className={className}
      src={source?.src}
      poster={source?.poster}
      title={title}
      autoPlay={!reducedMotion}
      loop
      muted
      playsInline
    />
  )
}
