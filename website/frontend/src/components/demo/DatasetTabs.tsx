"use client";
import { motion } from "framer-motion";

export type Dataset = "home_credit" | "uci" | "fico" | "fannie" | "freddie" | "hmda";

interface Props { active: Dataset; onChange: (d: Dataset) => void; }

const TABS: { id: Dataset; label: string; sub: string }[] = [
  { id: "home_credit", label: "Home Credit",     sub: "Negative finding" },
  { id: "uci",         label: "UCI Credit Card", sub: "+0.174 AUC lift"  },
  { id: "fico",        label: "FICO HELOC",       sub: "Explainability"   },
  { id: "fannie",      label: "Fannie Mae",       sub: "Mortgage temporal" },
  { id: "freddie",     label: "Freddie Mac",      sub: "GSE replication"   },
  { id: "hmda",        label: "HMDA",             sub: "Fair lending"      },
];

export default function DatasetTabs({ active, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
      {TABS.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={`relative flex-1 text-left px-5 py-4 rounded-xl transition-all duration-200 ${
            active === t.id ? "card" : "elevated border border-transparent hover:card"
          }`}
          style={active === t.id ? { borderColor: "rgba(124,58,237,0.3)" } : {}}>
          {active === t.id && (
            <motion.div layoutId="tab-indicator"
              className="absolute inset-0 rounded-xl"
              style={{ background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.25)" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }} />
          )}
          <div className="relative z-10">
            <div className={`font-semibold text-sm ${active === t.id ? "text-accent-violet" : "text-fore2"}`}>{t.label}</div>
            <div className="text-xs text-fore3 mt-0.5">{t.sub}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
