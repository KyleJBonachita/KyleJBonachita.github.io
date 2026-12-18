import { useCallback, useEffect, useRef, useState } from "react";
import ParticleField from "./components/ParticleField";
import Preloader from "./components/Preloader";
import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Certifications from "./components/Certifications";
import Profiles from "./components/Profiles";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ResumeModal from "./components/ResumeModal";

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

const hasBooted = () => {
  try { return sessionStorage.getItem("kb-booted") === "1"; } catch { return false; }
};

export default function App() {
  const reducedMotion = useReducedMotion();
  const [booted, setBooted] = useState(() => reducedMotion || hasBooted());
  const [resumeOpen, setResumeOpen] = useState(false);
  const progressRef = useRef(null);

  const finishBoot = useCallback(() => {
    try { sessionStorage.setItem("kb-booted", "1"); } catch { /* storage unavailable */ }
    setBooted(true);
  }, []);
  const openResume = useCallback(() => setResumeOpen(true), []);
  const closeResume = useCallback(() => setResumeOpen(false), []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current?.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const scopes = [...document.querySelectorAll("[data-section], [data-loop-scope]")];
    const screenObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-onscreen", entry.isIntersecting));
    }, { rootMargin: "10% 0px 10% 0px" });
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    scopes.forEach((scope) => screenObserver.observe(scope));
    document.querySelectorAll(".reveal, .reveal-card").forEach((element) => revealObserver.observe(element));
    return () => { screenObserver.disconnect(); revealObserver.disconnect(); };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="scroll-progress" ref={progressRef} aria-hidden="true" />
      <ParticleField reducedMotion={reducedMotion} paused={resumeOpen} />
      {!booted && <Preloader onDone={finishBoot} />}
      <Navigation />
      <main id="main">
        <Hero ready={booted} reducedMotion={reducedMotion} onResume={openResume} />
        <About />
        <Experience reducedMotion={reducedMotion} />
        <Projects />
        <Skills reducedMotion={reducedMotion} />
        <Certifications onViewResume={openResume} />
        <Profiles />
        <Contact />
      </main>
      <Footer />
      <ResumeModal open={resumeOpen} onClose={closeResume} />
    </>
  );
}
