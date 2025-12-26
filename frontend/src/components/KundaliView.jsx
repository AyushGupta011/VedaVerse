// src/components/dashboard/KundliView.jsx
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Line } from '@react-three/drei';
import * as THREE from 'three';

const KundliChart = ({ kundliData }) => {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
    }
  });

  // Create houses (12 divisions)
  const houses = Array.from({ length: 12 }).map((_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    const radius = 4;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    return {
      position: [x, 0, z],
      rotation: [0, -angle, 0],
      number: i + 1,
      angle
    };
  });

  // Planetary positions based on kundli data
  const planets = [
    { name: 'Sun', color: '#FFD700', size: 0.3, house: 1 },
    { name: 'Moon', color: '#C0C0C0', size: 0.25, house: 4 },
    { name: 'Mars', color: '#FF4500', size: 0.2, house: 3 },
    { name: 'Mercury', color: '#32CD32', size: 0.22, house: 2 },
    { name: 'Jupiter', color: '#FFA500', size: 0.35, house: 5 },
    { name: 'Venus', color: '#FF69B4', size: 0.28, house: 7 },
    { name: 'Saturn', color: '#708090', size: 0.3, house: 10 },
    { name: 'Rahu', color: '#8B0000', size: 0.18, house: 8 },
    { name: 'Ketu', color: '#2F4F4F', size: 0.18, house: 11 }
  ];

  return (
    <group ref={groupRef}>
      {/* Central point */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#FFD93D" />
      </mesh>

      {/* Houses */}
      {houses.map((house, index) => (
        <group key={index} position={house.position}>
          <mesh rotation={[0, house.rotation[1], 0]}>
            <boxGeometry args={[1.5, 0.05, 0.5]} />
            <meshStandardMaterial 
              color={index % 2 === 0 ? '#FFEAA7' : '#FDCB6E'}
              transparent
              opacity={0.3}
            />
          </mesh>
          
          <Text
            position={[0, 0.3, 0]}
            rotation={[0, -house.rotation[1], 0]}
            fontSize={0.3}
            color="#2D3436"
            anchorX="center"
            anchorY="middle"
          >
            {house.number}
          </Text>
        </group>
      ))}

      {/* Planetary orbits */}
      {[3, 4, 5].map((radius, idx) => (
        <mesh key={idx} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius, radius + 0.05, 64]} />
          <meshBasicMaterial 
            color="#FFEAA7"
            side={THREE.DoubleSide}
            transparent
            opacity={0.1}
          />
        </mesh>
      ))}

      {/* Planets */}
      {planets.map((planet, idx) => {
        const houseAngle = houses[planet.house - 1].angle;
        const orbitRadius = 2 + (idx % 3);
        const x = Math.cos(houseAngle) * orbitRadius;
        const z = Math.sin(houseAngle) * orbitRadius;
        
        return (
          <group key={planet.name}>
            <mesh position={[x, 0, z]}>
              <sphereGeometry args={[planet.size, 32, 32]} />
              <meshStandardMaterial 
                color={planet.color}
                emissive={planet.color}
                emissiveIntensity={0.2}
                roughness={0.3}
                metalness={0.7}
              />
            </mesh>
            
            <Text
              position={[x, planet.size + 0.2, z]}
              fontSize={0.15}
              color="#FFF"
              anchorX="center"
              anchorY="middle"
            >
              {planet.name}
            </Text>

            {/* Orbit line to center */}
            <Line
              points={[
                [0, 0, 0],
                [x, 0, z]
              ]}
              color={planet.color}
              lineWidth={1}
              transparent
              opacity={0.3}
            />
          </group>
        );
      })}

      {/* Zodiac signs on outer ring */}
      {houses.map((house, idx) => {
        const zodiacs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
                        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
        const radius = 5.5;
        const x = Math.cos(house.angle) * radius;
        const z = Math.sin(house.angle) * radius;
        
        return (
          <Text
            key={idx}
            position={[x, 0, z]}
            rotation={[0, -house.angle + Math.PI, 0]}
            fontSize={0.2}
            color="#74B9FF"
            anchorX="center"
            anchorY="middle"
          >
            {zodiacs[idx]}
          </Text>
        );
      })}
    </group>
  );
};

const KundliView = ({ userData }) => {
  const kundliData = {
    sunSign: 'Leo',
    moonSign: 'Cancer',
    ascendant: 'Scorpio',
    planets: {
      sun: { house: 5, degree: 25 },
      moon: { house: 4, degree: 18 },
      mars: { house: 1, degree: 12 },
      mercury: { house: 6, degree: 8 },
      jupiter: { house: 9, degree: 22 },
      venus: { house: 7, degree: 14 },
      saturn: { house: 10, degree: 29 }
    },
    dasa: {
      current: 'Saturn',
      subPeriod: 'Venus',
      ends: '2025-03-15'
    },
    yogas: ['Gaja Kesari Yoga', 'Raj Yoga'],
    doshas: ['Mangal Dosha']
  };

  return (
    <div className="kundli-container" style={{ width: '100%', height: '600px' }}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-4" style={{ height: '600px' }}>
            <Canvas camera={{ position: [0, 10, 10], fov: 50 }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={0.8} />
              <pointLight position={[-10, -10, -10]} intensity={0.5} />
              
              <KundliChart kundliData={kundliData} />
              
              <OrbitControls 
                enableZoom={true}
                enablePan={true}
                zoomSpeed={0.6}
                maxDistance={20}
                minDistance={5}
              />
            </Canvas>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Birth Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Date of Birth:</span>
                <span className="font-bold">{userData?.dateOfBirth || 'Not set'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time of Birth:</span>
                <span className="font-bold">{userData?.timeOfBirth || 'Not set'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Place of Birth:</span>
                <span className="font-bold">{userData?.placeOfBirth || 'Not set'}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Planetary Positions</h3>
            <div className="space-y-2">
              {Object.entries(kundliData.planets).map(([planet, data]) => (
                <div key={planet} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ 
                        backgroundColor: {
                          sun: '#FFD700',
                          moon: '#C0C0C0',
                          mars: '#FF4500',
                          mercury: '#32CD32',
                          jupiter: '#FFA500',
                          venus: '#FF69B4',
                          saturn: '#708090'
                        }[planet]
                      }}
                    />
                    <span className="capitalize font-medium">{planet}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-700">House {data.house}</span>
                    <span className="text-gray-500 ml-2">°{data.degree}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Current Period (Dasha)</h3>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-700 mb-2">
                  {kundliData.dasa.current} - {kundliData.dasa.subPeriod}
                </div>
                <div className="text-gray-600">Ends on {kundliData.dasa.ends}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KundliView;