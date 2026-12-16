
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface ParticleFieldProps {
  color?: string
}

export default function ParticleField({
  color = '#8B5CF6',
}: ParticleFieldProps) {
  const points = useRef<THREE.Points>(null!)

  const positions = useMemo(() => {
    const count = 1600
    const values = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      values[i * 3] = (Math.random() - 0.5) * 16
      values[i * 3 + 1] = (Math.random() - 0.5) * 10
      values[i * 3 + 2] = (Math.random() - 0.5) * 10
    }

    return values
  }, [])

  useFrame((state, delta) => {
    if (!points.current) return

    points.current.rotation.y += delta * 0.025
    points.current.rotation.x = THREE.MathUtils.lerp(
      points.current.rotation.x,
      state.pointer.y * 0.08,
      0.025,
    )

    points.current.position.x = THREE.MathUtils.lerp(
      points.current.position.x,
      state.pointer.x * 0.25,
      0.025,
    )
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color={color}
        size={0.025}
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
