
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// CENTRAL GLOWING ENERGY SPHERE
function EnergyCore() {
  const coreRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.3;
      coreRef.current.rotation.x += delta * 0.12;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.3}>
      <group ref={coreRef}>

        {/* Outer energy halo */}
        <mesh>
          <sphereGeometry args={[1.55, 48, 48]} />
          <meshBasicMaterial
            color="#00cfff"
            transparent
            opacity={0.12}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Main geometric sphere */}
        <mesh>
          <icosahedronGeometry args={[1.15, 2]} />
          <meshStandardMaterial
            color="#087ca8"
            emissive="#00dfff"
            emissiveIntensity={4}
            wireframe
          />
        </mesh>

        {/* Inner geometric structure */}
        <mesh>
          <icosahedronGeometry args={[0.85, 2]} />
          <meshBasicMaterial
            color="#42eaff"
            wireframe
          />
        </mesh>

        {/* Central nucleus */}
        <mesh>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Core light */}
        <pointLight
          color="#00dfff"
          intensity={5}
          distance={7}
          decay={2}
        />
      </group>
    </Float>
  );
}

// ANIMATED ORBITAL RINGS
function EnergyRings() {
  const ringsRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (ringsRef.current) {
      ringsRef.current.rotation.z += delta * 0.18;
      ringsRef.current.rotation.x += delta * 0.08;
      ringsRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={ringsRef}>

      <mesh rotation={[Math.PI / 2, 0.2, 0]}>
        <torusGeometry args={[1.85, 0.018, 16, 160]} />
        <meshBasicMaterial color="#00efff" />
      </mesh>

      <mesh rotation={[0.7, 0.3, 0.8]}>
        <torusGeometry args={[2.15, 0.016, 16, 160]} />
        <meshBasicMaterial color="#367cff" />
      </mesh>

      <mesh rotation={[1.2, 0.5, 0.3]}>
        <torusGeometry args={[2.45, 0.014, 16, 160]} />
        <meshBasicMaterial color="#00aaff" />
      </mesh>
    </group>
  );
}

// FLOATING ENERGY SPARKS
function FloatingParticles() {
  const particlesRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    return Array.from({ length: 55 }, (_, i) => {
      const angle = i * 2.399;
      const radius = 2.7 + (i % 10) * 0.16;

      return {
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle * 1.7) * 2.5,
          Math.sin(angle) * radius,
        ] as [number, number, number],

        size: 0.018 + (i % 4) * 0.008,

        color:
          i % 3 === 0
            ? "#ffffff"
            : i % 3 === 1
            ? "#00dfff"
            : "#438bff",
      };
    });
  }, []);

  useFrame((_, delta) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.035;
      particlesRef.current.rotation.x += delta * 0.01;
    }
  });

  return (
    <group ref={particlesRef}>
      {particles.map((particle, index) => (
        <mesh key={index} position={particle.position}>
          <sphereGeometry args={[particle.size, 12, 12]} />
          <meshBasicMaterial color={particle.color} />
        </mesh>
      ))}
    </group>
  );
}

// MAIN SPATIAL ENVIRONMENT
export default function SpatialEnvironment() {
  return (
    <div
      style={{
        width: "100%",
        height: "560px",
        background:
          "radial-gradient(circle at center, #102d49 0%, #071525 55%, #030914 100%)",
        borderRadius: "24px",
        overflow: "hidden",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 7], fov: 50 }}
        gl={{ antialias: true }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#061426"]} />

        <ambientLight intensity={0.8} />

        <pointLight
          position={[3, 3, 3]}
          intensity={2.5}
          color="#00cfff"
        />

        <pointLight
          position={[-3, -2, 2]}
          intensity={2}
          color="#246bff"
        />

        <EnergyCore />

        <EnergyRings />

        <FloatingParticles />

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          autoRotate
          autoRotateSpeed={0.35}
        />

        {/* CINEMATIC BLOOM GLOW */}
        <EffectComposer>
          <Bloom
            intensity={2.5}
            luminanceThreshold={0.1}
            luminanceSmoothing={0.9}
            mipmapBlur
          />
        </EffectComposer>

      </Canvas>
    </div>
  );
}
