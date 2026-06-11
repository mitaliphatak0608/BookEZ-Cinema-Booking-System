import React, { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

const TheatreScene = ({ config, selectedSeats, occupiedSeats, povPos, onSeatClick }) => {
  const controlsRef = useRef();
  const { camera } = useThree();

  // 1. DYNAMIC REALISM: Camera & Interaction Logic
  useFrame((state) => {
    const targetVector = new THREE.Vector3(...povPos);
    
    // Smoothly "fly" the camera to the seat's eye level
    camera.position.lerp(targetVector, 0.1);

    if (controlsRef.current) {
      // Keep the "neck" rotation centered on the seat
      // but always biased toward looking at the screen initially
      controlsRef.current.target.lerp(new THREE.Vector3(0, 3, -15), 0.1);
      controlsRef.current.update();
    }
  });

  return (
    <>
      {/* 360 DEGREE NECK ROTATION */}
      <OrbitControls 
        ref={controlsRef}
        enableZoom={false}      // Stay in the chair
        enablePan={false}       // Don't slide out of the chair
        rotateSpeed={0.6}       // Natural head movement
        makeDefault 
      />

      {/* --- LIGHTING --- */}
      <ambientLight intensity={0.2} />
      
      {/* Projector Beam coming from the back wall */}
      <group position={[0, 15, 40]}>
        <spotLight 
          intensity={10} 
          angle={0.15} 
          penumbra={1} 
          color="#fff" 
          castShadow
          target-position={[0, 5, -15]} 
        />
        {/* The Projector Lens Glow */}
        <mesh>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshBasicMaterial color="white" />
        </mesh>
      </group>

      {/* Screen Glow (Lights up the front rows) */}
      <pointLight position={[0, 5, -10]} intensity={1.5} color="#444" />

      {/* --- THE IMAX SCREEN --- */}
      <mesh position={[0, 5, -15]}>
        <planeGeometry args={[26, 11]} />
        <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.6} />
      </mesh>
      <Text position={[0, 5, -14.9]} fontSize={1.5} color="black" font="/fonts/Inter-Bold.woff">
        BOOKEZ IMAX
      </Text>

      {/* --- DYNAMIC SEAT GENERATION --- */}
      {config.sections.map((section, sIdx) => {
        const seats = [];
        for (let r = 0; r < section.rows; r++) {
          const rowLetter = String.fromCharCode(65 + r);
          for (let c = 0; c < section.cols; c++) {
const id = `${section.prefix}-${rowLetter}-${c + 1}`;            
            // MATH FOR REALISM:
            const x = (c - (section.cols - 1) / 2) * 1.5; // X-axis centering
            const y = (r * 0.7) + (sIdx * 3);             // Stadium incline
            const z = (r * 2.5) + (sIdx * 9);             // Depth

            const isSelected = selectedSeats.includes(id);
            const isOccupied = occupiedSeats.includes(id);

            seats.push(
              <group key={id} position={[x, y, z]} onClick={(e) => {
                e.stopPropagation();
                if (!isOccupied) onSeatClick(x, y, z, id);
              }}>
                {/* Seat Base */}
                <mesh castShadow>
                  <boxGeometry args={[1.2, 0.8, 1.2]} />
                  <meshStandardMaterial 
                    color={isOccupied ? "#111" : isSelected ? "#e50914" : "#333"} 
                  />
                </mesh>
                {/* Backrest */}
                <mesh position={[0, 0.6, 0.5]}>
                  <boxGeometry args={[1.2, 1.4, 0.2]} />
                  <meshStandardMaterial color={isOccupied ? "#000" : isSelected ? "#b20710" : "#222"} />
                </mesh>
              </group>
            );
          }
        }
        return seats;
      })}

      {/* Theatre Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#050505" />
      </mesh>
    </>
  );
};

export default TheatreScene;