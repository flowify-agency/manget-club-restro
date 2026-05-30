'use client';

import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, Environment, Preload } from '@react-three/drei';
import * as THREE from 'three';
import { Suspense } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function MagnetModel({ scrollProgressRef }) {
  const meshRef = useRef();
  const { scene } = useGLTF('/magnet_model.glb');
  const targetSpeedRef = useRef(0.5);
  const currentSpeedRef = useRef(0.5);

  useEffect(() => {
    const handleSpeed = (e) => {
      targetSpeedRef.current = e.detail.speed;
    };
    window.addEventListener('magnet-speed', handleSpeed);
    return () => window.removeEventListener('magnet-speed', handleSpeed);
  }, []);

  const clonedScene = useMemo(() => {
    const clone = scene.clone();
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone();
      }
    });
    return clone;
  }, [scene]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const progress = scrollProgressRef.current;
    
    currentSpeedRef.current += (targetSpeedRef.current - currentSpeedRef.current) * 0.1;
    
    meshRef.current.rotation.y += delta * currentSpeedRef.current;
    meshRef.current.rotation.x = Math.sin(progress * Math.PI * 2) * 0.4;
    meshRef.current.rotation.z = Math.cos(progress * Math.PI) * 0.2;
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.05;
  });

  return (
    <group ref={meshRef} scale={0.7}>
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload('/magnet_model.glb');

/**
 * Syncs the Three.js renderer size with the parent container
 * INSIDE the render loop — resize and redraw happen in the
 * same frame, so there's never a blank/flicker frame.
 */
function SyncCanvasSize() {
  const { gl, camera } = useThree();
  const lastW = useRef(0);
  const lastH = useRef(0);

  useFrame(() => {
    const parent = gl.domElement.parentElement;
    if (!parent) return;

    const w = parent.clientWidth;
    const h = parent.clientHeight;

    // Only resize when dimensions actually changed
    if (w > 0 && h > 0 && (w !== lastW.current || h !== lastH.current)) {
      lastW.current = w;
      lastH.current = h;
      gl.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

export default function MagnetCorner() {
  const containerRef = useRef(null);
  const ringRef = useRef(null);
  const hoverMoverRef = useRef(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const handleOffset = (e) => {
      if (hoverMoverRef.current) {
        gsap.to(hoverMoverRef.current, {
          x: e.detail.x || 0,
          duration: 0.6,
          ease: 'power3.out'
        });
      }
    };
    window.addEventListener('magnet-offset', handleOffset);
    return () => window.removeEventListener('magnet-offset', handleOffset);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const ring = ringRef.current;
    if (!el || !ring) return;

    let ctx;

    const initScrollTriggers = () => {
      const whatIsMagnet = document.querySelector('#what-is-magnet');
      const featuresSection = document.querySelector('#features-section');

      if (!whatIsMagnet || !featuresSection) {
        requestAnimationFrame(initScrollTriggers);
        return;
      }

      ctx = gsap.context(() => {
        gsap.set(el, { width: 80, height: 80, x: 0, y: 0, opacity: 1, scale: 1 });
        gsap.set(ring, { opacity: 1 });

        const getTargetSize = () => window.innerWidth < 768 ? 160 : 500;
        const getFeatureX = (percent) => {
          if (window.innerWidth < 768) {
            return window.innerWidth / 2 - getTargetSize() / 2 - 16;
          }
          return window.innerWidth * percent - getTargetSize() / 2 - 16;
        };
        const getFeatureY = () => {
          if (window.innerWidth < 768) {
            return window.innerHeight * 0.22 - getTargetSize() / 2 - 16;
          }
          return window.innerHeight / 2 - getTargetSize() / 2 - 16;
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '#what-is-magnet',
            start: 'top bottom',
            end: 'center center',
            scrub: 0.15,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
            },
          },
        });

        tl.to(el, {
          width: () => getTargetSize(),
          height: () => getTargetSize(),
          x: () => window.innerWidth / 2 - getTargetSize() / 2 - 16,
          y: () => window.innerHeight / 2 - getTargetSize() / 2 - 16,
          ease: 'none',
          duration: 1,
        }, 0);

        tl.to(ring, { opacity: 0, ease: 'none', duration: 0.5 }, 0);

        // --- Features Section Timeline ---
        const featuresTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#features-section',
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.15,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              // Add to progress so the 3D rotation continues seamlessly
              scrollProgressRef.current = 1 + self.progress * 4;
            },
          },
        });

        // Chunk 1: Feature 1 (Day/Night) -> Magnet moves Left
        featuresTl.fromTo(el,
          {
            x: () => window.innerWidth / 2 - getTargetSize() / 2 - 16,
            y: () => window.innerHeight / 2 - getTargetSize() / 2 - 16,
            width: () => getTargetSize(),
            height: () => getTargetSize(),
          },
          {
            x: () => getFeatureX(0.25),
            y: () => getFeatureY(),
            ease: 'power1.inOut',
            duration: 1,
            immediateRender: false
          }
        );

        // Chunk 2: Feature 2 (Heart of Patna) -> Magnet moves Right
        featuresTl.to(el, {
          x: () => getFeatureX(0.75),
          ease: 'power1.inOut',
          duration: 1,
        });

        // Chunk 3: Feature 3 (Parties) -> Magnet moves Left
        featuresTl.to(el, {
          x: () => getFeatureX(0.25),
          ease: 'power1.inOut',
          duration: 1,
        });

        // Chunk 4: Feature 4 (Decision) -> Magnet moves to Center Top and gets small
        featuresTl.to(el, {
          x: () => window.innerWidth / 2 - 150 / 2 - 16,
          y: () => 40,
          width: 150,
          height: 150,
          ease: 'power1.inOut',
          duration: 1,
        });

        // Chunk 5: Fade out when scrolling past features section into SEO/Footer
        gsap.fromTo(el,
          { opacity: 1, scale: 1 },
          {
            opacity: 0,
            scale: 0.8,
            scrollTrigger: {
              trigger: '#features-section',
              start: 'bottom bottom',
              end: 'bottom+=500 bottom',
              scrub: true,
              invalidateOnRefresh: true,
            }
          }
        );
      });

      // Refresh ScrollTrigger to ensure correct calculations after DOM paints
      setTimeout(() => ScrollTrigger.refresh(), 100);
      setTimeout(() => ScrollTrigger.refresh(), 1000);
    };

    initScrollTriggers();

    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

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

      <div ref={hoverMoverRef} className="absolute inset-0 w-full h-full pointer-events-none">
        <Canvas
          camera={{ position: [0, 0, 3.5], fov: 40 }}
          dpr={[1, typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 2]}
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
    </div>
  );
}
