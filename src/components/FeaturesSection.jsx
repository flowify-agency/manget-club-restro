import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function FeaturesSection() {
  const containerRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate the text contents as they come into view
      const features = gsap.utils.toArray('.feature-content')
      
      features.forEach((feature, i) => {
        gsap.fromTo(
          feature,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            scrollTrigger: {
              trigger: feature,
              start: 'top 80%',
              end: 'center center',
              scrub: 1,
            },
          }
        )
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="features-section" ref={containerRef} className="relative w-full bg-void">
      {/* Feature 1 */}
      <div id="feature-1" className="h-screen w-full flex items-center justify-end px-10 md:px-24">
        <div className="w-full max-w-2xl feature-content text-right">
          <h2 className="text-5xl md:text-7xl font-black text-gold-gradient uppercase tracking-tighter" style={{ fontFamily: "'Syncopate', sans-serif" }}>
            Day & Night Mood
          </h2>
          <p className="mt-6 text-lg md:text-xl text-text-secondary font-body ml-auto max-w-lg">
            Experience the flawless transition from a vibrant daytime lounge to an electrifying nightclub. Our atmosphere adapts to your energy, creating the perfect vibe no matter the hour.
          </p>
        </div>
      </div>
      
      {/* Feature 2 */}
      <div id="feature-2" className="h-screen w-full flex items-center justify-start px-10 md:px-24">
        <div className="w-full max-w-2xl feature-content text-left">
          <h2 className="text-5xl md:text-7xl font-black text-purple-gradient uppercase tracking-tighter" style={{ fontFamily: "'Syncopate', sans-serif" }}>
            Heart of Patna
          </h2>
          <p className="mt-6 text-lg md:text-xl text-text-secondary font-body mr-auto max-w-lg">
            Located strategically in the center of the city. Easily accessible, yet feeling like a world away from the everyday hustle. The ultimate destination for those who seek the extraordinary.
          </p>
        </div>
      </div>

      {/* Feature 3 */}
      <div id="feature-3" className="h-screen w-full flex items-center justify-end px-10 md:px-24">
        <div className="w-full max-w-2xl feature-content text-right">
          <h2 className="text-5xl md:text-7xl font-black text-gold-gradient uppercase tracking-tighter" style={{ fontFamily: "'Syncopate', sans-serif" }}>
            Perfect for Parties
          </h2>
          <p className="mt-6 text-lg md:text-xl text-text-secondary font-body ml-auto max-w-lg">
            Host your unforgettable moments with us. From corporate events to wild birthdays, our space is meticulously designed for celebration. Let us make your special night legendary.
          </p>
        </div>
      </div>
    </section>
  )
}
