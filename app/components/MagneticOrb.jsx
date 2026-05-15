'use client';

import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshDistortMaterial, Sphere } from '@react-three/drei';
import * as THREE from 'three';

export default function MagneticOrb() {
  const meshRef = useRef();
  const glowRef = useRef();
  const { pointer } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const currentPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Follow mouse with smooth damping
    targetPos.set(pointer.x * 1.5, pointer.y * 1.2, 0);
    currentPos.lerp(targetPos, 0.04);

    if (meshRef.current) {
      meshRef.current.position.x = currentPos.x;
      meshRef.current.position.y = currentPos.y + Math.sin(t * 0.8) * 0.15;

      // Pulse scale
      const pulse = 1 + Math.sin(t * 1.5) * 0.05;
      meshRef.current.scale.setScalar(pulse);
      meshRef.current.rotation.x = t * 0.15;
      meshRef.current.rotation.y = t * 0.2;
    }

    if (glowRef.current) {
      glowRef.current.position.copy(currentPos);
      glowRef.current.position.y += Math.sin(t * 0.8) * 0.15;
      const glowPulse = 1.6 + Math.sin(t * 1.5) * 0.15;
      glowRef.current.scale.setScalar(glowPulse);
    }
  });

  return (
    <group>
      {/* Inner glow sphere */}
      <Sphere ref={glowRef} args={[1, 32, 32]}>
        <meshBasicMaterial
          color="#9B59F0"
          transparent
          opacity={0.04}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Main orb */}
      <Sphere ref={meshRef} args={[1, 64, 64]}>
        <MeshDistortMaterial
          color="#1a0a2e"
          emissive="#9B59F0"
          emissiveIntensity={0.4}
          roughness={0.2}
          metalness={0.9}
          distort={0.35}
          speed={2}
          envMapIntensity={1}
        />
      </Sphere>

      {/* Ambient lights */}
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color="#D72638" />
      <pointLight position={[-5, -5, -3]} intensity={1} color="#9B59F0" />
      <pointLight position={[0, 3, 4]} intensity={0.8} color="#B87AFF" />
      <spotLight
        position={[0, 8, 5]}
        angle={0.3}
        penumbra={1}
        intensity={2}
        color="#D72638"
        castShadow={false}
      />
    </group>
  );
}
