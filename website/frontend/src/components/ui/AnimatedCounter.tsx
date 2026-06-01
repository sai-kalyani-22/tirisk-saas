"use client";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";

interface Props {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  triggerOnView?: boolean;
}

export default function AnimatedCounter({
  value,
  decimals = 4,
  prefix = "",
  suffix = "",
  className = "",
  triggerOnView = true,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const raw = useMotionValue(0);
  const spring = useSpring(raw, { stiffness: 55, damping: 16 });
  const display = useTransform(spring, (v) => prefix + v.toFixed(decimals) + suffix);

  useEffect(() => {
    if (!triggerOnView) {
      raw.set(value);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          raw.set(value);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, raw, triggerOnView]);

  return (
    <motion.span ref={ref} className={className}>
      {display}
    </motion.span>
  );
}
