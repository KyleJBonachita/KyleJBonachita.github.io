import { useEffect, useRef, useState } from "react";
import { MonitorSmartphone, Workflow } from "lucide-react";
import { FaDatabase, FaJava, FaWindows } from "react-icons/fa";
import { PiMicrosoftExcelLogoFill, PiMicrosoftTeamsLogoFill } from "react-icons/pi";
import { RiCopilotFill } from "react-icons/ri";
import { TbApi, TbBrandOffice, TbSql } from "react-icons/tb";
import { VscVscode } from "react-icons/vsc";
import {
  SiArduino, SiBootstrap, SiClaude, SiCplusplus, SiCss3, SiDart, SiDjango, SiDocker, SiExpress, SiFigma, SiFlutter, SiGit, SiGithub,
  SiGoogleappsscript, SiGooglegemini, SiGooglesheets, SiHtml5, SiJavascript, SiLaravel, SiMysql, SiNodedotjs, SiOpenai, SiPandas,
  SiPerplexity, SiPhp, SiPostgresql, SiPython, SiReact, SiScikitlearn, SiScipy, SiSteam, SiUbuntu,
} from "react-icons/si";
import { skillFilters } from "../data";

const skills = [
  { name: "Python", category: "languages", Icon: SiPython, color: "#4b8bbe" },
  { name: "JavaScript", category: "languages", Icon: SiJavascript, color: "#f7df1e" },
  { name: "PHP", category: "languages", Icon: SiPhp, color: "#8892bf" },
  { name: "Java", category: "languages", Icon: FaJava, color: "#f89820" },
  { name: "C / C++", category: "languages", Icon: SiCplusplus, color: "#659ad2" },
  { name: "Dart", category: "languages", Icon: SiDart, color: "#2cb7f6" },
  { name: "SQL", category: "languages", Icon: TbSql, color: "#e5e7eb" },
  { name: "HTML5", category: "frontend", Icon: SiHtml5, color: "#e34f26" },
  { name: "CSS3", category: "frontend", Icon: SiCss3, color: "#2f8cf0" },
  { name: "React", category: "frontend", Icon: SiReact, color: "#61dafb" },
  { name: "Bootstrap", category: "frontend", Icon: SiBootstrap, color: "#9b6dff" },
  { name: "Responsive UI", category: "frontend", Icon: MonitorSmartphone, color: "#4ade80" },
  { name: "Node.js", category: "backend", Icon: SiNodedotjs, color: "#68a063" },
  { name: "Express.js", category: "backend", Icon: SiExpress, color: "#ffffff" },
  { name: "Django", category: "backend", Icon: SiDjango, color: "#44b78b" },
  { name: "REST APIs", category: "backend", Icon: TbApi, color: "#4ade80" },
  { name: "Apps Script", category: "backend", Icon: SiGoogleappsscript, color: "#4285f4" },
  { name: "Laravel", category: "framework", Icon: SiLaravel, color: "#ff2d20" },
  { name: "Flutter", category: "framework", Icon: SiFlutter, color: "#47c5fb" },
  { name: "Tkinter", category: "framework", Icon: SiPython, color: "#ffd43b" },
  { name: "Pandas", category: "framework", Icon: SiPandas, color: "#e70488" },
  { name: "Scikit-learn", category: "framework", Icon: SiScikitlearn, color: "#f7931e" },
  { name: "SciPy", category: "framework", Icon: SiScipy, color: "#8caae6" },
  { name: "MySQL", category: "databases", Icon: SiMysql, color: "#5d9cc9" },
  { name: "PostgreSQL", category: "databases", Icon: SiPostgresql, color: "#6c8ef5" },
  { name: "Google Sheets", category: "databases", Icon: SiGooglesheets, color: "#34a853" },
  { name: "Database Design", category: "databases", Icon: FaDatabase, color: "#4ade80" },
  { name: "Git", category: "tools", Icon: SiGit, color: "#f05032" },
  { name: "GitHub", category: "tools", Icon: SiGithub, color: "#ffffff" },
  { name: "Docker", category: "tools", Icon: SiDocker, color: "#2496ed" },
  { name: "VS Code", category: "tools", Icon: VscVscode, color: "#3aa0f3" },
  { name: "Ubuntu", category: "tools", Icon: SiUbuntu, color: "#e95420" },
  { name: "Windows", category: "tools", Icon: FaWindows, color: "#00a4ef" },
  { name: "Power Automate", category: "tools", Icon: Workflow, color: "#3b82f6" },
  { name: "Microsoft Teams", category: "tools", Icon: PiMicrosoftTeamsLogoFill, color: "#7b83eb" },
  { name: "Microsoft Excel", category: "tools", Icon: PiMicrosoftExcelLogoFill, color: "#21a366" },
  { name: "MS Office Suite", category: "tools", Icon: TbBrandOffice, color: "#eb5a2c" },
  { name: "SteamVR / Vive Hub", category: "tools", Icon: SiSteam, color: "#e5e7eb" },
  { name: "Arduino & RFID", category: "tools", Icon: SiArduino, color: "#00979d" },
  { name: "Figma", category: "tools", Icon: SiFigma, color: "#f24e1e" },
  { name: "OpenAI", category: "tools", Icon: SiOpenai, color: "#ffffff" },
  { name: "Google Gemini", category: "tools", Icon: SiGooglegemini, color: "#9b8cff" },
  { name: "Claude AI", category: "tools", Icon: SiClaude, color: "#d97757" },
  { name: "Microsoft Copilot", category: "tools", Icon: RiCopilotFill, color: "#3ba9f5" },
  { name: "Perplexity", category: "tools", Icon: SiPerplexity, color: "#1fb8cd" },
];

export default function Skills({ reducedMotion }) {
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState("all");
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const choose = (next) => {
    if (next === filter) return;
    setFilter(next);
    window.clearTimeout(timer.current);
    if (reducedMotion) {
      setShown(next);
      return;
    }
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setShown(next);
      setLeaving(false);
    }, 220);
  };

  const matches = (skill, value) => value === "all" || skill.category === value;
  const visible = skills.filter((skill) => matches(skill, shown));

  return (
    <section id="skills" className="section skills-section" data-section aria-labelledby="skills-title">
      <h2 id="skills-title" className="section-title">Technical Skills&nbsp;- <span className="accent">Core Expertise!</span></h2>
      <div className="skill-filters" role="group" aria-label="Filter skills by category">
        {skillFilters.map((item) => (
          <button key={item.id} type="button" className={`filter-btn${filter === item.id ? " active" : ""}`} aria-pressed={filter === item.id} onClick={() => choose(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{`Showing ${skills.filter((skill) => matches(skill, filter)).length} skills`}</p>
      <ul className="skill-grid">
        {visible.map((skill, index) => (
          <li key={`${shown}-${skill.name}`} className={`skill-card${leaving && !matches(skill, filter) ? " is-hiding" : ""}`} style={{ "--i": Math.min(index, 14), "--skill": skill.color }}>
            <skill.Icon className="skill-icon" style={{ color: skill.color }} aria-hidden="true" />
            <span>{skill.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
