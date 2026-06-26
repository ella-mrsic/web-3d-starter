import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sets up smooth scrolling (Lenis) + GSAP reveal-on-scroll and returns a
 * stable 0..1 ref of how far down the page we are. Re-initialises whenever the
 * active section changes so each section starts at the top with fresh triggers.
 *
 * The whole-page scroll value is what each 3D scene reads to drive its motion —
 * because only one section is mounted at a time, page-scroll == section-scroll.
 */
export function useScrollProgress(activeId: string | null) {
  const progressRef = useRef(0);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    // Exposed so the screenshot script can jump to exact scroll positions.
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current = max > 0 ? window.scrollY / max : 0;
    };
    lenis.on("scroll", update);

    let rafId = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      ScrollTrigger.update();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    // Start every section at the top.
    lenis.scrollTo(0, { immediate: true });
    progressRef.current = 0;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.set(el, { opacity: 0, y: 40 });
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });
    });

    update();
    ScrollTrigger.refresh();

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      ctx.revert();
    };
  }, [activeId]);

  return progressRef;
}
