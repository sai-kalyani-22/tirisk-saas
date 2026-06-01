"use client";
import { useMotionValue, useSpring, useTransform, MotionValue } from "framer-motion";
import { useEffect } from "react";

export function useAnimatedValue(target: number, decimals = 4): MotionValue<string> {
  const raw = useMotionValue(0);
  const spring = useSpring(raw, { stiffness: 60, damping: 18 });
  const display = useTransform(spring, (v) => v.toFixed(decimals));

  useEffect(() => {
    raw.set(target);
  }, [target, raw]);

  return display;
}
