import { NextResponse } from "next/server";
import { getPublicPharmacyBySlug } from "@/lib/dal";
import { getAppUrl } from "@/lib/env";
import { generateQrPngBuffer, generateQrSvg } from "@/lib/qr";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const pharmacy = await getPublicPharmacyBySlug(slug);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "svg" ? "svg" : "png";
  const targetUrl = `${getAppUrl()}/p/${pharmacy.slug}`;

  if (format === "svg") {
    const svg = await generateQrSvg(targetUrl, 512);
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": `attachment; filename="${pharmacy.slug}-qr.svg"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const png = await generateQrPngBuffer(targetUrl, 1024);
  return new NextResponse(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${pharmacy.slug}-qr.png"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
