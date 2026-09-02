import fs from "node:fs";
import sharp from "sharp";
import toIco from "to-ico";

const svgPath = "src/app/icon.svg";

async function main() {
  const svg = fs.readFileSync(svgPath);

  await sharp(svg).resize(96, 96).png().toFile("src/app/icon.png");
  await sharp(svg).resize(180, 180).png().toFile("src/app/apple-icon.png");

  const pngs = await Promise.all(
    [16, 32, 48].map((size) => sharp(svg).resize(size, size).png().toBuffer()),
  );
  fs.writeFileSync("src/app/favicon.ico", await toIco(pngs));

  console.log("Generated icon.png, apple-icon.png, and favicon.ico from icon.svg");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
