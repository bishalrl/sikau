import { notFound, redirect } from "next/navigation";
import { EbookPdfReader } from "@/components/ebooks/EbookPdfReader";
import { EbookAccessError, userCanReadEbook } from "@/lib/ebook-access";
import { getCurrentSession } from "@/lib/session";

export default async function EbookReadPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getCurrentSession();
  const { slug } = await params;

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/ebooks/${slug}/read`)}`);
  }

  try {
    const ebook = await userCanReadEbook(session.user.id, slug);
    // Never pass a public/static PDF URL — only the entitlement-checked API.
    const pdfHref = `/api/ebooks/${encodeURIComponent(ebook.slug)}/pdf`;

    return (
      <EbookPdfReader
        title={ebook.title}
        titleNe={ebook.titleNe}
        fileHref={pdfHref}
        backHref={`/ebooks/${ebook.slug}`}
        allowDownload={false}
      />
    );
  } catch (error) {
    if (error instanceof EbookAccessError) {
      if (error.status === 404) notFound();
      redirect(`/ebooks/${slug}/pay?type=solo`);
    }
    throw error;
  }
}
