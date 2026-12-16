
import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Float,
  Environment,
  MeshTransmissionMaterial,
} from '@react-three/drei'
import * as THREE from 'three'

function EnergyCore() {
  const sphere = useRef<THREE.Mesh>(null!)

  useFrame((state, delta) => {
    sphere.current.rotation.y += delta * 0.2

    sphere.current.rotation.x = THREE.MathUtils.lerp(
      sphere.current.rotation.x,
      state.pointer.y * 0.25,
      0.04,
    )

    sphere.current.rotation.y += state.pointer.x * delta * 0.2
  })

  return (
    <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.5}>
      <mesh ref={sphere}>
        <icosahedronGeometry args={[1.15, 5]} />

        <MeshTransmissionMaterial
          color="#DDE3EB"
          metalness={0.85}
          roughness={0.08}
          transmission={0.15}
          thickness={1.5}
          ior={1.4}
          chromaticAberration={0.04}
          anisotropy={0.3}
          distortion={0.08}
          distortionScale={0.3}
          temporalDistortion={0.1}
          resolution={512}
        />
      </mesh>
    </Float>
  )
}

function OrbitalRings() {
  const rings = useRef<THREE.Group>(null!)

  useFrame((_, delta) => {
    rings.current.rotation.y += delta * 0.12
    rings.current.rotation.x += delta * 0.06
  })

  return (
    <group ref={rings}>
      <mesh rotation={[1.1, 0.2, 0.4]}>
        <torusGeometry args={[1.8, 0.012, 16, 120]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={2}
        />
      </mesh>

      <mesh rotation={[0.4, 1.1, 0.8]}>
        <torusGeometry args={[2.1, 0.009, 16, 120]} />
        <meshStandardMaterial
          color="#A78BFA"
          emissive="#7C3AED"
          emissiveIntensity={2}
        />
      </mesh>

      <mesh rotation={[1.8, 0.5, 1.2]}>
        <torusGeometry args={[2.35, 0.006, 16, 120]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#38BDF8"
          emissiveIntensity={1.5}
        />
      </mesh>
    </group>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.8} />

      <directionalLight
        position={[5, 5, 5]}
        intensity={3}
        color="#FFFFFF"
      />

      <pointLight
        position={[4, 4, 4]}
        intensity={35}
        color="#FFFFFF"
      />

      <pointLight
        position={[-4, -2, 3]}
        intensity={25}
        color="#38BDF8"
      />

      <pointLight
        position={[0, -4, -3]}
        intensity={20}
        color="#A78BFA"
      />

      <Environment preset="studio" />

      <EnergyCore />
      <OrbitalRings />
    </>
  )
}

export default function ThreeScene() {
  return (
    <div className="three-scene">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <Scene />
      </Canvas>
    </div>
  )
}
