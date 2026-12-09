const creativeCommonsHosts = new Set(["creativecommons.org", "www.creativecommons.org"]);
const creativeCommonsPath = /^\/licenses\/([a-z-]+)(?:\/(\d+(?:\.\d+)?)(?:\/([a-z]{2}))?)?\/?$/;

/**
 * Names a Creative Commons licence from its deed URL, such as
 * `http://creativecommons.org/licenses/by-nc-nd/3.0/` -> `CC BY-NC-ND 3.0`, or with a ported licence
 * `.../by-nc-sa/3.0/es/` -> `CC BY-NC-SA 3.0 ES`.
 * Returns undefined for anything that is not a Creative Commons deed.
 */
export const describeLicense = (licenseUrl: string | undefined): string | undefined => {
  if (!licenseUrl) {
    return;
  }

  let url: URL;
  try {
    url = new URL(licenseUrl);
  } catch {
    return;
  }

  if (!creativeCommonsHosts.has(url.hostname)) {
    return;
  }

  const match = creativeCommonsPath.exec(url.pathname);
  if (!match) {
    return;
  }

  const [, terms, version, jurisdiction] = match;

  return ["CC", terms?.toUpperCase(), version, jurisdiction?.toUpperCase()].filter(Boolean).join(" ");
};
