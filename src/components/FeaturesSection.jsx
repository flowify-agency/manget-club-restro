import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import BlurText from './BlurText'
import MagicRings from './MagicRings'
// import GridScan from './GridScan'
import LightRays from './LightRays'
import LogoLoop from './LogoLoop'

gsap.registerPlugin(ScrollTrigger)

const foodLogos = [
  { src: "/imgs/f-5-food/bibimbub-cooking-food-svgrepo-com.svg", alt: "Bibimbub" },
  // { src: "/imgs/f-5-food/bread-burger-fast-svgrepo-com.svg", alt: "Burger" },
  // { src: "/imgs/f-5-food/cake-dessert-food-svgrepo-com.svg", alt: "Cake" },
  // { src: "/imgs/f-5-food/chicken-christmas-food-svgrepo-com.svg", alt: "Chicken" },
  { src: "/imgs/f-5-food/chow-food-mein-svgrepo-com.svg", alt: "Chow Mein" },
  { src: "/imgs/f-5-food/cooking-food-fried-svgrepo-com.svg", alt: "Fried Food" },
  // { src: "/imgs/f-5-food/corn-dog-food-food-and-restauran-svgrepo-com.svg", alt: "Corn Dog" },
  { src: "/imgs/f-5-food/curry-food-green-svgrepo-com.svg", alt: "Green Curry" },
  { src: "/imgs/f-5-food/curry-food-japan-svgrepo-com.svg", alt: "Japan Curry" },
  { src: "/imgs/f-5-food/egg-breakfast-food-svgrepo-com.svg", alt: "Egg" },
  // { src: "/imgs/f-5-food/fast-fastfood-food-svgrepo-com.svg", alt: "Fast Food" },
  // { src: "/imgs/f-5-food/food-coconut-svgrepo-com.svg", alt: "Coconut" },
  // { src: "/imgs/f-5-food/food-color-beer-95-svgrepo-com.svg", alt: "Beer" },
  // { src: "/imgs/f-5-food/food-color-sushi-svgrepo-com.svg", alt: "Sushi" },
  // { src: "/imgs/f-5-food/food-food-and-restauran-restauran-menu-svgrepo-com (1).svg", alt: "Menu" },
  { src: "/imgs/f-5-food/food-gyoza-japanese-food-svgrepo-com.svg", alt: "Gyoza" },
  // { src: "/imgs/f-5-food/food-japan-japanese-svgrepo-com.svg", alt: "Japanese Food" },
  { src: "/imgs/f-5-food/food-svgrepo-com.svg", alt: "Food" },
  // { src: "/imgs/f-5-food/food-wine-cheese-bread-national-culture-paris-svgrepo-com.svg", alt: "Wine and Cheese" },
  { src: "/imgs/f-5-food/ice-cream-ice-food-svgrepo-com.svg", alt: "Ice Cream" },
];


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
      <div 
        id="feature-1" 
        className="relative z-10 h-screen w-full flex items-center justify-end pointer-events-none"
      >
        {/* Background Image with Opacity */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 pointer-events-none z-0"
          style={{ backgroundImage: "url('/imgs/party.svg')" }}
        />

        {/* Top & Bottom Fade Gradients for smooth merging */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-linear-to-b from-void to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-t from-void to-transparent z-10 pointer-events-none" />

        <div className="relative z-20 w-full max-w-2xl feature-content text-right pr-6 md:pr-24 pointer-events-auto">
          <div style={{ fontFamily: "'Syncopate', sans-serif" }}>
            <BlurText 
              text="PATNA'S CLUB" 
              delay={200} 
              direction="bottom"
              className="mt-6 text-5xl md:text-7xl text-white bitcount-grid-double-heading ml-auto max-w-lg justify-end" 
            />
          </div>
          <BlurText 
            text="Experience the flawless transition from a vibrant daytime lounge to an electrifying nightclub. Our atmosphere adapts to your energy, creating the perfect vibe no matter the hour."
            delay={40}
            direction="bottom"
            className="mt-6 text-lg md:text-xl arimo-700 text-text-secondary font-body ml-auto max-w-lg justify-end"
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
              text="In Heart of Patna" 
              delay={200} 
              direction="bottom"
              className="mt-6 text-5xl md:text-7xl text-white londrina-shadow-regular ml-auto max-w-lg justify-end" 
            />
          </div>
          <BlurText 
            text="Located strategically in the center of the city. Easily accessible, yet feeling like a world away from the everyday hustle. The ultimate destination for those who seek the extraordinary."
            delay={40}
            direction="bottom"
            className="mt-6 text-lg md:text-xl arimo-700 text-text-secondary font-body ml-auto max-w-lg justify-end"
          />
        </div>
      </div>

      {/* Feature 3 */}
      <div 
        id="feature-3" 
        className="relative z-10 h-screen w-full flex items-center justify-end pointer-events-none"
      >
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 pointer-events-none z-0"
          style={{ backgroundImage: "url('/imgs/aes.svg')" }}
        />

        {/* Top & Bottom Fade Gradients for smooth merging */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-linear-to-b from-void to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-t from-void to-transparent z-10 pointer-events-none" />

        <div className="relative z-20 w-full max-w-2xl feature-content text-right pr-6 md:pr-24 pointer-events-auto">
          <div>
            <BlurText 
              text="AESTHETIC DINING" 
              delay={200} 
              direction="bottom"
              className="text-5xl  text-white md:text-7xl font-medium pixelify-sans-regular  uppercase tracking-tighter m-0 " 
            />
          </div>
          <BlurText 
            text="Step into a world where taste meets artistry. Our chefs curate exquisite dishes inspired by global cuisines, elevated with a modern touch — delivering an unforgettable dining journey, every single time."
            delay={40}
            direction="bottom"
            className="mt-6 text-lg justify-start md:text-xl text-text-secondary arimo-700 ml-auto max-w-lg "
          />
        </div>
      </div>

      {/* Feature 4: Decision */}
      <div 
        id="feature-4" 
        className="relative z-10 h-screen w-full flex items-center justify-center pointer-events-none"
      >
        {/* <div className="absolute inset-0 z-0 pointer-events-auto">
          <GridScan
            sensitivity={0.55}
            lineThickness={1}
            linesColor="#2F293A"
            gridScale={0.1}
            scanColor="#FF9FFC"
            scanOpacity={0.4}
            enablePost
            bloomIntensity={0.6}
            chromaticAberration={0.002}
            noiseIntensity={0.01}
          />
        </div> */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <LightRays
            raysOrigin="bottom-center"
            raysColor="#ffffff"
            raysSpeed={1.5}
            lightSpread={0.8}
            rayLength={1.2}
            followMouse={true}
            mouseInfluence={1.0}
            noiseAmount={0.1}
            distortion={1.0}
          />
        </div>
        <div className="flex flex-col items-center gap-16 pointer-events-auto z-20">
          <BlurText 
            text="WHAT ARE YOU INTERESTED IN !" 
            delay={100} 
            direction="bottom"
            className="text-3xl md:text-5xl text-white font-medium  arimo-700  ns-regular uppercase tracking-widest text-center" 
          />
          <div className="flex flex-col md:flex-row gap-12 md:gap-32">
            <button 
            className="text-5xl md:text-7xl font-black text-white hover:text-gold-gradient hover:scale-110 transition-all duration-300 pixelify-sans-regular drop-shadow-xl"
            onMouseEnter={() => {
              window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 20 } }));
              // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: -250 } }));
            }}
            onMouseLeave={() => {
              window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 0.5 } }));
              // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: 0 } }));
            }}
          >
            DINING
          </button>
          <button 
            className="text-5xl md:text-7xl font-black text-white hover:text-neon-gradient hover:scale-110 transition-all  bitcount-grid-double-heading duration-300 pixelify-sans-regular drop-shadow-xl"
            onMouseEnter={() => {
              window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 20 } }));
              // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: 250 } }));
            }}
            onMouseLeave={() => {
              window.dispatchEvent(new CustomEvent('magnet-speed', { detail: { speed: 0.5 } }));
              // window.dispatchEvent(new CustomEvent('magnet-offset', { detail: { x: 0 } }));
            }}
          >
            CLUB
          </button>
          </div>
        </div>
        <div className="absolute bottom-8 left-0 w-full z-30 pointer-events-auto overflow-hidden text-white" style={{ height: '80px' }}>
          <LogoLoop
            logos={foodLogos}
            speed={120}
            direction="left"
            logoHeight={48}
            gap={60}
            hoverSpeed={0}
            scaleOnHover
            fadeOut
            fadeOutColor="#000000"
          />
        </div>
      </div>
    </section>
  )
}
