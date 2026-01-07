// VedaverseScene.tsx
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

const SacredGeometry = () => {
  const torusRef = useRef<THREE.Mesh>(null);
  const innerTorusRef = useRef<THREE.Mesh>(null);
  const sphereRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (torusRef.current) {
      torusRef.current.rotation.x = time * 0.2;
      torusRef.current.rotation.y = time * 0.3;
    }
    if (innerTorusRef.current) {
      innerTorusRef.current.rotation.x = -time * 0.3;
      innerTorusRef.current.rotation.z = time * 0.2;
    }
    if (sphereRef.current) {
      sphereRef.current.rotation.y = time * 0.1;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <group>
        <mesh ref={torusRef}>
          <torusKnotGeometry args={[1.2, 0.3, 128, 32]} />
          <meshStandardMaterial color="#ffd700" emissive="#ff8c00" emissiveIntensity={0.3} metalness={0.8} roughness={0.2} wireframe />
        </mesh>
        <mesh ref={innerTorusRef}>
          <torusGeometry args={[0.8, 0.15, 32, 64]} />
          <meshStandardMaterial color="#9333ea" emissive="#7c3aed" emissiveIntensity={0.5} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh ref={sphereRef}>
          <sphereGeometry args={[0.4, 64, 64]} />
          <MeshDistortMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.6} metalness={0.5} roughness={0.3} distort={0.3} speed={2} />
        </mesh>
      </group>
    </Float>
  );
};

const ParticleField = () => {
  const particlesRef = useRef<THREE.Points>(null);
  const particles = useMemo(() => {
    const count = 500;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 3 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);
      const t = Math.random();
      colors[i3] = 1;
      colors[i3 + 1] = 0.7 + t * 0.3;
      colors[i3 + 2] = t * 0.3;
    }
    return { positions, colors };
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={particles.positions.length / 3} array={particles.positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={particles.colors.length / 3} array={particles.colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} vertexColors transparent opacity={0.8} sizeAttenuation />
    </points>
  );
};

const VedaverseScene = () => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
    <Canvas camera={{ position: [0, 0, 5], fov: 60 }} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#050510']} />
      <fog attach="fog" args={['#050510', 5, 15]} />
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#ffd700" />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#9333ea" />
      <Stars radius={50} depth={50} count={2000} factor={4} fade speed={0.5} />
      <SacredGeometry />
      <ParticleField />
    </Canvas>
  </div>
);

export default VedaverseScene;
