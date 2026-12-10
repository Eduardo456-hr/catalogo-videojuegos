const localAssets = import.meta.glob('./*.{png,jpg,jpeg,webp,svg}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\bii\b/g, '2')
    .replace(/\biii\b/g, '3')
    .replace(/\biv\b/g, '4')
    .replace(/[^a-z0-9]/g, '');
}

function buildFallbackCover(title: string, genre: string): string {
  const safeTitle = title.replace(/[<>&"]/g, '').slice(0, 26);
  const safeGenre = genre.replace(/[<>&"]/g, '').slice(0, 16);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1a2229"/>
        <stop offset="100%" stop-color="#26323b"/>
      </linearGradient>
    </defs>
    <rect width="480" height="270" fill="url(#g)"/>
    <rect x="24" y="24" width="432" height="222" rx="14" fill="none" stroke="#7cff6b" stroke-opacity="0.35" stroke-width="2"/>
    <text x="44" y="76" fill="#7cff6b" font-family="system-ui, sans-serif" font-size="15" font-weight="700">${safeGenre.toUpperCase()}</text>
    <text x="44" y="146" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="24" font-weight="700">${safeTitle}</text>
    <text x="44" y="206" fill="#aab7c4" font-family="system-ui, sans-serif" font-size="14">GameVault · Catálogo Digital</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getGameCover(titulo: string, genero: string): string {
  const gameKey = normalizeKey(titulo);

  for (const [path, url] of Object.entries(localAssets)) {
    const fileName = path.replace(/^\.\//, '').replace(/\.[^/.]+$/, '');
    const fileKey = normalizeKey(fileName);

    if (['react', 'vite', 'hero'].includes(fileKey) || fileKey.length < 2) continue;

    if (
      fileKey === gameKey ||
      gameKey.includes(fileKey) ||
      fileKey.includes(gameKey)
    ) {
      return url;
    }
  }

  return buildFallbackCover(titulo, genero);
}