import { Card, Badge } from "@/components/ui";

const TEMPLATES = [
  { key: "emerald-classic", name: "Emerald Classic", desc: "Clean healthcare identity with emerald green accents and 3D hero capsule.", tag: "Default" },
  { key: "clinical-white", name: "Clinical White", desc: "High-contrast minimalist layout suited for hospital and institutional pharmacies.", tag: "Hospital Ready" },
  { key: "modern-teal", name: "Modern Teal", desc: "Balanced teal/forest palette optimized for multi-branch pharmacy networks.", tag: "SaaS Pro" },
];

export default function SuperAdminTemplatesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Website Templates</h1>
        <p className="text-sm text-slate-600">Configurable public storefront themes assignable per pharmacy tenant.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {TEMPLATES.map((tpl) => (
          <Card key={tpl.key} className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">{tpl.name}</h2>
              <Badge variant="emerald">{tpl.tag}</Badge>
            </div>
            <p className="text-sm text-slate-600">{tpl.desc}</p>
            <p className="font-mono text-xs text-slate-400">key: {tpl.key}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
