export function extractPalette(img: HTMLImageElement, k: number = 5): string[] {
  const w = 80, h = Math.max(1, Math.round((img.height / img.width) * 80));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const buckets = new Map<string, number>();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const q = (x: number) => Math.round(x / 32) * 32; // quantize to 8 levels
    const key = `${q(r)},${q(g)},${q(b)}`;
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }
  const sorted = Array.from(buckets.entries()).sort((a, b) => b[1] - a[1]).slice(0, k);
  return sorted.map(([key]) => {
    const [r, g, b] = key.split(',').map(Number);
    return `#${(1 << 24 | (r << 16) | (g << 8) | b).toString(16).slice(1).padStart(6, '0')}`;
  });
}
