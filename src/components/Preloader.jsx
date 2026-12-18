import { useEffect, useState } from "react";

const particles = Array.from({ length: 16 }, (_, index) => ({
  x: (index * 37 + 11) % 100,
  delay: ((index * 13) % 10) / 10,
  size: 2 + (index % 4),
  duration: 1.6 + ((index * 7) % 6) / 10,
}));

export default function Preloader({ onDone }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("is-booting");
    const leave = window.setTimeout(() => setLeaving(true), 1700);
    const done = window.setTimeout(() => {
      document.documentElement.classList.remove("is-booting");
      onDone();
    }, 2300);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(done);
      document.documentElement.classList.remove("is-booting");
    };
  }, [onDone]);

  return (
    <div className={`preloader${leaving ? " is-leaving" : ""}`} aria-hidden="true">
      <div className="preloader-particles">
        {particles.map((particle, index) => (
          <i key={index} style={{ "--x": `${particle.x}%`, "--delay": `${particle.delay}s`, "--size": `${particle.size}px`, "--duration": `${particle.duration}s` }} />
        ))}
      </div>
      <div className="preloader-brand">
        <div className="preloader-brand-main">
          <span>Kyle</span>
          <span className="accent">Bonachita</span>
        </div>
        <div className="preloader-brand-subtitle">
          <span className="subtitle-line" />
          <span>Personal Portfolio</span>
          <span className="subtitle-line" />
        </div>
      </div>
      <div className="preloader-track"><div className="preloader-fill" /></div>
      <div className="preloader-tagline">
        {["Collect.", "Validate.", "Automate.", "Build."].map((word, index) => (
          <span key={word} style={{ "--w": index }}>{word}</span>
        ))}
      </div>
    </div>
  );
}
