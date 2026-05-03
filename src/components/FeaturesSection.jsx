import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import BlurText from './BlurText'
import MagicRings from './MagicRings'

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
      {/* Interactive Magic Rings Background */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <div className="sticky top-0 h-screen w-full">
          <MagicRings
            color="#D72638"
            colorTwo="#9B59F0"
            ringCount={7}
            speed={0.5}
            attenuation={15}
            lineThickness={3}
            baseRadius={0.3}
            radiusStep={0.12}
            scaleRate={0.08}
            opacity={0.6}
            followMouse={true}
            mouseInfluence={0.5}
            hoverScale={1.3}
          />
        </div>
      </div>
      {/* Feature 1 */}
      <div id="feature-1" className="relative z-10 h-screen w-full flex items-center justify-end pointer-events-none">
        <div className="w-full max-w-2xl feature-content text-right pr-6 md:pr-24 pointer-events-auto">
          <div style={{ fontFamily: "'Syncopate', sans-serif" }}>
            <BlurText 
              text="Day & Night Mood" 
              delay={100} 
              direction="bottom"
              className="text-5xl md:text-7xl font-black text-gold-gradient uppercase tracking-tighter m-0 justify-end" 
            />
          </div>
          <BlurText 
            text="Experience the flawless transition from a vibrant daytime lounge to an electrifying nightclub. Our atmosphere adapts to your energy, creating the perfect vibe no matter the hour."
            delay={30}
            direction="bottom"
            className="mt-6 text-lg md:text-xl text-text-secondary font-body ml-auto max-w-lg justify-end"
          />
        </div>
      </div>
      
      {/* Feature 2 */}
      <div 
        id="feature-2" 
        className="relative z-10 h-screen w-full flex items-center justify-start bg-cover bg-center bg-no-repeat pointer-events-auto"
        style={{ backgroundImage: "url('/imgs/dark-map-boring-rd.png')" }}
      >
        {/* Top & Bottom Fade Gradients for smooth merging */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-linear-to-b from-void to-transparent z-0" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-t from-void to-transparent z-0" />

        <div className="relative z-10 w-full max-w-2xl feature-content text-left pl-6 md:pl-24">
          <div style={{ fontFamily: "'Syncopate', sans-serif" }}>
            <BlurText 
              text="Heart of Patna" 
              delay={100} 
              direction="bottom"
              className="text-5xl md:text-7xl font-black text-purple-gradient uppercase tracking-tighter m-0 justify-start" 
            />
          </div>
          <BlurText 
            text="Located strategically in the center of the city. Easily accessible, yet feeling like a world away from the everyday hustle. The ultimate destination for those who seek the extraordinary."
            delay={30}
            direction="bottom"
            className="mt-6 text-lg md:text-xl text-text-secondary font-body mr-auto max-w-lg justify-start"
          />
        </div>
      </div>

      {/* Feature 3 */}
      <div id="feature-3" className="relative z-10 h-screen w-full flex items-center justify-end pointer-events-none">
        <div className="w-full max-w-2xl feature-content text-right pr-6 md:pr-24 pointer-events-auto">
          <div style={{ fontFamily: "'Syncopate', sans-serif" }}>
            <BlurText 
              text="Perfect for Parties" 
              delay={100} 
              direction="bottom"
              className="text-5xl md:text-7xl font-black text-gold-gradient uppercase tracking-tighter m-0 justify-end" 
            />
          </div>
          <BlurText 
            text="Host your unforgettable moments with us. From corporate events to wild birthdays, our space is meticulously designed for celebration. Let us make your special night legendary."
            delay={30}
            direction="bottom"
            className="mt-6 text-lg md:text-xl text-text-secondary font-body ml-auto max-w-lg justify-end text-right"
          />
        </div>
      </div>
    </section>
  )
}
