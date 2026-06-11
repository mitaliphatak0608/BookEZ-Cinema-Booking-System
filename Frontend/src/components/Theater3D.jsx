import React, { useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Box, Plane, Environment } from "@react-three/drei";
import * as THREE from "three";

// --- CAMERA FLYING LOGIC ---
const CameraController = ({ activeSeatCoords }) => {
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    let targetPos = new THREE.Vector3(0, 15, 25); 
    let lookAtTarget = new THREE.Vector3(0, 2, -15);

    if (activeSeatCoords) {
      // Subtle "breathing" sway
      const swayX = Math.sin(t * 0.5) * 0.08;
      const swayY = Math.cos(t * 0.5) * 0.04;

      targetPos.set(
        activeSeatCoords.x + swayX, 
        activeSeatCoords.y + 1.5 + swayY, 
        activeSeatCoords.z
      );
    }

    state.camera.position.lerp(targetPos, 0.05);
    state.camera.lookAt(lookAtTarget);
  });
  return null;
};

export default function Theater3D({ selectedSeat, onSelectSeat, bookedSeats = [] }) {
  const [activeCoords, setActiveCoords] = useState(null);

  const getCoordsFromId = (id) => {
    if (!id) return null;
    const parts = id.split("-");
    const prefix = parts[0];
    const rowIdx = parts[1].charCodeAt(0) - 65;
    const colNum = parseInt(parts[2]);
    const sectionDepth = prefix === "REC" ? 12 : prefix === "GLD" ? 6 : 0;

    return {
      x: (colNum - 5.5) * 1.5,
      y: rowIdx * 0.8 + (sectionDepth * 0.1),
      z: rowIdx * 2 + sectionDepth
    };
  };

  useEffect(() => {
    setActiveCoords(getCoordsFromId(selectedSeat));
  }, [selectedSeat]);

  return (
    <div style={{ width: "100%", height: "100%", background: "#000" }}>
      <Canvas shadows camera={{ fov: 45 }}>
        <CameraController activeSeatCoords={activeCoords} />
        <ambientLight intensity={0.3} />
        <spotLight position={[0, 20, 10]} intensity={1.5} />
        <Environment preset="night" />

        {/* GLOWING SCREEN */}
        <mesh position={[0, 5, -18]}>
          <planeGeometry args={[26, 12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* 3D SEATS */}
        {["SIL", "GLD", "REC"].map((pref) => 
          ["A", "B", "C"].map((row) => 
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((col) => {
              const id = `${pref}-${row}-${col}`;
              const pos = getCoordsFromId(id);
              const isSelected = selectedSeat === id;
              const isBooked = bookedSeats.includes(id);

              return (
                <mesh key={id} position={[pos.x, pos.y, pos.z]} onClick={() => !isBooked && onSelectSeat(id)}>
                  <boxGeometry args={[0.9, 1.2, 0.8]} />
                  <meshStandardMaterial color={isBooked ? "#400" : isSelected ? "#0f0" : "#333"} />
                </mesh>
              );
            })
          )
        )}
        <Plane args={[100, 100]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
          <meshStandardMaterial color="#111" />
        </Plane>
      </Canvas>
    </div>
  );
}