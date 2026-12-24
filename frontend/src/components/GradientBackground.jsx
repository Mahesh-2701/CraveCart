import React, { useRef, useState, useEffect } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

const THEME_GRADIENTS = {
  warm: "linear-gradient(125deg, #FFD8BD 0%, #FFB07A 35%, #FFE6D4 68%, #FFC096 100%)",
  slate: "linear-gradient(125deg, #0B1120 0%, #1E293B 40%, #0F172A 72%, #2B1810 100%)",
  brand: "linear-gradient(125deg, #FF5200 0%, #FF7A00 42%, #E04800 75%, #FF8C38 100%)",
};

/**
 * Animated Gradient Background:
 * - Slides a 200%x200% gradient back and forth over 15s (configurable via `transition`)
 * - Automatically pauses when scrolled off-screen or when the browser tab is hidden
 * - Holds the first frame when prefers-reduced-motion is enabled
 */
export function GradientBackground({
  variant = "warm",
  gradient,
  transition = { duration: 15, ease: "easeInOut", repeat: Infinity },
  className = "",
  style = {},
  ...props
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { amount: 0.05 });
  const prefersReducedMotion = useReducedMotion();
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== "undefined" ? document.visibilityState === "visible" : true
  );

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const shouldAnimate = !prefersReducedMotion && isInView && isTabVisible;
  const bgImage = gradient || THEME_GRADIENTS[variant] || THEME_GRADIENTS.warm;

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: bgImage,
        backgroundSize: "200% 200%",
        backgroundPosition: "0% 50%",
        pointerEvents: "none",
        ...style,
      }}
      animate={
        shouldAnimate
          ? { backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }
          : { backgroundPosition: "0% 50%" }
      }
      transition={shouldAnimate ? transition : { duration: 0 }}
      {...props}
    />
  );
}

export default GradientBackground;
