import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";

/**
 * AnimatedDropdown:
 * - Popup fades & scales in from 0.9 over 220ms
 * - Staggered rows slide 8px in from right & clear 4px blur
 * - Gliding highlight surface follows hovered row (stiffness: 500, damping: 40)
 */
export function AnimatedDropdown({ trigger, items = [], className = "" }) {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  return (
    <div ref={containerRef} className={`position-relative ${className}`}>
      <div onClick={() => setOpen((o) => !o)} style={{ cursor: "pointer" }}>
        {trigger(open)}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: -4 }}
            transition={{ duration: 0.22, ease: [0.215, 0.61, 0.355, 1] }}
            className="position-absolute end-0 mt-2 bg-white shadow-xl border rounded-4 p-2"
            style={{
              minWidth: "265px",
              zIndex: 1080,
              transformOrigin: "top right",
            }}
          >
            {items.map((item, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <motion.div
                  key={item.to || item.label}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: 8, filter: "blur(4px)" }
                  }
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.28,
                    delay: prefersReducedMotion ? 0 : idx * 0.033,
                    ease: [0.215, 0.61, 0.355, 1],
                  }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="position-relative"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="dropdownHighlight"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 500, damping: 40 }
                      }
                      className="position-absolute top-0 start-0 w-100 h-100 rounded-3"
                      style={{ backgroundColor: "#FFF1EB", zIndex: 0 }}
                    />
                  )}
                  <Link
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="d-flex align-items-center gap-2 p-2 rounded-3 text-decoration-none position-relative"
                    style={{ zIndex: 1 }}
                  >
                    <span
                      className="p-2 bg-light text-primary rounded-3 d-flex align-items-center justify-content-center"
                      style={{ width: "36px", height: "36px" }}
                    >
                      <i className={`bi ${item.icon}`}></i>
                    </span>
                    <div>
                      <div className="fw-semibold text-dark small font-heading">{item.label}</div>
                      {item.sub && (
                        <small className="text-muted d-block" style={{ fontSize: "11px" }}>
                          {item.sub}
                        </small>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AnimatedDropdown;
