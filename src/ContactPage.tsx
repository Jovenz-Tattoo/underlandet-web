import Booking from './sections/Booking'

/**
 * Undersidan Boka (/kontakt/): bokningsformuläret, stegen och kontaktvägarna.
 * Alla "Boka tid"-knappar på sajten leder hit. Meny, sidfot och ljud ligger i Site.tsx.
 */
export default function ContactPage() {
  return (
    <main>
      <Booking />
    </main>
  )
}
