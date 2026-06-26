import { sections } from "./index";

/** Landing index — links to each interactive section by URL hash. */
export default function Gallery() {
  return (
    <div className="gallery">
      <header className="gallery__head">
        <span className="eyebrow">Interactive 3D · Section Library</span>
        <h1>
          Drop-in <span className="gradient">3D sections.</span>
        </h1>
        <p className="lead">
          Reusable scroll-driven WebGL blocks built on React Three Fiber, GSAP
          and Lenis. Open one, scroll through it, then copy the file into a
          client site.
        </p>
      </header>

      <div className="gallery__grid">
        {sections.map((s, i) => (
          <a key={s.id} className="gallery__card" href={`#${s.id}`}>
            <span className="gallery__num">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h2>{s.title}</h2>
            <p>{s.blurb}</p>
            <span className="gallery__cta">Open section →</span>
          </a>
        ))}
      </div>
    </div>
  );
}
