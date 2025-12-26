import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Line } from '@react-three/drei';
import * as THREE from 'three';

const Planet = ({ name, position, color, size = 0.2 }) => {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial 
          color={color}
          roughness={0.2}
          metalness={0.8}
          emissive={new THREE.Color(color).multiplyScalar(0.3)}
        />
      </mesh>
      
      <Text
        position={[0, size + 0.1, 0]}
        fontSize={0.1}
        color="#fff"
        anchorX="center"
        anchorY="middle"
      >
        {name}
      </Text>
    </group>
  );
};

const House = ({ number, position, rotation, color = '#FFEAA7' }) => {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[1.2, 0.1, 0.8]} />
        <meshStandardMaterial 
          color={color}
          transparent
          opacity={0.3}
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>
      
      <Text
        position={[0, 0.2, 0]}
        fontSize={0.15}
        color="#2D3436"
        anchorX="center"
        anchorY="middle"
      >
        {number}
      </Text>
    </group>
  );
};

const ZodiacSign = ({ sign, position, angle }) => {
  return (
    <Text
      position={position}
      rotation={[0, -angle, 0]}
      fontSize={0.12}
      color="#74B9FF"
      anchorX="center"
      anchorY="middle"
    >
      {sign}
    </Text>
  );
};

const HoroscopeChart = ({ kundliData }) => {
  const chartRef = useRef();

  useFrame(() => {
    if (chartRef.current) {
      chartRef.current.rotation.y += 0.001;
    }
  });

  // Generate 12 houses in a circle
  const houses = Array.from({ length: 12 }).map((_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const radius = 4;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    return {
      number: i + 1,
      position: [x, 0, z],
      rotation: [0, -angle, 0],
      angle
    };
  });

  // Zodiac signs
  const zodiacSigns = [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];

  // Planetary positions (simplified)
  const planets = [
    { name: 'Sun', color: '#FFD700', position: [1.5, 0, 0], house: 1 },
    { name: 'Moon', color: '#C0C0C0', position: [0, 0, 1.5], house: 4 },
    { name: 'Mars', color: '#FF4500', position: [-1.5, 0, 0], house: 7 },
    { name: 'Mercury', color: '#32CD32', position: [0, 0, -1.5], house: 10 },
    { name: 'Jupiter', color: '#FFA500', position: [1, 0, 1], house: 5 },
    { name: 'Venus', color: '#FF69B4', position: [-1, 0, -1], house: 8 },
    { name: 'Saturn', color: '#708090', position: [1, 0, -1], house: 11 },
    { name: 'Rahu', color: '#8B0000', position: [-1, 0, 1], house: 2 },
    { name: 'Ketu', color: '#2F4F4F', position: [0.5, 0, 0.5], house: 3 }
  ];

  // Aspect lines between planets
  const aspectLines = [
    { from: [1.5, 0, 0], to: [0, 0, 1.5], color: '#FFD700' }, // Sun-Moon
    { from: [-1.5, 0, 0], to: [0, 0, -1.5], color: '#FF4500' }, // Mars-Mercury
    { from: [1, 0, 1], to: [-1, 0, -1], color: '#FFA500' }, // Jupiter-Venus
  ];

  return (
    <group ref={chartRef}>
      {/* Central point */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#FFD93D" />
      </mesh>

      {/* Outer ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5, 5.1, 64]} />
        <meshBasicMaterial 
          color="#FFEAA7"
          side={THREE.DoubleSide}
          transparent
          opacity={0.1}
        />
      </mesh>

      {/* Houses */}
      {houses.map((house) => (
        <House
          key={house.number}
          number={house.number}
          position={house.position}
          rotation={house.rotation}
          color={house.number % 2 === 0 ? '#FFEAA7' : '#FDCB6E'}
        />
      ))}

      {/* Zodiac signs on outer ring */}
      {houses.map((house, idx) => {
        const radius = 5.5;
        const x = Math.cos(house.angle) * radius;
        const z = Math.sin(house.angle) * radius;
        
        return (
          <ZodiacSign
            key={idx}
            sign={zodiacSigns[idx]}
            position={[x, 0, z]}
            angle={house.angle}
          />
        );
      })}

      {/* Planets */}
      {planets.map((planet, idx) => (
        <Planet
          key={planet.name}
          name={planet.name}
          position={planet.position}
          color={planet.color}
          size={0.15 + (idx * 0.02)}
        />
      ))}

      {/* Aspect lines */}
      {aspectLines.map((line, idx) => (
        <Line
          key={idx}
          points={[line.from, line.to]}
          color={line.color}
          lineWidth={1}
          transparent
          opacity={0.3}
        />
      ))}

      {/* Orbiting particles */}
      {Array.from({ length: 30 }).map((_, i) => {
        const angle = (i / 30) * Math.PI * 2;
        const radius = 3 + Math.random() * 2;
        
        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle + Date.now() * 0.001) * radius,
              Math.sin(Date.now() * 0.002 + i) * 0.3,
              Math.sin(angle + Date.now() * 0.001) * radius
            ]}
          >
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshBasicMaterial color="#FFEAA7" />
          </mesh>
        );
      })}
    </group>
  );
};

export default HoroscopeChart;