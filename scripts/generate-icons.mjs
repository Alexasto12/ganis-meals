// Genera los iconos PWA a partir de un SVG doodle (llama de racha sobre papel).
// Uso: npm run icons  (los PNG generados se comitean al repo)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const iconSvg = (padding = 0) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-padding} ${-padding} ${512 + padding * 2} ${512 + padding * 2}">
  <rect x="${-padding}" y="${-padding}" width="${512 + padding * 2}" height="${512 + padding * 2}" fill="#fdf6ec"/>
  <g fill="#e8dcc8">
    ${[64, 160, 256, 352, 448]
      .map((y) =>
        [64, 160, 256, 352, 448]
          .map((x) => `<circle cx="${x}" cy="${y}" r="7"/>`)
          .join(""),
      )
      .join("")}
  </g>
  <path d="M264 48 C288 112 360 152 372 240 C384 332 336 432 264 460 C188 436 132 352 144 264 C152 208 184 180 200 132 C214 160 236 180 248 172 C240 132 250 84 264 48 Z"
    fill="#ff8a3d" stroke="#33302e" stroke-width="22" stroke-linejoin="round"/>
  <path d="M260 256 C284 288 300 316 292 352 C284 388 264 406 252 408 C228 400 208 368 214 332 C220 302 244 280 260 256 Z"
    fill="#ffc940" stroke="#33302e" stroke-width="14" stroke-linejoin="round"/>
</svg>`;

const outputs = [
  { file: "public/icons/icon-192.png", size: 192, padding: 0 },
  { file: "public/icons/icon-512.png", size: 512, padding: 0 },
  // Maskable: la zona segura es el 80% central, así que añadimos margen.
  { file: "public/icons/maskable-512.png", size: 512, padding: 108 },
  { file: "app/apple-icon.png", size: 180, padding: 20 },
  { file: "app/icon.png", size: 64, padding: 0 },
];

await mkdir("public/icons", { recursive: true });
for (const { file, size, padding } of outputs) {
  await sharp(Buffer.from(iconSvg(padding))).resize(size, size).png().toFile(file);
  console.log(`✓ ${file} (${size}x${size})`);
}
