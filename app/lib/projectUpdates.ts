import { readFileSync } from "node:fs";
import path from "node:path";

export function parseProjectUpdates(markdown: string) {
  let lastUpdated = "November 2026";
  let inactive = false;
  let inUpdates = false;
  let fence = "";
  // shortcut: dates use Month D, YYYY headings; expand if article conventions change.
  const dateHeading = /^(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}$/;

  for (const line of markdown.split(/\r?\n/)) {
    const delimiter = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (delimiter && delimiter[1][0] === fence[0] &&
          delimiter[1].length >= fence.length && !delimiter[2].trim()) {
        fence = "";
      }
      continue;
    }
    if (delimiter) {
      fence = delimiter[1];
      continue;
    }

    const heading = line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*$/);
    if (!heading) continue;
    const level = heading[1].length;
    const title = heading[2].replace(/\s+#+\s*$/, "");
    if (level <= 2) inUpdates = level === 2 && title === "Updates";
    if (level === 3 && title === "NoProgressForNow") inactive = true;
    if (inUpdates && level === 3 && dateHeading.test(title)) lastUpdated = title;
  }

  return { lastUpdated, inactive };
}

export function getProjectUpdates(slug: string) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(slug)) {
    throw new Error("Invalid article path");
  }
  let markdown = "";
  try {
    markdown = readFileSync(path.join(
      process.cwd(), "app", "content", "public", slug, `${slug}.md`
    ), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return parseProjectUpdates(markdown);
}
