/**
 * AgentPortal - 3D immersive agent view with React Three Fiber
 * Floating holographic orbs that orbit and pulse
 */

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float, Text } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { useOrchestraStore } from '@/store/useOrchestraStore';
import { useTaskAgentStore } from '@/store/useTaskAgentStore';

function AgentOrb({ agent, position }: { agent: any; position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const isWorking = agent.status === 'working' || agent.status === 'thinking';
  const color = new THREE.Color(agent.color || '#00d4ff');

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.position.y = position[1] + Math.sin(t * 0.8 + position[0]) * 0.2;
    if (lightRef.current) {
      lightRef.current.intensity = isWorking ? 2 + Math.sin(t * 3) * 0.5 : 0.8;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
      <group position={position}>
        {/* Glow */}
        <pointLight ref={lightRef} color={color} intensity={isWorking ? 2 : 0.8} distance={8} />

        {/* Core Sphere */}
        <mesh ref={meshRef}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isWorking ? 0.8 : 0.3}
            roughness={0.2}
            metalness={0.8}
            transparent
            opacity={0.9}
          />
        </mesh>

        {/* Outer Shell */}
        <mesh>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.1}
            roughness={0.1}
            metalness={0.9}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Rings */}
        {isWorking && (
          <>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.1, 0.02, 16, 100]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} transparent opacity={0.6} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[1.1, 0.02, 16, 100]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} transparent opacity={0.4} />
            </mesh>
          </>
        )}

        {/* Status indicator */}
        <mesh position={[0, -1.2, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial
            color={agent.status === 'working' ? '#34d399' : agent.status === 'thinking' ? '#fbbf24' : '#ef4444'}
            emissive={agent.status === 'working' ? '#34d399' : agent.status === 'thinking' ? '#fbbf24' : '#ef4444'}
            emissiveIntensity={0.8}
          />
        </mesh>

        {/* Name Label */}
        <Text
          position={[0, 1.4, 0]}
          fontSize={0.25}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="black"
        >
          {agent.name}
        </Text>
      </group>
    </Float>
  );
}

function ParticleField({ count = 200 }: { count?: number }) {
  const points = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return positions;
  }, [count]);

  const ref = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.02;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.1;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#00d4ff" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

function Scene({ agents }: { agents: any[] }) {
  const groupPositions: [number, number, number][] = [
    [-3, 1, 0],
    [-1.5, -0.5, 1.5],
    [0, 1.5, -1],
    [1.5, -0.5, 1.5],
    [3, 1, 0],
    [0, -1.5, 2],
  ];

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} />
      <Stars radius={50} depth={50} count={1000} factor={4} saturation={0.5} fade speed={1} />
      <ParticleField count={300} />

      {agents.map((agent, i) => (
        <AgentOrb key={agent.id} agent={agent} position={groupPositions[i % groupPositions.length]} />
      ))}

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={4}
        maxDistance={15}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
}

export default function AgentPortal() {
  const { setView } = useOrchestraStore();
  const { agents } = useTaskAgentStore();

  return (
    <motion.div
      className="flex flex-1 flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header Overlay */}
      <div className="absolute left-0 right-0 top-0 z-10 px-4 pt-14 md:px-8 md:pt-20">
        <button onClick={() => setView('dashboard')} className="mb-2 text-sm text-slate-400 hover:text-white">
          ← Back
        </button>
        <h1 className="text-xl font-bold">Agent Portal</h1>
        <p className="text-sm text-slate-400">Drag to orbit • Scroll to zoom</p>
      </div>

      {/* 3D Canvas */}
      <div className="flex-1" style={{ minHeight: '50vh' }}>
        <Canvas camera={{ position: [0, 2, 8], fov: 60 }}>
          <Scene agents={agents.length > 0 ? agents : getDefaultAgents()} />
        </Canvas>
      </div>

      {/* Agent List Overlay */}
      <div className="glass-card mx-4 mb-24 p-4 md:mx-8">
        <h3 className="mb-3 text-sm font-medium">Active Agents</h3>
        <div className="flex gap-3 overflow-x-auto custom-scrollbar">
          {(agents.length > 0 ? agents : getDefaultAgents()).map((agent) => (
            <div key={agent.id} className="flex min-w-[120px] flex-col items-center rounded-xl bg-white/5 p-3 text-center">
              <div
                className="agent-orb mb-2 flex h-10 w-10 items-center justify-center text-base"
                style={{ color: agent.color }}
              >
                {agent.avatar}
              </div>
              <span className="text-xs font-medium">{agent.name}</span>
              <span className="text-[10px] text-slate-500">{agent.status}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function getDefaultAgents() {
  return [
    { id: '1', name: 'Maestro', color: '#FFD700', avatar: '🎼', status: 'working', role: 'orchestrator' },
    { id: '2', name: 'Seeker', color: '#00D4AA', avatar: '🔭', status: 'idle', role: 'researcher' },
    { id: '3', name: 'Builder', color: '#7B61FF', avatar: '⚡', status: 'working', role: 'coder' },
    { id: '4', name: 'Scribe', color: '#FF6B6B', avatar: '✍️', status: 'idle', role: 'writer' },
    { id: '5', name: 'Visionary', color: '#FF00A0', avatar: '🎨', status: 'thinking', role: 'designer' },
  ];
}
