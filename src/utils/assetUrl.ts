/**
 * Resolves a relative public asset path against Vite's `BASE_URL`
 * (e.g., `'/ai-game-dev-battle-s1-antigravity/'` on GitHub Pages or `'/'` locally),
 * guaranteeing zero double slashes (`//`) and zero root-absolute `/assets/...` 404s.
 */
export function assetUrl(
  relativePath: string,
  baseUrl: string = import.meta.env.BASE_URL,
): string {
  const rawBase = baseUrl.trim();
  const normalizedBase =
    rawBase === '' || /^\/+$/.test(rawBase)
      ? '/'
      : `${rawBase.replace(/\/+$/, '')}/`;

  const trimmedPath = relativePath.trim().replace(/^\/+/, '');
  if (trimmedPath === '') {
    return normalizedBase;
  }

  const suffixIndex = trimmedPath.search(/[?#]/);
  const rawPathname =
    suffixIndex === -1 ? trimmedPath : trimmedPath.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? '' : trimmedPath.slice(suffixIndex);
  const cleanPathname = rawPathname.replace(/\/{2,}/g, '/');

  return `${normalizedBase}${cleanPathname}${suffix}`;
}
