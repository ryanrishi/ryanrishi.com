import { Metadata } from 'next'

import { FancyH1 } from '@/components/headings'
import PhotoMosaic, { type Photo } from '@/components/photo-mosaic'
import { baseOpenGraph, baseTwitter, ogImage, SITE_URL } from '@/lib/metadata'

const title = 'Music'
const description = 'My music projects and performances.'

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    ...baseOpenGraph,
    title,
    description,
    url: `${SITE_URL}/music`,
    images: [ogImage(title, description)],
  },
  twitter: {
    ...baseTwitter,
    title,
    description,
    images: [ogImage(title, description)],
  },
}

const superBowl50 = 'https://www.scu.edu/news-and-events/press-releases/2016/january-2016/event-honoring-footballs-50th-big-game-being-held-feb-6-at-santa-clara-university.html'

const photos: Photo[] = [
  { src: '/img/music/1.jpg', width: 1200, height: 694, alt: 'Playing marimba on a dark stage', caption: 'Senior Recital' },
  {
    src: '/img/music/3.jpg',
    width: 676,
    height: 1200,
    alt: 'Playing drum set on an outdoor stage at Santa Clara University',
    caption: (
      <>
        College band performing at{' '}
        <a href={superBowl50} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          Super Bowl 50
        </a>
      </>
    ),
  },
  { src: '/img/music/6.jpg', width: 1200, height: 800, alt: 'Smiling behind a drum set with mallets', caption: "Recording for a friend's album in 2016" },
  { src: '/img/music/2.jpg', width: 1200, height: 875, alt: 'Snareline with Vanguard Winter Percussion', caption: 'Vanguard Winter Percussion 2013' },
  { src: '/img/music/4.jpg', width: 798, height: 1200, alt: 'Playing drum set in a suit', caption: "Performing at Angelina's in Redwood City" },
  { src: '/img/music/5.jpg', width: 1200, height: 1200, alt: 'Playing drum set in a recital hall', caption: 'Rehearsing for a college jazz band performance' },
  { src: '/img/music/7.jpg', width: 798, height: 1200, alt: 'Playing drums with a band and a conga player', caption: "Performing at Angelina's in Redwood City" },
  { src: '/img/music/8.jpg', width: 798, height: 1200, alt: 'Standing at a bar holding drumsticks', caption: "Cheesin' before a show" },
]

export default async function Music() {
  const { default: Music } = await import('./music.mdx')

  return (
    <div className="prose dark:prose-invert max-w-none">
      <FancyH1>Music</FancyH1>
      <Music />
      <div className="mt-12">
        <PhotoMosaic photos={photos} />
      </div>
    </div>
  )
}
