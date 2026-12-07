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

export default function LoopingVideo({ light, dark, title, className = '' }: LoopingVideoProps) {
  return (
    <>
      <Video {...light} title={title} className={`${className} dark:hidden`} />
      <Video {...dark} title={title} className={`${className} hidden dark:block`} />
    </>
  )
}

function Video({ src, poster, title, className }: Source & { title: string, className: string }) {
  return (
    <video
      className={className}
      src={src}
      poster={poster}
      title={title}
      autoPlay
      loop
      muted
      playsInline
    />
  )
}
