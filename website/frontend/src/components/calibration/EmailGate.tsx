"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ArrowRight } from "lucide-react";
import { trackSubscriptionInterest } from "@/lib/api";

export default function EmailGate({ onConfirm }: { onConfirm: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)" }}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="card rounded-2xl p-8 w-full max-w-md">
        <div className="w-14 h-14 rounded-2xl elevated flex items-center justify-center mb-6 mx-auto" style={{ borderColor: "rgba(124,58,237,0.2)" }}>
          <Mail className="w-7 h-7 text-accent-violet" />
        </div>
        <h2 className="text-xl font-bold text-fore text-center mb-2">Your results are ready</h2>
        <p className="text-sm text-fore2 text-center mb-6">Enter your email to unlock your calibration results.</p>
        <form onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (valid && consent) {
            void trackSubscriptionInterest(email.toLowerCase(), "Free calibration result unlock");
            onConfirm(email);
          }
        }} className="space-y-4">
          <div>
            <input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)}
              className="input-glass w-full px-4 py-3 rounded-xl text-sm transition-all" />
            {touched && !valid && <p className="text-xs text-amber-500 mt-1">Please enter a valid email.</p>}
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-accent-violet" />
            <span className="text-xs text-fore2">I agree to be contacted by TiRisk about model validation services.</span>
          </label>
          <button type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent-violet text-white font-semibold text-sm hover:bg-accent-violet/90 transition-colors shadow-glow">
            View My Results <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}
