import * as Icons from "react-icons/si";
import type { IconType } from "react-icons";

interface TechStackProps {
  technologies: string[];
}

export default function TechStack({ technologies }: TechStackProps) {
  return (
    <section className="brushed-aluminum instrument-panel">
      <h2 className="instrument-label">Technology Stack</h2>
      <div className="vfd-display vfd-copy">
        {technologies.map((technology) => {
          const iconName =
            "si" +
            technology
              .replace(/\./g, "dot")
              .replace(/[^a-zA-Z0-9]/g, "")
              .toLowerCase();

          const matchingKey = Object.keys(Icons).find(
            (key) => key.toLowerCase() === iconName
          );

          const Icon = matchingKey
            ? Icons[matchingKey as keyof typeof Icons] as IconType
            : undefined;

          return (
            <div key={technology} className="vfd-technology">
              {Icon && <Icon className="vfd-icon" aria-hidden="true" />}
              <span>{technology}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
