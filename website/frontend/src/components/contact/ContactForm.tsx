"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2 } from "lucide-react";

const SERVICES = ["Model Validation","Calibration & Audit Report","Explainability","Full Package","Free Calibration Check"];

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", company: "", email: "", message: "", service: "", website: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await res.json().catch(() => ({ error: "Could not submit message." }));
      if (!res.ok || !payload.success) {
        throw new Error(payload.error ?? "Could not submit message.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit message.");
    } finally {
      setSubmitting(false);
    }
  };

  const cls = "input-glass w-full px-4 py-3 rounded-xl text-sm transition-all";

  return (
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
          <CheckCircle2 className="w-14 h-14 text-accent-emerald mx-auto mb-4" />
          <h3 className="text-2xl font-bold gradient-text mb-2">Message sent!</h3>
          <p className="text-fore2">We&apos;ll be in touch within 1 to 2 business days.</p>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} className="hidden" aria-hidden="true" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div><label className="block text-xs font-semibold text-fore3 mb-1.5">Name <span className="text-accent-rose">*</span></label><input required maxLength={120} type="text" placeholder="Jane Smith" value={form.name} onChange={update("name")} className={cls} /></div>
            <div><label className="block text-xs font-semibold text-fore3 mb-1.5">Company <span className="text-accent-rose">*</span></label><input required maxLength={160} type="text" placeholder="Acme Lending" value={form.company} onChange={update("company")} className={cls} /></div>
          </div>
          <div><label className="block text-xs font-semibold text-fore3 mb-1.5">Email <span className="text-accent-rose">*</span></label><input required maxLength={254} type="email" placeholder="jane@company.com" value={form.email} onChange={update("email")} className={cls} /></div>
          <div>
            <label className="block text-xs font-semibold text-fore3 mb-1.5">Service Interest</label>
            <select value={form.service} onChange={update("service")} className={cls}>
              <option value="">Select a service...</option>
              {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="block text-xs font-semibold text-fore3 mb-1.5">Dataset / Use Case</label><textarea rows={4} maxLength={2000} placeholder="Tell us about your model..." value={form.message} onChange={update("message")} className={`${cls} resize-none`} /></div>
          {error && <p className="text-sm text-amber-500">{error}</p>}
          <button type="submit" disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-accent-violet text-white font-bold text-sm hover:bg-accent-violet/90 transition-colors shadow-glow disabled:opacity-60">
            {submitting ? "Sending..." : <><Send className="w-4 h-4" /> Send Message</>}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
