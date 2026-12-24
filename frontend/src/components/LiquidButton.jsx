import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Modern LiquidButton:
 * - Smooth fluid upward liquid fill + subtle glossy sheen on hover
 * - Tactile spring press (tapScale: 0.97) and subtle hover lift
 */
export function LiquidButton({
  children,
  delay = "0.35s",
  hoverScale = 1.02,
  tapScale = 0.97,
  transition = {
    type: "spring",
    stiffness: 500,
    damping: 28,
  },
  className = "",
  style = {},
  onClick,
  type = "button",
  disabled = false,
  ...props
}) {
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const fillColor = style["--liquid-button-color"] || "#E04800";
  const baseBg = style["--liquid-button-background-color"] || "#FF5200";
  const restTextColor = style.color || "#0F172A";

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={prefersReducedMotion ? undefined : { scale: hoverScale, y: -1.5 }}
      whileTap={prefersReducedMotion ? undefined : { scale: tapScale, y: 0 }}
      transition={transition}
      className={`position-relative overflow-hidden border-0 fw-semibold font-heading d-inline-flex align-items-center justify-content-center gap-2 ${className}`}
      style={{
        backgroundColor: baseBg,
        color: hovered ? "#FFFFFF" : restTextColor,
        transition: `color 0.25s ease, box-shadow 0.25s ease`,
        cursor: disabled ? "not-allowed" : "pointer",
        boxShadow: hovered
          ? "0 10px 24px -6px rgba(255, 82, 0, 0.35)"
          : "0 4px 12px -4px rgba(15, 23, 42, 0.12)",
        ...style,
      }}
      {...props}
    >
      {/* Fluid Liquid Wave Fill */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={
          hovered
            ? { y: "0%", opacity: 1 }
            : { y: "105%", opacity: 0.85 }
        }
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: fillColor,
          borderRadius: "inherit",
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      {/* Glossy Sheen Sweep on Hover */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={hovered ? { x: "140%" } : { x: "-120%" }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "55%",
          height: "100%",
          background: "linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.28), transparent)",
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      <span className="position-relative d-inline-flex align-items-center gap-1" style={{ zIndex: 1 }}>
        {children}
      </span>
    </motion.button>
  );
}

export default LiquidButton;
