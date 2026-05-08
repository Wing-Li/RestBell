const fs = require("node:fs");
const { PNG } = require("pngjs");

const [, , inputPath, outputPath] = process.argv;

if (!inputPath || !outputPath) {
  throw new Error("Usage: node scripts/clear-edge-white.cjs <input.png> <output.png>");
}

const image = PNG.sync.read(fs.readFileSync(inputPath));
const seen = new Uint8Array(image.width * image.height);
const stack = [];

for (let x = 0; x < image.width; x += 1) {
  stack.push([x, 0], [x, image.height - 1]);
}

for (let y = 0; y < image.height; y += 1) {
  stack.push([0, y], [image.width - 1, y]);
}

while (stack.length > 0) {
  const point = stack.pop();
  if (!point) {
    continue;
  }

  const [x, y] = point;
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) {
    continue;
  }

  const pos = y * image.width + x;
  if (seen[pos]) {
    continue;
  }

  seen[pos] = 1;
  const idx = pos << 2;
  const r = image.data[idx];
  const g = image.data[idx + 1];
  const b = image.data[idx + 2];
  const a = image.data[idx + 3];

  if (a < 8 || (r > 238 && g > 238 && b > 232)) {
    image.data[idx + 3] = 0;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

fs.writeFileSync(outputPath, PNG.sync.write(image));
