"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

const TIERS = [
  { name: "Starter",    price: "Contact us", period: "per report",   highlight: false, features: ["Single dataset validation","AUC, KS, Gini, F1 metrics","DeLong significance test","Bootstrap confidence intervals","PDF + Markdown report"] },
  { name: "Pro",        price: "Contact us", period: "per month",    highlight: true,  features: ["Up to 3 datasets/month","Full ablation studies","Isotonic calibration","SHAP feature importance","Coverage-stratified analysis","Reason-code explanations","Priority turnaround"] },
  { name: "Enterprise", price: "Custom",     period: "tailored",     highlight: false, features: ["Unlimited validations","API access","On-premise option","Custom report branding","Regulatory review support","Dedicated account manager"] },
];

export default function PricingTiers() {
  return (
    <div className="mt-20">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-3">Pricing</h2>
        <p className="text-fore2 text-lg max-w-xl mx-auto">Contact us for exact pricing — every engagement is scoped to your model and data.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TIERS.map((t, i) => (
          <motion.div key={t.name}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}
            className={`relative rounded-2xl p-7 ${t.highlight ? "shadow-glow" : "card"}`}
            style={t.highlight ? { background: "linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(8,145,178,0.08) 100%)", border: "2px solid rgba(124,58,237,0.3)" } : {}}>
            {t.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-accent-violet text-white shadow-glow">Most Popular</span>
              </div>
            )}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-fore mb-1">{t.name}</h3>
              <div className="text-2xl font-extrabold gradient-text">{t.price}</div>
              <p className="text-xs text-fore3 mt-0.5">{t.period}</p>
            </div>
            <ul className="space-y-3 mb-8">
              {t.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-fore2"><Check className="w-4 h-4 text-accent-emerald flex-shrink-0 mt-0.5" />{f}</li>)}
            </ul>
            <Link href="/contact"
              className={`block text-center py-3 rounded-xl font-semibold text-sm transition-colors ${t.highlight ? "bg-accent-violet text-white hover:bg-accent-violet/90 shadow-glow" : "card hover:shadow-card text-fore2 hover:text-fore"}`}>
              Contact Us
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
