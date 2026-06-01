"use client";
import { motion } from "framer-motion";

interface Props {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export default function GlowCard({ children, className = "", hover = true }: Props) {
  return (
    <motion.div
      className={`card rounded-2xl p-6 ${hover ? "cursor-default" : ""} ${className}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={hover ? { y: -4, boxShadow: "0 12px 40px -4px rgba(124,58,237,0.22)" } : undefined}
    >
      {children}
    </motion.div>
  );
}
