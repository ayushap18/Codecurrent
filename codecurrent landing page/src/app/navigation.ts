export const CODECURRENT_GITHUB_URL = "https://github.com/ayushap18/Codecurrent";
export const CODECURRENT_DOCS_URL = `${CODECURRENT_GITHUB_URL}#readme`;
export const CODECURRENT_CHANGELOG_URL = `${CODECURRENT_GITHUB_URL}/releases`;
export const CODECURRENT_ROADMAP_URL = `${CODECURRENT_GITHUB_URL}/issues`;
export const CODECURRENT_CONTACT_URL = `${CODECURRENT_GITHUB_URL}/discussions`;
export const CODECURRENT_TERMS_URL = `${CODECURRENT_GITHUB_URL}/blob/main/README.md`;
export const CODECURRENT_PRIVACY_URL = `${CODECURRENT_GITHUB_URL}/blob/main/README.md`;
export const CODECURRENT_SECURITY_URL = `${CODECURRENT_GITHUB_URL}/blob/main/SECURITY.md`;

export function scrollToSection(sectionId: string) {
  const section = document.getElementById(sectionId);
  if (!section) return;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function focusRepoInput() {
  scrollToSection("top");
  window.dispatchEvent(new CustomEvent("codecurrent:focusRepoInput"));
}
