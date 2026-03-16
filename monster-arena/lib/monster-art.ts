// Deterministic pixel-art style SVG monster generator
// Used when no Replicate key is present

function seededRandom(seed: string) {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0
  }
  return () => {
    h ^= h << 13; h ^= h >> 17; h ^= h << 5
    return ((h >>> 0) / 4294967296)
  }
}

const PALETTES = [
  ['#2ecc40', '#01ff70', '#0d2b1a', '#3d9970'],  // acid green
  ['#ff4136', '#ff851b', '#3d0a00', '#85144b'],  // fire orange
  ['#7fdbff', '#0074d9', '#001f3f', '#39cccc'],  // electric blue
  ['#b10dc9', '#f012be', '#1a001a', '#ff41b4'],  // poison purple
  ['#dddddd', '#aaaaaa', '#333333', '#ffffff'],  // platinum
]

export function generateMonsterSvg(seed: string, size = 200): string {
  const rng = seededRandom(seed)
  const palette = PALETTES[Math.floor(rng() * PALETTES.length)]
  const [c1, c2, bg, c3] = palette

  const px = 10 // pixel size
  const grid = 12 // grid cells

  // Generate a symmetrical pixel pattern (mirrored horizontally)
  const half = Math.ceil(grid / 2)
  const pixels: boolean[][] = Array.from({ length: grid }, () =>
    Array.from({ length: half }, () => rng() > 0.45)
  )

  let rects = ''
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < half; x++) {
      if (pixels[y][x]) {
        const col = rng() > 0.7 ? c2 : rng() > 0.5 ? c3 : c1
        // Left side
        rects += `<rect x="${x * px + 20}" y="${y * px + 20}" width="${px}" height="${px}" fill="${col}"/>`
        // Mirror right side
        const mirrorX = (grid - 1 - x)
        rects += `<rect x="${mirrorX * px + 20}" y="${y * px + 20}" width="${px}" height="${px}" fill="${col}"/>`
      }
    }
  }

  // Add glowing eyes
  const eyeY = 2 + Math.floor(rng() * 3)
  const eyeX1 = 3 + Math.floor(rng() * 2)
  const eyeX2 = grid - 1 - eyeX1
  const eyeColor = '#ff0' 

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${grid * px + 40} ${grid * px + 40}">
  <rect width="100%" height="100%" fill="${bg}" rx="4"/>
  ${rects}
  <rect x="${eyeX1 * px + 20}" y="${eyeY * px + 20}" width="${px}" height="${px}" fill="${eyeColor}"/>
  <rect x="${eyeX2 * px + 20}" y="${eyeY * px + 20}" width="${px}" height="${px}" fill="${eyeColor}"/>
  <filter id="glow">
    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
    <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</svg>`
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}
