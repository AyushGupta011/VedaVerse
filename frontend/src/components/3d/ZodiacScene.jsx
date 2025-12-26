import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Text } from '@react-three/drei';
import * as THREE from 'three';

const ZodiacSign = ({ sign, position, color, rotationSpeed = 0.005 }) => {
  const meshRef = useRef();
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += rotationSpeed;
    }
  });

  const getGeometry = () => {
    switch(sign.toLowerCase()) {
      case 'aries':
        return <boxGeometry args={[0.8, 0.8, 0.8]} />;
      case 'taurus':
        return <cylinderGeometry args={[0.6, 0.6, 1, 8]} />;
      case 'gemini':
        return <octahedronGeometry args={[0.7]} />;
      case 'cancer':
        return <sphereGeometry args={[0.6, 32, 32]} />;
      case 'leo':
        return <coneGeometry args={[0.6, 1.2, 8]} />;
      case 'virgo':
        return <tetrahedronGeometry args={[0.8]} />;
      case 'libra':
        return <boxGeometry args={[0.9, 0.3, 0.9]} />;
      case 'scorpio':
        return <torusGeometry args={[0.5, 0.15, 16, 100]} />;
      case 'sagittarius':
        return <dodecahedronGeometry args={[0.6]} />;
      case 'capricorn':
        return <icosahedronGeometry args={[0.6]} />;
      case 'aquarius':
        return <octahedronGeometry args={[0.7, 2]} />;
      case 'pisces':
        return <torusKnotGeometry args={[0.4, 0.15, 128, 16]} />;
      default:
        return <sphereGeometry args={[0.6, 32, 32]} />;
    }
  };

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <group position={position}>
        <mesh ref={meshRef} castShadow receiveShadow>
          {getGeometry()}
          <meshStandardMaterial 
            color={color}
            roughness={0.7}
            metalness={0.3}
            emissive={new THREE.Color(color).multiplyScalar(0.1)}
          />
        </mesh>
        <Text
          position={[0, 1.1, 0]}
          fontSize={0.2}
          color="#fff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.01}
          outlineColor="#000"
        >
          {sign.charAt(0).toUpperCase() + sign.slice(1)}
        </Text>
      </group>
    </Float>
  );
};

const ZodiacRing = () => {
  const ringRef = useRef();
  
  useFrame(() => {
    if (ringRef.current) {
      ringRef.current.rotation.y += 0.001;
    }
  });

  return (
    <group ref={ringRef}>
      {/* Inner Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6, 6.2, 64]} />
        <meshBasicMaterial color="#FFD93D" side={THREE.DoubleSide} transparent opacity={0.1} />
      </mesh>
      
      {/* Outer Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[8, 8.2, 64]} />
        <meshBasicMaterial color="#FFEAA7" side={THREE.DoubleSide} transparent opacity={0.05} />
      </mesh>
    </group>
  );
};

const CentralSun = () => {
  const sunRef = useRef();
  
  useFrame(() => {
    if (sunRef.current) {
      sunRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={sunRef}>
      <mesh>
        <sphereGeometry args={[1.5, 64, 64]} />
        <meshStandardMaterial 
          color="#fd8d00"
          roughness={0.2}
          metalness={0.8}
          emissive="#fd8d00"
          emissiveIntensity={0.3}
        />
      </mesh>
      
      {/* Glow effect */}
      <mesh>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial color="#FFD93D" transparent opacity={0.1} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

const OrbitingParticles = ({ count = 50 }) => {
  const particles = useRef();
  
  useFrame((state) => {
    if (particles.current) {
      particles.current.rotation.y += 0.001;
    }
  });

  return (
    <group ref={particles}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const radius = 4 + Math.random() * 4;
        const speed = 0.5 + Math.random() * 0.5;
        
        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle + Date.now() * 0.001 * speed) * radius,
              Math.sin(Date.now() * 0.001 * speed + i) * 0.5,
              Math.sin(angle + Date.now() * 0.001 * speed) * radius
            ]}
          >
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshBasicMaterial color="#fd8d00" />
          </mesh>
        );
      })}
    </group>
  );
};

const ZodiacScene = ({ interactive = true }) => {
  const zodiacSigns = [
    { sign: 'Aries', color: '#fd8d00', position: [5, 0, 0] },
    { sign: 'Taurus', color: '#f9a825', position: [4.33, 0, 2.5] },
    { sign: 'Gemini', color: '#fd8d00', position: [2.5, 0, 4.33] },
    { sign: 'Cancer', color: '#fd8d00', position: [0, 0, 5] },
    { sign: 'Leo', color: '#fd8d00', position: [-2.5, 0, 4.33] },
    { sign: 'Virgo', color: '#fd8d00', position: [-4.33, 0, 2.5] },
    { sign: 'Libra', color: '#fd8d00', position: [-5, 0, 0] },
    { sign: 'Scorpio', color: '#fd8d00', position: [-4.33, 0, -2.5] },
    { sign: 'Sagittarius', color: '#fd8d00', position: [-2.5, 0, -4.33] },
    { sign: 'Capricorn', color: '#fd8d00', position: [0, 0, -5] },
    { sign: 'Aquarius', color: '#fd8d00', position: [2.5, 0, -4.33] },
    { sign: 'Pisces', color: '#fd8d00', position: [4.33, 0, -2.5] }
  ];

  return (
    <div style={{ width: '100%', height: '70vh', background: 'transparent',  boxShadow: "none",
        border: "none",
        outline: "none",}}>
      <Canvas 
      shadows camera={{ position: [0, 8, 12], fov: 50 }}   style={{
          width: "100%",
          height: "100%",
          background: "transparent",
          boxShadow: "none",
          border: "none",
          outline: "none",
          display: "block",
        }}
        gl={{ alpha: true, antialias: true }}>
        {/* <color attach="background" args={["transparent"]} /> */}

        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={0.8} color="#fd8d00" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#74B9FF" />
        <pointLight position={[0, 10, 0]} intensity={0.3} color="#fd8d00" />

        <CentralSun />
        <ZodiacRing />
        <OrbitingParticles count={100} />

        {zodiacSigns.map((zodiac, index) => (
          <ZodiacSign
            key={index}
            sign={zodiac.sign}
            color={zodiac.color}
            position={zodiac.position}
            rotationSpeed={0.003 + (index * 0.0005)}
          />
        ))}

        {interactive && (
          <OrbitControls
            enableZoom={true}
            enablePan={true}
            zoomSpeed={0.6}
            panSpeed={0.5}
            rotateSpeed={0.8}
            maxDistance={20}
            minDistance={5}
            autoRotate={true}
            autoRotateSpeed={0.5}
          />
        )}
      </Canvas>
    </div>
  );
};

export default ZodiacScene;