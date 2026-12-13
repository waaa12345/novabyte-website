// Light logo for dark mode: the black ink becomes #F5F5F5, the orange dot and the transparency stay exactly as they are.
import sharp from 'sharp';
const src = process.argv[2], out = process.argv[3];
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let ink = 0;
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  if (sat < 40 && data[i + 3] > 0) { // neutral pixel: the black lettering (anti-aliased edges keep their alpha)
    data[i] = data[i + 1] = data[i + 2] = 245; ink++;
  }
}
await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(out);
console.log(out, info.width, info.height, 'ink px', ink);
