import { NextResponse } from "next/server";
import { getPublicPharmacyBySlug } from "@/lib/dal";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const pharmacy = await getPublicPharmacyBySlug(slug);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  }
  return NextResponse.json({ pharmacy });
}
