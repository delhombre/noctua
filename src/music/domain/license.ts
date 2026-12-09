const creativeCommonsPath = /^\/licenses\/([a-z-]+)(?:\/(\d+(?:\.\d+)?))?\/?$/;

/**
 * Names a Creative Commons licence from its deed URL, such as
 * `http://creativecommons.org/licenses/by-nc-nd/3.0/` -> `CC BY-NC-ND 3.0`.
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

  if (url.hostname !== "creativecommons.org") {
    return;
  }

  const match = creativeCommonsPath.exec(url.pathname);
  if (!match) {
    return;
  }

  const [, terms, version] = match;
  const name = `CC ${terms?.toUpperCase()}`;

  return version ? `${name} ${version}` : name;
};
