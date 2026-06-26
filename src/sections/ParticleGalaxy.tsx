import { useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 6000;
const RADIUS = 5;
const BRANCHES = 3;
const SPIN = 1.1;
const SCATTER = 16;

const ease = (x: number) => 1 - Math.pow(1 - x, 3); // easeOutCubic

function build() {
  const target = new Float32Array(COUNT * 3);
  const scattered = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const inside = new THREE.Color("#ffb070");
  const outside = new THREE.Color("#2de2e6");
  const c = new THREE.Color();

  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const r = Math.random() * RADIUS;
    const branchAngle = ((i % BRANCHES) / BRANCHES) * Math.PI * 2;
    const spinAngle = r * SPIN;

    const rand = () =>
      Math.pow(Math.random(), 3) *
      (Math.random() < 0.5 ? 1 : -1) *
      0.5 *
      r;

    target[i3] = Math.cos(branchAngle + spinAngle) * r + rand();
    target[i3 + 1] = rand() * 0.6;
    target[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + rand();

    scattered[i3] = (Math.random() - 0.5) * SCATTER;
    scattered[i3 + 1] = (Math.random() - 0.5) * SCATTER;
    scattered[i3 + 2] = (Math.random() - 0.5) * SCATTER;

    c.copy(inside).lerp(outside, r / RADIUS);
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }
  return { target, scattered, colors };
}

function Galaxy({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null!);
  const geomRef = useRef<THREE.BufferGeometry>(null!);
  const { target, scattered, colors } = useMemo(build, []);
  // Working positions start scattered.
  const positions = useMemo(() => scattered.slice(), [scattered]);
  const damped = useRef(0);

  useFrame((state, delta) => {
    damped.current = THREE.MathUtils.damp(
      damped.current,
      progressRef.current,
      3,
      delta
    );
    const t = ease(THREE.MathUtils.clamp(damped.current, 0, 1));

    // `positions` is the same array bound to the attribute below — mutate in place.
    for (let i = 0; i < positions.length; i++) {
      positions[i] = scattered[i] + (target[i] - scattered[i]) * t;
    }
    const attr = geomRef.current.attributes.position as THREE.BufferAttribute;
    attr.needsUpdate = true;

    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.08 + t * 0.6;
      groupRef.current.rotation.x = (1 - t) * 0.4;
    }
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry ref={geomRef}>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.045}
          sizeAttenuation
          vertexColors
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          transparent
        />
      </points>
    </group>
  );
}

export default function ParticleGalaxy({
  progressRef,
}: {
  progressRef: MutableRefObject<number>;
}) {
  return (
    <>
      <div className="canvas-wrap">
        <Canvas
          camera={{ position: [0, 3.5, 7], fov: 45 }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <color attach="background" args={["#05060a"]} />
          <Galaxy progressRef={progressRef} />
        </Canvas>
      </div>

      <div className="content">
        <section>
          <span className="eyebrow reveal">Particle Field · Section 03</span>
          <h1 className="reveal">
            Thousands of points,
            <br />
            <span className="gradient">one form.</span>
          </h1>
          <p className="lead reveal">
            Six thousand particles drift in the dark, then spiral into a galaxy
            as you scroll. The same technique can spell a word, trace a logo, or
            reveal a product silhouette.
          </p>
        </section>

        <section>
          <span className="eyebrow reveal">Scroll to resolve</span>
          <h2 className="reveal">
            Chaos resolving into
            <span className="gradient"> order.</span>
          </h2>
          <p className="lead reveal">
            Particles ease from scatter to their target positions on scroll —
            additive blending gives the glow, colour runs warm in the core to
            cool at the edges.
          </p>
        </section>

        <section>
          <span className="eyebrow reveal">Retarget it</span>
          <h2 className="reveal">
            Point them at
            <br />
            <span className="gradient">any shape you like.</span>
          </h2>
          <p className="lead reveal">
            The target is just a set of coordinates. Sample them from text, an
            SVG path, or a 3D model and the field assembles into that instead.
          </p>
        </section>
      </div>
    </>
  );
}
