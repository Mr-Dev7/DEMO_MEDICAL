"use client";

import { useEffect, useState } from "react";
import { Button, Card, Select, Label } from "@/components/ui";
import { Download, Printer, ShieldCheck, Loader2 } from "lucide-react";

interface QrPayload {
  pharmacy: {
    name: string;
    slug: string;
    address: string;
    licenceNumber: string;
    brandPrimaryColor: string;
  };
  targetUrl: string;
  dataUrl: string;
  svg: string;
}

export default function AdminQrCodePage() {
  const [data, setData] = useState<QrPayload | null>(null);
  const [posterSize, setPosterSize] = useState<"A4" | "A5">("A4");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/qr")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-500 gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700" /> Generating QR code...
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center text-sm text-slate-600">
        Sign in with a connected database to generate tenant QR codes and printable posters.
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">QR Code & Printable Poster Generator</h1>
          <p className="text-sm text-slate-600">
            Resolves permanently to <span className="font-mono text-emerald-700">{data.targetUrl}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="posterSize" className="text-xs">Poster:</Label>
            <Select id="posterSize" value={posterSize} onChange={(e) => setPosterSize(e.target.value as "A4" | "A5")} className="w-24 h-9">
              <option value="A4">A4</option>
              <option value="A5">A5</option>
            </Select>
          </div>
          <a href={`/api/public/pharmacies/${data.pharmacy.slug}/qr?format=png`} download>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> PNG</Button>
          </a>
          <a href={`/api/public/pharmacies/${data.pharmacy.slug}/qr?format=svg`} download>
            <Button variant="outline" size="sm"><Download className="h-4 w-4" /> SVG</Button>
          </a>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print {posterSize} Poster
          </Button>
        </div>
      </div>

      {/* Printable Poster Preview */}
      <div className="flex justify-center">
        <Card
          className={`bg-white border-2 border-emerald-700 text-center flex flex-col items-center justify-between p-8 shadow-sm ${
            posterSize === "A4" ? "w-full max-w-[540px] min-h-[700px]" : "w-full max-w-[400px] min-h-[540px]"
          }`}
        >
          <div className="space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">{data.pharmacy.name}</h2>
            {data.pharmacy.licenceNumber && (
              <p className="text-xs font-mono text-emerald-800">Licence: {data.pharmacy.licenceNumber}</p>
            )}
          </div>

          <div className="my-6 rounded-2xl border border-[#DCE7EE] bg-white p-3 sm:p-4 shadow-xs">
            <img
              src={data.dataUrl}
              alt={`QR code for ${data.pharmacy.name}`}
              className={posterSize === "A4" ? "h-44 w-44 sm:h-64 sm:w-64" : "h-40 w-40 sm:h-48 sm:w-48"}
            />
          </div>

          <div className="space-y-2">
            <p className="text-lg font-semibold text-emerald-800">
              Scan to view pharmacy information
            </p>
            <p className="text-xs text-slate-600 max-w-sm">{data.pharmacy.address}</p>
            <p className="text-[11px] text-slate-400 pt-2">
              Drug Licence · Registered Pharmacist · Public Medicine Availability
            </p>
            <p className="text-[10px] text-slate-400">Powered by PharmaWeb (Velanture)</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
