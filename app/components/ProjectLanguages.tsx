import { getLanguages } from "../lib/github";

export default async function ProjectLanguages({
  owner,
  repo,
  declaredLanguages = [],
}: {
  owner: string;
  repo: string;
  declaredLanguages?: string[];
}) {
  const languages = await getLanguages(owner, repo);
  const missingLanguages = declaredLanguages.filter(
    (language) => !languages.some((reported) => reported.language === language)
  );
  const segments = 40;

  return (
    <section className="brushed-aluminum instrument-panel">
      <h2 className="instrument-label">
        Repository Languages
      </h2>

      <div className="vfd-display vfd-copy vfd-languages">
        {languages.map(({ language, percentage }) => (
          <div key={language} className="vfd-language-row">

            <span className="vfd-language-name">
              {language}
            </span>

            <div className="vfd-meter" aria-hidden="true">
              {Array.from({ length: segments }, (_, i) => (
                <div
                  key={i}
                  className={
                    i < Math.round((percentage / 100) * segments)
                      ? "vfd-segment active"
                      : "vfd-segment"
                  }
                />
              ))}
            </div>

            <span className="vfd-percentage">
              {percentage.toFixed(1)}%
            </span>

          </div>
        ))}
        {missingLanguages.map((language) => (
          <div key={language} className="vfd-language-row">
            <span className="vfd-language-name">{language}</span>
            <div aria-hidden="true" />
            <span className="vfd-percentage" title="Used in this project; no GitHub percentage is available yet">
              Used
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}