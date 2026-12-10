import { PaymentStatus } from "@prisma/client";
import { CANONICAL_NEPSE_EBOOK_SLUG, LEGACY_NEPSE_BUNDLE_SLUG } from "@/lib/ebooks";
import { prisma } from "@/lib/prisma";

export class EbookAccessError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** True when the user may open the ebook PDF reader. */
export async function userCanReadEbook(userId: string, ebookSlug: string) {
  const ebook = await prisma.ebook.findUnique({
    where: { slug: ebookSlug },
    select: {
      id: true,
      slug: true,
      status: true,
      isFree: true,
      priceNpr: true,
      filePath: true,
      title: true,
      titleNe: true,
    },
  });

  if (!ebook || ebook.status !== "PUBLISHED") {
    throw new EbookAccessError("Ebook not found.", 404);
  }

  if (ebook.isFree || ebook.priceNpr <= 0) {
    return ebook;
  }

  const direct = await prisma.ebookOrder.findUnique({
    where: { userId_ebookId: { userId, ebookId: ebook.id } },
    select: { paymentStatus: true },
  });
  if (direct?.paymentStatus === PaymentStatus.APPROVED) {
    return ebook;
  }

  // Legacy community SKU buyers still get the canonical guide PDF.
  if (ebook.slug === CANONICAL_NEPSE_EBOOK_SLUG) {
    const legacy = await prisma.ebook.findUnique({
      where: { slug: LEGACY_NEPSE_BUNDLE_SLUG },
      select: { id: true },
    });
    if (legacy) {
      const legacyOrder = await prisma.ebookOrder.findUnique({
        where: { userId_ebookId: { userId, ebookId: legacy.id } },
        select: { paymentStatus: true },
      });
      if (legacyOrder?.paymentStatus === PaymentStatus.APPROVED) {
        return ebook;
      }
    }
  }

  throw new EbookAccessError("Purchase required to open this ebook.", 403);
}
