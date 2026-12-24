import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

/**
 * AnimatedAccordion:
 * - Unfolding height from 0 + 2px blur fade over 350ms ease-out
 */
export function AnimatedAccordion({ items = [], defaultOpenId = null, className = "" }) {
  const [openId, setOpenId] = useState(defaultOpenId);
  const prefersReducedMotion = useReducedMotion();

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className={`d-flex flex-column gap-2 ${className}`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="card border shadow-xs rounded-4 overflow-hidden bg-white">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(item.id)}
              className="btn w-100 text-start p-3 px-4 d-flex justify-content-between align-items-center border-0 bg-transparent"
            >
              <span className="fw-bold font-heading text-dark">{item.title}</span>
              <motion.i
                className="bi bi-chevron-down text-primary"
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.25 }}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { height: 0, opacity: 0, filter: "blur(2px)" }
                  }
                  animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { height: 0, opacity: 0, filter: "blur(2px)" }
                  }
                  transition={{ duration: 0.35, ease: [0.215, 0.61, 0.355, 1] }}
                  style={{ overflow: "hidden" }}
                >
                  <div className="px-4 pb-3 pt-0 text-muted small" style={{ lineHeight: 1.6 }}>
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default AnimatedAccordion;
