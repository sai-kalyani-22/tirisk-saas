import Link from "next/link";
import { BarChart3 } from "lucide-react";

const LINKS = [
  { href: "/demo",        label: "Demo" },
  { href: "/reports",     label: "Reports" },
  { href: "/calibration", label: "Free Checker" },
  { href: "/services",    label: "Services" },
  { href: "/contact",     label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="border-t card-flat" style={{ borderRadius: 0 }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-violet to-accent-cyan flex items-center justify-center">
                <BarChart3 className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold gradient-text">TiRisk</span>
            </div>
            <p className="text-fore3 text-sm max-w-xs">Rigorous Validation. Audit-Ready Reports.</p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-fore2 hover:text-accent-violet transition-colors">{l.label}</Link>
            ))}
          </nav>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-xs text-fore3 space-y-2" style={{ borderColor: "var(--divider)" }}>
          <p>© {new Date().getFullYear()} TiRisk. Credit-risk model validation research platform.</p>
          <p className="max-w-2xl mx-auto">
            TiRisk provides model-validation tooling and reports. It does not provide legal,
            regulatory, or compliance advice or certification. Case studies use public benchmark
            datasets and report derived aggregate metrics only.
          </p>
        </div>
      </div>
    </footer>
  );
}
