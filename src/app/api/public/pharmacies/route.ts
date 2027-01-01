import { NextResponse } from "next/server";
import { listPublicPharmacies } from "@/lib/dal";

export async function GET() {
  const pharmacies = await listPublicPharmacies();
  return NextResponse.json({ pharmacies });
}
