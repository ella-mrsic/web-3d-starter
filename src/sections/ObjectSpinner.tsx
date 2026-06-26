import { useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float } from "@react-three/drei";
import * as THREE from "three";

/**
 * A premium "product showcase" object that rotates, tilts and breathes as the
 * page scrolls. Swap the geometry for a real GLTF model to spotlight a product.
 */
function Showpiece({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const ref = useRef<THREE.Mesh>(null!);
  const damped = useRef(0);
  const colorA = useMemo(() => new THREE.Color("#7c5cff"), []);
  const colorB = useMemo(() => new THREE.Color("#2de2e6"), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    damped.current = THREE.MathUtils.damp(
      damped.current,
      progressRef.current,
      4,
      delta
    );
    const t = damped.current;
    const time = state.clock.elapsedTime;

    // Scroll spins the object a couple of full turns and tilts it.
    ref.current.rotation.y = t * Math.PI * 3 + time * 0.15;
    ref.current.rotation.x = Math.sin(t * Math.PI) * 0.5 + time * 0.05;

    // Breathe larger at the midpoint for a "reveal" beat.
    const s = 1 + Math.sin(t * Math.PI) * 0.35;
    ref.current.scale.setScalar(s);

    // Shift the material colour across the scroll.
    tmpColor.copy(colorA).lerp(colorB, t);
    const mat = ref.current.material as THREE.MeshStandardMaterial;
    mat.color.copy(tmpColor);
    mat.emissive.copy(tmpColor).multiplyScalar(0.25);
  });

  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.6}>
      <mesh ref={ref}>
        <torusKnotGeometry args={[1, 0.34, 220, 32]} />
        <meshStandardMaterial
          color="#7c5cff"
          metalness={0.9}
          roughness={0.15}
          emissive="#7c5cff"
          emissiveIntensity={0.25}
        />
      </mesh>
    </Float>
  );
}

export default function ObjectSpinner({
  progressRef,
}: {
  progressRef: MutableRefObject<number>;
}) {
  return (
    <>
      <div className="canvas-wrap">
        <Canvas
          camera={{ position: [0, 0.5, 6], fov: 40 }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <color attach="background" args={["#07080c"]} />
          <ambientLight intensity={0.3} />
          <directionalLight position={[4, 6, 5]} intensity={1.6} />
          <pointLight position={[-6, 2, -4]} intensity={50} color="#2de2e6" />
          <Showpiece progressRef={progressRef} />
          <ContactShadows
            position={[0, -2.2, 0]}
            opacity={0.45}
            scale={12}
            blur={2.6}
            far={4}
            color="#000000"
          />
          <Environment preset="studio" />
        </Canvas>
      </div>

      <div className="content content--right">
        <section>
          <span className="eyebrow reveal">Object Showcase · Section 02</span>
          <h1 className="reveal">
            Put one thing
            <br />
            <span className="gradient">centre stage.</span>
          </h1>
          <p className="lead reveal">
            A single hero object that spins, tilts and catches the light as the
            visitor scrolls. Perfect for a product, a device, or a brand mark.
          </p>
        </section>

        <section>
          <span className="eyebrow reveal">Scroll = rotation</span>
          <h2 className="reveal">
            Every scroll is a <span className="gradient">camera move.</span>
          </h2>
          <p className="lead reveal">
            Scroll position maps straight to rotation and scale, so the object
            feels handled — turning to show its best angle right as the next
            line of copy lands.
          </p>
        </section>

        <section>
          <span className="eyebrow reveal">Drop in your model</span>
          <h2 className="reveal">
            Swap the shape for a
            <br />
            <span className="gradient">real GLTF product.</span>
          </h2>
          <p className="lead reveal">
            This uses a placeholder shape. Export a model from Spline or any 3D
            tool, load it here, and the same scroll choreography spotlights an
            actual product.
          </p>
        </section>
      </div>
    </>
  );
}
