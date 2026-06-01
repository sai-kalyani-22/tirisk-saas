"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, BarChart3 } from "lucide-react";

const NAV = [
  { href: "/demo",        label: "Demo" },
  { href: "/reports",     label: "Reports" },
  { href: "/calibration", label: "Free Checker" },
  { href: "/services",    label: "Services" },
];

// Prefetch all nav routes so clicks are instant
const PREFETCH_ROUTES = NAV.map(n => n.href);

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  // Prefetch all routes on mount so nav clicks are instant
  useEffect(() => {
    PREFETCH_ROUTES.forEach(r => router.prefetch(r));
  }, [router]);

  return (
    <header className="sticky top-0 z-50 card-flat border-b" style={{ borderRadius: 0 }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-violet to-accent-cyan flex items-center justify-center shadow-glow">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg gradient-text">TiRisk</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                pathname === l.href
                  ? "text-accent-violet bg-accent-violet/10"
                  : "text-fore2 hover:text-fore hover:bg-black/5 dark:hover:bg-white/5"
              }`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/contact"
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-violet text-white text-sm font-semibold hover:bg-accent-violet/90 transition-colors shadow-glow">
            Get a Report
          </Link>
          <button className="md:hidden p-2 text-fore2 hover:text-fore" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t elevated" style={{ borderRadius: 0 }}>
            <nav className="px-4 py-3 flex flex-col gap-1">
              {NAV.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    pathname === l.href ? "text-accent-violet bg-accent-violet/10" : "text-fore2 hover:text-fore"
                  }`}>{l.label}</Link>
              ))}
              <Link href="/contact" onClick={() => setOpen(false)}
                className="mt-2 px-4 py-3 rounded-lg bg-accent-violet text-white text-sm font-semibold text-center">
                Get a Report
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
