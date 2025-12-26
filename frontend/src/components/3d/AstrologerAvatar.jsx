import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';

const AstrologerAvatar = ({ 
  name, 
  position = [0, 0, 0], 
  color = '#FFC107',
  isOnline = true,
  size = 1 
}) => {
  const groupRef = useRef();
  const avatarRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
    
    if (avatarRef.current) {
      avatarRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <group ref={groupRef} position={position}>
        {/* Avatar Body */}
        <mesh ref={avatarRef} castShadow>
          <sphereGeometry args={[size, 32, 32]} />
          <meshStandardMaterial 
            color={color}
            roughness={0.3}
            metalness={0.7}
            emissive={new THREE.Color(color).multiplyScalar(0.2)}
          />
        </mesh>

        {/* Online Status Indicator */}
        {isOnline && (
          <mesh position={[0, size * 1.3, 0]}>
            <sphereGeometry args={[size * 0.2, 16, 16]} />
            <meshBasicMaterial color="#4CAF50" />
          </mesh>
        )}

        {/* Name Label */}
        <Text
          position={[0, -size * 1.5, 0]}
          fontSize={size * 0.4}
          color="#fff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={size * 0.05}
          outlineColor="#000"
        >
          {name}
        </Text>

        {/* Orbiting Elements */}
        <group>
          {[0, 1, 2].map((i) => {
            const angle = (i / 3) * Math.PI * 2 + Date.now() * 0.001;
            const radius = size * 1.8;
            
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(angle) * radius,
                  Math.sin(Date.now() * 0.002 + i) * 0.3,
                  Math.sin(angle) * radius
                ]}
              >
                <torusGeometry args={[size * 0.2, size * 0.05, 8, 16]} />
                <meshBasicMaterial color={i === 0 ? '#FF6B6B' : i === 1 ? '#4ECDC4' : '#FFD166'} />
              </mesh>
            );
          })}
        </group>
      </group>
    </Float>
  );
};

export default AstrologerAvatar;