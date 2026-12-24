export const siteTitle = 'Jubelio App Store Developers';
export const siteTagline = 'Build apps on Jubelio merchant data';

export function pageMeta(title: string, description?: string) {
  return [
    {title: `${title} | ${siteTitle}`},
    ...(description ? [{name: 'description', content: description}] : []),
  ];
}

// Prefixes a path of public/ or a static data file with the base path the site is served under.
export const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;
