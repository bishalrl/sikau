/**
 * Move paid e-book.pdf out of /public into data/private/site.
 * Run on the server after deploy:
 *   node scripts/secure-site-pdf.mjs
 */
import { access, copyFile, mkdir, unlink } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const publicPdf = path.join(root, "public", "rajuimageandqr", "e-book.pdf");
const privateDir = path.join(root, "data", "private", "site");
const privatePdf = path.join(privateDir, "e-book.pdf");

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

await mkdir(privateDir, { recursive: true });

if (await exists(publicPdf)) {
  if (!(await exists(privatePdf))) {
    await copyFile(publicPdf, privatePdf);
    console.log("Copied e-book.pdf → data/private/site/");
  }
  await unlink(publicPdf);
  console.log("Removed public/rajuimageandqr/e-book.pdf");
} else if (await exists(privatePdf)) {
  console.log("Private PDF already in place.");
} else {
  console.warn("WARNING: e-book.pdf not found in public or private paths yet.");
}
