import { readFileSync } from "node:fs";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import { FaEnvelope, FaExternalLinkAlt, FaLinkedin } from "react-icons/fa";
import { SiGithub } from "react-icons/si";

export default function Bio() {
  const bio = readFileSync(
    path.join(
      process.cwd(),
      "app",
      "content",
      "public",
      "bio",
      "bio.md"
    ),
    "utf8"
  );

  return (
    <section className="brushed-aluminum instrument-panel biography w-full">
      <ReactMarkdown>{bio}</ReactMarkdown>
      <div className="job-company-links bio-contact-links">
        <a
          href="https://www.linkedin.com/in/david-riede-420a0b24b/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaLinkedin aria-hidden="true" />
          <span>LinkedIn</span>
          <FaExternalLinkAlt aria-hidden="true" />
        </a>
        <a
          href="https://github.com/dave-the-desk/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <SiGithub aria-hidden="true" />
          <span>GitHub</span>
          <FaExternalLinkAlt aria-hidden="true" />
        </a>
        <a href="mailto:david.v.riede@gmail.com">
          <FaEnvelope aria-hidden="true" />
          <span>david.v.riede@gmail.com</span>
        </a>
      </div>
    </section>
  );
}
