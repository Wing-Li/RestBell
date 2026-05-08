const fs = require("node:fs");
const { PNG } = require("pngjs");

const [, , inputPath, outputPath] = process.argv;

if (!inputPath || !outputPath) {
  throw new Error("Usage: node scripts/trim-icon-white-margin.cjs <input.png> <output.png>");
}

const source = PNG.sync.read(fs.readFileSync(inputPath));
let minX = source.width;
let minY = source.height;
let maxX = 0;
let maxY = 0;

for (let y = 0; y < source.height; y += 1) {
  for (let x = 0; x < source.width; x += 1) {
    const idx = (source.width * y + x) << 2;
    const r = source.data[idx];
    const g = source.data[idx + 1];
    const b = source.data[idx + 2];
    const a = source.data[idx + 3];

    if (a > 8 && !(r > 246 && g > 246 && b > 246)) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
}

const width = maxX - minX + 1;
const height = maxY - minY + 1;
const size = Math.max(width, height);
const offsetX = Math.floor((size - width) / 2);
const offsetY = Math.floor((size - height) / 2);
const output = new PNG({ width: size, height: size });

for (let y = 0; y < size; y += 1) {
  for (let x = 0; x < size; x += 1) {
    const sourceX = minX + x - offsetX;
    const sourceY = minY + y - offsetY;
    const outIdx = (size * y + x) << 2;

    if (sourceX < 0 || sourceY < 0 || sourceX >= source.width || sourceY >= source.height) {
      output.data[outIdx] = 255;
      output.data[outIdx + 1] = 255;
      output.data[outIdx + 2] = 255;
      output.data[outIdx + 3] = 0;
      continue;
    }

    const sourceIdx = (source.width * sourceY + sourceX) << 2;
    output.data[outIdx] = source.data[sourceIdx];
    output.data[outIdx + 1] = source.data[sourceIdx + 1];
    output.data[outIdx + 2] = source.data[sourceIdx + 2];
    output.data[outIdx + 3] = source.data[sourceIdx + 3];
  }
}

fs.writeFileSync(outputPath, PNG.sync.write(output));
