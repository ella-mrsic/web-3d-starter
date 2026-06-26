import type { FC, MutableRefObject } from "react";
import ScrollAssemble from "./ScrollAssemble";
import ObjectSpinner from "./ObjectSpinner";
import ParticleGalaxy from "./ParticleGalaxy";

export type SectionProps = { progressRef: MutableRefObject<number> };
export type SectionMeta = {
  id: string;
  title: string;
  blurb: string;
  Component: FC<SectionProps>;
};

/** Every reusable interactive section in the library. */
export const sections: SectionMeta[] = [
  {
    id: "scroll-assemble",
    title: "Scroll Assemble",
    blurb:
      "Scattered fragments assemble into a sphere at the midpoint, then disperse. A confident landing hero.",
    Component: ScrollAssemble,
  },
  {
    id: "object-spinner",
    title: "Object Spinner",
    blurb:
      "A glossy hero object that rotates, tilts and breathes on scroll. Spotlight a product or brand mark.",
    Component: ObjectSpinner,
  },
  {
    id: "particle-galaxy",
    title: "Particle Galaxy",
    blurb:
      "Six thousand particles drift, then spiral into a glowing galaxy as you scroll. Chaos into order.",
    Component: ParticleGalaxy,
  },
];

export const getSection = (id: string): SectionMeta | null =>
  sections.find((s) => s.id === id) ?? null;
