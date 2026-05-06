export const CODECURRENT_GITHUB_URL = "https://github.com/ayushap18/Codecurrent";
export const CODECURRENT_DOCS_URL = `${CODECURRENT_GITHUB_URL}#readme`;
export const CODECURRENT_CHANGELOG_URL = `${CODECURRENT_GITHUB_URL}/releases`;
export const CODECURRENT_ROADMAP_URL = `${CODECURRENT_GITHUB_URL}/issues`;
export const CODECURRENT_CONTACT_URL = `${CODECURRENT_GITHUB_URL}/discussions`;
export const CODECURRENT_TERMS_URL = `${CODECURRENT_GITHUB_URL}/blob/main/README.md`;
export const CODECURRENT_PRIVACY_URL = `${CODECURRENT_GITHUB_URL}/blob/main/README.md`;
export const CODECURRENT_SECURITY_URL = `${CODECURRENT_GITHUB_URL}/blob/main/SECURITY.md`;
const MAIN_APP_URL = import.meta.env.VITE_MAIN_APP_URL?.trim() || "./app.html";

export function scrollToSection(sectionId: string) {
  const section = document.getElementById(sectionId);
  if (!section) return;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function focusRepoInput() {
  scrollToSection("top");
  window.dispatchEvent(new CustomEvent("codecurrent:focusRepoInput"));
}

export function parseRepoSlug(input: string) {
  const normalized = input.trim();
  if (!normalized) return null;
  const githubMatch = normalized.match(
    /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)(?:[/?#].*)?$/i
  );
  const candidate = githubMatch ? githubMatch[1] : normalized;
  const slugMatch = candidate.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (!slugMatch) return null;
  return `${slugMatch[1]}/${slugMatch[2].replace(/\.git$/i, "")}`;
}

export function buildMainAppAnalysisUrl(repoSlug: string, launchId?: string) {
  const url = new URL(MAIN_APP_URL, window.location.href);
  url.search = "";
  url.searchParams.set("repo", repoSlug);
  url.searchParams.set("run", "1");
  if (launchId) url.searchParams.set("launch", launchId);
  return url.toString();
}

export async function repoLikelyExists(repoSlug: string, token?: string) {
  const response = await fetch(`https://api.github.com/repos/${repoSlug}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (response.status === 404) return false;
  return true;
}
