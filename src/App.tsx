import { useEffect, useState } from "react";
import { useScrollProgress } from "./useScroll";
import { getSection } from "./sections";
import Gallery from "./sections/Gallery";

const readId = () => window.location.hash.replace("#", "") || null;

export default function App() {
  const [activeId, setActiveId] = useState<string | null>(readId());

  useEffect(() => {
    const onHash = () => setActiveId(readId());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Hook runs unconditionally; re-inits scroll/Lenis when the section changes.
  const progressRef = useScrollProgress(activeId);

  const section = activeId ? getSection(activeId) : null;

  if (!section) return <Gallery />;

  const Section = section.Component;
  return (
    <>
      <a className="back-link" href="#">
        ← All sections
      </a>
      <Section progressRef={progressRef} />
      <div className="scroll-hint">Scroll ↓</div>
    </>
  );
}
