/** Brand assets under /public/rajuimageandqr — served via /api/assets on production. */
export const SITE_ASSETS = {
  logo: "/api/assets/logo.jpeg",
  cover: "/api/assets/ebook-cover.jpeg",
  qr: "/api/assets/bankqr.jpeg",
  /**
   * @deprecated Never link this publicly. Use `/api/ebooks/{slug}/pdf` after entitlement checks.
   * Kept only as a marker for legacy DB paths.
   */
  pdf: "/api/ebooks/__secure__/pdf",
  /** Distinct Raju photos for landing sections */
  raju1: "/api/assets/rajuimage1.jpeg",
  raju2: "/api/assets/rajuimage2.jpeg",
  raju3: "/api/assets/rajuimage3.jpeg",
} as const;

/** Public paths also kept for DB/seed compatibility (PDF path is private — blocked by middleware). */
export const SITE_ASSET_FILES = {
  logo: "/rajuimageandqr/logo.jpeg",
  cover: "/rajuimageandqr/ebook-cover.jpeg",
  qr: "/rajuimageandqr/bankqr.jpeg",
  pdf: "/rajuimageandqr/e-book.pdf",
  raju1: "/rajuimageandqr/rajuimage1.jpeg",
  raju2: "/rajuimageandqr/rajuimage2.jpeg",
  raju3: "/rajuimageandqr/rajuimage3.jpeg",
} as const;
