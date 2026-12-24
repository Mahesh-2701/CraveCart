import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Animated Switch:
 * - Thumb stretches toward center on press (stiffness: 300, damping: 25)
 * - Glides smoothly to opposite side when toggled
 */
export function AnimatedSwitch({
  checked = false,
  onChange,
  label,
  activeColor = "#10B981",
  inactiveColor = "#CBD5E1",
  disabled = false,
  className = "",
}) {
  const [pressed, setPressed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const thumbWidth = pressed && !prefersReducedMotion ? 22 : 18;
  const trackWidth = 44;
  const padding = 3;
  const xPos = checked ? trackWidth - thumbWidth - padding : padding;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange && onChange(!checked)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className={`btn p-0 border-0 d-inline-flex align-items-center gap-2 bg-transparent ${className}`}
      style={{ cursor: disabled ? "not-allowed" : "pointer" }}
    >
      <span
        className="position-relative d-inline-block rounded-pill"
        style={{
          width: `${trackWidth}px`,
          height: "24px",
          backgroundColor: checked ? activeColor : inactiveColor,
          transition: "background-color 0.2s ease",
        }}
      >
        <motion.span
          animate={{
            x: xPos,
            width: thumbWidth,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 300, damping: 25 }
          }
          className="position-absolute bg-white rounded-pill shadow-xs"
          style={{
            top: "3px",
            left: 0,
            height: "18px",
          }}
        />
      </span>
      {label && <span className="small fw-semibold font-heading text-dark">{label}</span>}
    </button>
  );
}

export default AnimatedSwitch;
