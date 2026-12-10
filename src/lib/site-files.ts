import { access, copyFile, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { contentTypeForFileName } from "@/lib/local-storage";

/** Public brand images only — never include paid PDFs here. */
const PUBLIC_SITE_FILES = new Set([
  "logo.jpeg",
  "ebook-cover.jpeg",
  "bankqr.jpeg",
  "rajuimage1.jpeg",
  "rajuimage2.jpeg",
  "rajuimage3.jpeg",
]);

/** Paid / sensitive files — only via authenticated ebook PDF route. */
const PRIVATE_SITE_FILES = new Set(["e-book.pdf"]);

function isSafeFileName(fileName: string) {
  return Boolean(fileName) && !fileName.includes("..") && !fileName.includes("/") && !fileName.includes("\\");
}

export function getSiteAssetsRoot() {
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "rajuimageandqr");
}

/** Private store outside /public so Next cannot serve paid PDFs as static files. */
export function getPrivateSiteAssetsRoot() {
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "private", "site");
}

export function isPublicSiteAsset(fileName: string) {
  return PUBLIC_SITE_FILES.has(fileName);
}

export function isPrivateSiteAsset(fileName: string) {
  return PRIVATE_SITE_FILES.has(fileName);
}

async function readFromRoots(fileName: string, roots: string[]) {
  for (const root of roots) {
    const absolutePath = path.join(root, fileName);
    const normalizedRoot = path.normalize(root + path.sep);
    if (!path.normalize(absolutePath).startsWith(normalizedRoot)) continue;
    try {
      await access(absolutePath);
      const data = await readFile(absolutePath);
      return {
        data,
        contentType: contentTypeForFileName(fileName),
      };
    } catch {
      // try next
    }
  }
  return null;
}

/** Public brand assets for /api/assets — images only. */
export async function readSiteAsset(fileName: string) {
  if (!isSafeFileName(fileName) || !PUBLIC_SITE_FILES.has(fileName)) {
    return null;
  }
  return readFromRoots(fileName, [getSiteAssetsRoot()]);
}

/** One-time migrate paid PDF out of /public so static hosting cannot expose it. */
export async function ensurePrivateSitePdfMigrated(fileName = "e-book.pdf") {
  if (!PRIVATE_SITE_FILES.has(fileName)) return;
  const privatePath = path.join(getPrivateSiteAssetsRoot(), fileName);
  const publicPath = path.join(getSiteAssetsRoot(), fileName);
  try {
    await access(privatePath);
    // Private copy exists — remove leftover public copy if still present.
    try {
      await unlink(publicPath);
    } catch {
      // already gone
    }
    return;
  } catch {
    // need migrate
  }
  try {
    await access(publicPath);
    await mkdir(getPrivateSiteAssetsRoot(), { recursive: true });
    await copyFile(publicPath, privatePath);
    await unlink(publicPath);
  } catch {
    // neither location has the file yet
  }
}

/**
 * Paid ebook PDF bytes. Prefer private dir; fall back to legacy public path
 * until migration completes (middleware still blocks direct public URL access).
 */
export async function readPrivateSitePdf(fileName = "e-book.pdf") {
  if (!isSafeFileName(fileName) || !PRIVATE_SITE_FILES.has(fileName)) {
    return null;
  }
  await ensurePrivateSitePdfMigrated(fileName);
  return readFromRoots(fileName, [getPrivateSiteAssetsRoot(), getSiteAssetsRoot()]);
}

export async function writeSiteAsset(fileName: string, data: Buffer) {
  if (!isSafeFileName(fileName)) return false;

  if (PRIVATE_SITE_FILES.has(fileName)) {
    const root = getPrivateSiteAssetsRoot();
    await mkdir(root, { recursive: true });
    await writeFile(path.join(root, fileName), data);
    return true;
  }

  if (!PUBLIC_SITE_FILES.has(fileName)) return false;
  const root = getSiteAssetsRoot();
  await mkdir(root, { recursive: true });
  await writeFile(path.join(root, fileName), data);
  return true;
}
