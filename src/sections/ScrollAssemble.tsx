import { useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Sparkles } from "@react-three/drei";
import * as THREE from "three";

const COUNT = 280;
const ASSEMBLED_RADIUS = 2.3;
const SCATTER_RANGE = 16;

type Fragment = {
  assembled: THREE.Vector3;
  scattered: THREE.Vector3;
  spin: THREE.Vector3;
  scale: number;
};

function buildFragments(): Fragment[] {
  const frags: Fragment[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5)); // golden angle
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i / (COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const assembled = new THREE.Vector3(
      Math.cos(theta) * r,
      y,
      Math.sin(theta) * r
    ).multiplyScalar(ASSEMBLED_RADIUS);

    const scattered = new THREE.Vector3(
      (Math.random() - 0.5) * SCATTER_RANGE,
      (Math.random() - 0.5) * SCATTER_RANGE,
      (Math.random() - 0.5) * SCATTER_RANGE * 0.6
    );

    const spin = new THREE.Vector3(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    frags.push({ assembled, scattered, spin, scale: 0.12 + Math.random() * 0.16 });
  }
  return frags;
}

const ease = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

function Cluster({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const fragments = useMemo(buildFragments, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const damped = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    damped.current = THREE.MathUtils.damp(
      damped.current,
      progressRef.current,
      4,
      delta
    );
    const t = damped.current;
    const assembleFactor = ease(1 - Math.abs(2 * t - 1));
    const time = state.clock.elapsedTime;

    for (let i = 0; i < COUNT; i++) {
      const f = fragments[i];
      tmp.copy(f.scattered).lerp(f.assembled, assembleFactor);
      dummy.position.copy(tmp);

      const wobble = (1 - assembleFactor) * 0.6;
      dummy.rotation.set(
        f.spin.x + time * 0.2 + wobble * Math.sin(time + i),
        f.spin.y + time * 0.15,
        f.spin.z
      );
      const s = f.scale * (0.6 + assembleFactor * 0.7);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;

    if (groupRef.current) {
      groupRef.current.rotation.y = t * Math.PI * 1.5 + time * 0.05;
      groupRef.current.rotation.x = Math.sin(t * Math.PI) * 0.25;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#c9d2ff"
          emissive="#7c5cff"
          emissiveIntensity={0.35}
          metalness={0.85}
          roughness={0.25}
        />
      </instancedMesh>
    </group>
  );
}

export default function ScrollAssemble({
  progressRef,
}: {
  progressRef: MutableRefObject<number>;
}) {
  return (
    <>
      <div className="canvas-wrap">
        <Canvas
          camera={{ position: [0, 0, 9], fov: 42 }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <color attach="background" args={["#07080c"]} />
          <fog attach="fog" args={["#07080c", 9, 24]} />
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 6, 4]} intensity={1.4} color="#ffffff" />
          <pointLight position={[-6, -3, -4]} intensity={40} color="#2de2e6" />
          <Cluster progressRef={progressRef} />
          <Sparkles count={60} scale={14} size={2} speed={0.3} color="#2de2e6" />
          <Environment preset="city" />
        </Canvas>
      </div>

      <div className="content">
        <section>
          <span className="eyebrow reveal">Scroll-Driven 3D · Section 01</span>
          <h1 className="reveal">
            Scattered fragments
            <br />
            <span className="gradient">come together.</span>
          </h1>
          <p className="lead reveal">
            The scroll position drives the 3D scene in real time. Hundreds of
            pieces drift in the void, then assemble into a single form at the
            heart of the page — and disperse again as you keep going.
          </p>
        </section>

        <section>
          <span className="eyebrow reveal">At the midpoint</span>
          <h2 className="reveal">
            One confident <span className="gradient">hero moment.</span>
          </h2>
          <p className="lead reveal">
            Use this as a landing hero: the form locks together exactly when the
            headline lands, then breaks apart as the visitor scrolls into the
            rest of the story.
          </p>
        </section>

        <section>
          <span className="eyebrow reveal">Make it yours</span>
          <h2 className="reveal">
            Swap the shape, colour
            <br />
            and <span className="gradient">copy — ship it.</span>
          </h2>
          <p className="lead reveal">
            Change the assembled target shape, the material, and the words. Drop
            in a Higgsfield hero video behind it and you have a pitch-ready
            section for a real client.
          </p>
        </section>
      </div>
    </>
  );
}
