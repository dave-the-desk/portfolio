import type { IconType } from "react-icons";
import {
  SiAngular,
  SiApachespark,
  SiFirebase,
  SiGit,
  SiIonic,
  SiNodedotjs,
  SiPython,
  SiReact,
  SiTypescript,
  SiWordpress,
} from "react-icons/si";
import {
  FaChartBar,
  FaDatabase,
  FaExchangeAlt,
  FaFileAlt,
  FaLayerGroup,
  FaMusic,
  FaPlug,
  FaProjectDiagram,
  FaSlidersH,
  FaTags,
  FaTools,
} from "react-icons/fa";

interface PositionDisplayProps {
  position: string;
  positionDescription: string;
  skills: string[];
}

const skillIcons: Record<string, IconType> = {
  // Wolf Pack Radio
  "music catalog management": FaMusic,
  "metadata management": FaTags,
  "technical troubleshooting": FaTools,
  "logic pro": FaSlidersH,
  wordpress: SiWordpress,
  react: SiReact,
  "rest apis": FaPlug,
  "technical documentation": FaFileAlt,

  // Atlas
  typescript: SiTypescript,
  angular: SiAngular,
  ionic: SiIonic,
  firebase: SiFirebase,
  "node.js": SiNodedotjs,
  git: SiGit,

  // Stephen Gould
  python: SiPython,
  "data modeling": FaProjectDiagram,
  "extract, transform, load (etl)": FaExchangeAlt,
  "data warehousing": FaDatabase,
  pyspark: SiApachespark,
  "microsoft fabric": FaLayerGroup,
  "microsoft power bi": FaChartBar,
};

export default function PositionDisplay({
  position,
  positionDescription,
  skills,
}: PositionDisplayProps) {
  return (
    <section className="brushed-aluminum instrument-panel position-panel">
      <h2 className="instrument-label">Position &amp; Skills</h2>

      <div className="vfd-display vfd-copy position-vfd-display">
        <div className="position-content">
          <h3 className="position-title">{position}</h3>

          <p className="position-description">
            {positionDescription}
          </p>
        </div>

        {skills.length > 0 && (
          <div className="position-skills-section">
            <h4 className="position-skills-label">Skills</h4>

            <ul className="position-skills">
              {skills.map((skill) => {
                const Icon = skillIcons[skill.trim().toLowerCase()] ?? FaTools;

                return (
                  <li key={skill} className="vfd-technology position-skill">
                    <Icon className="vfd-icon" aria-hidden="true" />
                    <span>{skill}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
