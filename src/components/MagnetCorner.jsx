import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Environment, Preload } from '@react-three/drei'
import * as THREE from 'three'
import { Suspense } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function MagnetModel({ scrollProgressRef }) {
  const meshRef = useRef()
  const { scene } = useGLTF('/magnet_model.glb')

  const clonedScene = useMemo(() => {
    const clone = scene.clone()
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone()
      }
    })
    return clone
  }, [scene])

  useFrame((state, delta) => {
    if (!meshRef.current) return
    const progress = scrollProgressRef.current
    meshRef.current.rotation.y += delta * 0.5
    meshRef.current.rotation.x = Math.sin(progress * Math.PI * 2) * 0.4
    meshRef.current.rotation.z = Math.cos(progress * Math.PI) * 0.2
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.05
  })

  return (
    <group ref={meshRef} scale={0.7}>
      <primitive object={clonedScene} />
    </group>
  )
}

useGLTF.preload('/magnet_model.glb')

/**
 * Syncs the Three.js renderer size with the parent container
 * INSIDE the render loop — resize and redraw happen in the
 * same frame, so there's never a blank/flicker frame.
 */
function SyncCanvasSize() {
  const { gl, camera } = useThree()
  const lastW = useRef(0)
  const lastH = useRef(0)

  useFrame(() => {
    const parent = gl.domElement.parentElement
    if (!parent) return

    const w = parent.clientWidth
    const h = parent.clientHeight

    // Only resize when dimensions actually changed
    if (w > 0 && h > 0 && (w !== lastW.current || h !== lastH.current)) {
      lastW.current = w
      lastH.current = h
      gl.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
  })

  return null
}

export default function MagnetCorner() {
  const containerRef = useRef(null)
  const ringRef = useRef(null)
  const scrollProgressRef = useRef(0)

  useEffect(() => {
    const el = containerRef.current
    const ring = ringRef.current
    if (!el || !ring) return

    const ctx = gsap.context(() => {
      gsap.set(el, { width: 80, height: 80, x: 0, y: 0 })
      gsap.set(ring, { opacity: 1 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#what-is-magnet',
          start: 'top bottom',
          end: 'center center',
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress
          },
        },
      })

      tl.to(el, {
        width: 500,
        height: 500,
        x: () => window.innerWidth / 2 - 250 - 16,
        y: () => window.innerHeight / 2 - 250 - 16,
        ease: 'none',
        duration: 1,
      }, 0)

      tl.to(ring, { opacity: 0, ease: 'none', duration: 0.5 }, 0)

      // --- Features Section Timeline ---
      // Container is 300vh. Starts when top of features-section hits bottom of viewport.
      // Ends when bottom of features-section hits bottom of viewport.
      // Total scroll distance is 300vh, perfectly split into 3 x 100vh chunks.
      const featuresTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#features-section',
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // Add to progress so the 3D rotation continues seamlessly
            scrollProgressRef.current = 1 + self.progress * 3
          },
        },
      })

      // Chunk 1: Feature 1 (Day/Night) -> Magnet moves Left
      // Model goes to 25% of screen width
      featuresTl.to(el, {
        x: () => window.innerWidth * 0.25 - 250 - 16, // 250 is half width, 16 is initial left offset
        ease: 'power1.inOut',
        duration: 1,
      })

      // Chunk 2: Feature 2 (Heart of Patna) -> Magnet moves Right
      // Model goes to 75% of screen width
      featuresTl.to(el, {
        x: () => window.innerWidth * 0.75 - 250 - 16,
        ease: 'power1.inOut',
        duration: 1,
      })

      // Chunk 3: Feature 3 (Parties) -> Magnet moves Left
      // Model goes back to 25% of screen width
      featuresTl.to(el, {
        x: () => window.innerWidth * 0.25 - 250 - 16,
        ease: 'power1.inOut',
        duration: 1,
      })
    })

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={containerRef}
      className="fixed z-50"
      style={{
        top: '1rem',
        left: '1rem',
        width: 80,
        height: 80,
        willChange: 'transform, width, height',
        pointerEvents: 'none',
        overflow: 'hidden',
        borderRadius: '50%',
      }}
    >
      <div
        ref={ringRef}
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(215,38,56,0.08) 0%, rgba(5,5,5,0.9) 70%)',
          border: '1px solid rgba(215,38,56,0.15)',
        }}
      />

      <Canvas
        camera={{ position: [0, 0, 3.5], fov: 40 }}
        dpr={[1, Math.min(window.devicePixelRatio, 2)]}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        style={{ background: 'transparent' }}
        resize={{ scroll: false, debounce: { scroll: 0, resize: 0 } }}
      >
        <SyncCanvasSize />
        <ambientLight intensity={0.5} />
        <pointLight position={[3, 3, 3]} intensity={2} color="#D72638" />
        <pointLight position={[-2, -2, 2]} intensity={1} color="#9B59F0" />
        <Suspense fallback={null}>
          <MagnetModel scrollProgressRef={scrollProgressRef} />
          <Environment preset="city" />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  )
}
