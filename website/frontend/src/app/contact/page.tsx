import PageTransition from "@/components/ui/PageTransition";
import SectionHeading from "@/components/ui/SectionHeading";
import ContactForm from "@/components/contact/ContactForm";
import { Mail, Clock, Shield } from "lucide-react";

const TRUST = [
  { icon: Mail,   label: "Response within 1–2 business days" },
  { icon: Clock,  label: "Flexible engagement scope" },
  { icon: Shield, label: "Confidential. No data sharing." },
];

export default function ContactPage() {
  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading title="Get in Touch" subtitle="Ready to validate your credit model? Tell us about your dataset and we'll scope a validation engagement." />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <div className="card rounded-2xl p-6">
              <h3 className="font-semibold text-fore mb-4">What to expect</h3>
              <ul className="space-y-4">
                {TRUST.map(t => (
                  <li key={t.label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg elevated flex items-center justify-center flex-shrink-0"><t.icon className="w-4 h-4 text-accent-violet" /></div>
                    <span className="text-sm text-fore2">{t.label}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card rounded-2xl p-6">
              <h3 className="font-semibold text-fore mb-3">What we validate</h3>
              <ul className="space-y-2 text-sm text-fore2">
                {["Consumer credit scoring models","Home equity and mortgage models","Buy-now-pay-later risk models","Alternative data feature sets","Challenger vs. champion comparisons"].map(l => <li key={l}>• {l}</li>)}
              </ul>
            </div>
          </div>
          <div className="lg:col-span-3 card rounded-2xl p-8"><ContactForm /></div>
        </div>
      </div>
    </PageTransition>
  );
}
