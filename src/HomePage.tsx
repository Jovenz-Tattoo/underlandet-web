import { useScrollBoost } from './hooks'
import Hero from './sections/Hero'
import Intro from './sections/Intro'
import Instagram from './sections/Instagram'
import Artist from './sections/Artist'
import Studio from './sections/Studio'
import Faq from './sections/Faq'
import IdeaCta from './sections/IdeaCta'

/** Startsidan. Meny, sidfot och ljud ligger i Site.tsx. */
export default function HomePage() {
  useScrollBoost('.marquee__row')

  return (
    <main>
      <Hero />
      <Intro />
      <Instagram />
      <Artist />
      <Studio />
      <Faq />
      <IdeaCta />
    </main>
  )
}
