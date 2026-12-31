export async function getLanguages(owner: string, repo: string) {
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/languages`,
    {
      next: { revalidate: 3600 }
    }
  );

  // GitHub returns 404 for private repositories viewed without credentials.
  if (response.status === 404) return [];

  if (!response.ok) {
    throw new Error("Failed to fetch repository languages");
  }

  const languages: Record<string, number> = await response.json();

  const total = Object.values(languages).reduce(
    (sum, bytes) => sum + bytes, 0
  );

  return Object.entries(languages)
    .map(([language, bytes]) => ({
      language,
      percentage: (bytes / total) * 100
    }))
    .sort((a, b) => b.percentage - a.percentage);
}