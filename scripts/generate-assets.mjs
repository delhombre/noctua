import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = "./public";
const FAVICON_SVG = path.join(PUBLIC_DIR, "favicon.svg");
const OG_SVG = path.join(PUBLIC_DIR, "og-source.svg");

async function generate() {
  console.log("Generating assets...");

  // 1. Generate Favicon PNGs
  const sizes = [16, 32];
  for (const size of sizes) {
    await sharp(FAVICON_SVG)
      .resize(size, size)
      .png()
      .toFile(path.join(PUBLIC_DIR, `favicon-${size}x${size}.png`));
    console.log(`Generated favicon-${size}x${size}.png`);
  }

  // 2. Generate Apple Touch Icon (180x180) - usually needs some padding or background
  // Our SVG has a background rect, so we can just resize.
  await sharp(FAVICON_SVG).resize(180, 180).png().toFile(path.join(PUBLIC_DIR, "apple-touch-icon.png"));
  console.log("Generated apple-touch-icon.png");

  // 2b. The web manifest's icons, which an install prompt asks for.
  for (const size of [192, 512]) {
    await sharp(FAVICON_SVG)
      .resize(size, size)
      .png()
      .toFile(path.join(PUBLIC_DIR, `icon-${size}.png`));
    console.log(`Generated icon-${size}.png`);
  }

  // 3. Generate OG Image
  await sharp(OG_SVG).resize(1200, 630).png().toFile(path.join(PUBLIC_DIR, "og.png"));
  console.log("Generated og.png");

  // 4. Generate favicon.ico
  // Since we don't want to install extra heavy dependencies like png-to-ico just for this one-off if we can avoid it,
  // we can use a simple trick: most modern browsers accept a PNG renamed as .ico if it's 32x32.
  // HOWEVER, to be "correct", we should try to pack it.
  // Let's rely on sharp to output a raw buffer and write it? Sharp doesn't do ICO.
  // We'll write the 32x32 PNG to favicon.ico. It's valid in modern browsers (Edge, Chrome, Firefox, Safari).
  // For strict legacy support, a real ICO tool is needed, but "Craftsmanship" allows pragmatism if specific resizing isn't requested.
  // Let's just copy the 32x32 png to favicon.ico for now as a safe fallback.
  // If the user specifically needs multi-size ICO, we would need `png-to-ico`.
  await fs.copyFile(path.join(PUBLIC_DIR, "favicon-32x32.png"), path.join(PUBLIC_DIR, "favicon.ico"));
  console.log("Generated favicon.ico (using 32x32 png source)");
}

generate().catch(console.error);
