const fs = require("node:fs");
const { PNG } = require("pngjs");

const [, , inputPath, outputPath] = process.argv;

if (!inputPath || !outputPath) {
  throw new Error("Usage: node scripts/mask-icon.cjs <input.png> <output.png>");
}

const source = PNG.sync.read(fs.readFileSync(inputPath));
const output = new PNG({ width: source.width, height: source.height });

const radius = Math.round(source.width * 0.185);
const feather = Math.max(1, Math.round(source.width * 0.008));
const minX = 0;
const minY = 0;
const maxX = source.width - 1;
const maxY = source.height - 1;

for (let y = 0; y < source.height; y += 1) {
  for (let x = 0; x < source.width; x += 1) {
    const idx = (source.width * y + x) << 2;
    const alpha = roundedRectAlpha(x, y);

    output.data[idx] = source.data[idx];
    output.data[idx + 1] = source.data[idx + 1];
    output.data[idx + 2] = source.data[idx + 2];
    output.data[idx + 3] = alpha;
  }
}

fs.writeFileSync(outputPath, PNG.sync.write(output));

function roundedRectAlpha(x, y) {
  const left = x < minX + radius;
  const right = x > maxX - radius;
  const top = y < minY + radius;
  const bottom = y > maxY - radius;

  if (!(left || right) || !(top || bottom)) {
    return 255;
  }

  const cx = left ? minX + radius : maxX - radius;
  const cy = top ? minY + radius : maxY - radius;
  const distance = Math.hypot(x - cx, y - cy);
  const edgeDistance = radius - distance;

  if (edgeDistance >= feather) {
    return 255;
  }

  if (edgeDistance <= 0) {
    return 0;
  }

  return Math.round((edgeDistance / feather) * 255);
}
