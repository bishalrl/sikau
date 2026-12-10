import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { EbookAccessError, userCanReadEbook } from "@/lib/ebook-access";
import { contentTypeForFileName, readUploadedFileByPublicPath } from "@/lib/local-storage";
import { readPrivateSitePdf } from "@/lib/site-files";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

function isSiteEbookPdf(filePath?: string | null) {
  if (!filePath) return true;
  return (
    filePath === "/rajuimageandqr/e-book.pdf" ||
    filePath === "/api/assets/e-book.pdf" ||
    filePath.endsWith("/e-book.pdf")
  );
}

export async function GET(_request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;

  try {
    const ebook = await userCanReadEbook(session.user.id, slug);
    let file: { data: Buffer; contentType?: string } | null = null;

    if (isSiteEbookPdf(ebook.filePath)) {
      const site = await readPrivateSitePdf("e-book.pdf");
      if (site) file = site;
    } else if (ebook.filePath?.startsWith("/uploads/")) {
      const uploaded = await readUploadedFileByPublicPath(ebook.filePath);
      if (uploaded) {
        file = {
          data: uploaded.data,
          contentType: contentTypeForFileName(ebook.filePath),
        };
      }
    }

    if (!file) {
      return NextResponse.json({ error: "PDF not found." }, { status: 404 });
    }

    const fileName = `${slug}.pdf`.replace(/"/g, "");
    return new NextResponse(new Uint8Array(file.data), {
      status: 200,
      headers: {
        "Content-Type": file.contentType || "application/pdf",
        "Content-Length": String(file.data.byteLength),
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Disposition": `inline; filename="${fileName}"`,
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "SAMEORIGIN",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    if (error instanceof EbookAccessError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.warn("Ebook PDF serve failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Unable to open PDF." }, { status: 500 });
  }
}
