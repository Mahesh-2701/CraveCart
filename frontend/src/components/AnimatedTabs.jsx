import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

/**
 * AnimatedTabs:
 * - Sliding active indicator (stiffness: 300, damping: 30)
 * - Sequential panel transitions (mode="wait") with directional 12px slide + 5px blur
 */
export function AnimatedTabs({
  tabs = [],
  value,
  onChange,
  layoutId = "animatedTabIndicator",
  children,
  className = "",
}) {
  const [prevIndex, setPrevIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const prefersReducedMotion = useReducedMotion();

  const currentIndex = tabs.findIndex((t) => t.id === value);

  const handleSelect = (tabId, idx) => {
    setDirection(idx >= currentIndex ? 1 : -1);
    setPrevIndex(currentIndex);
    if (onChange) onChange(tabId);
  };

  return (
    <div className={className}>
      {/* Tab List */}
      <div className="card shadow-xs border-0 rounded-4 p-2 mb-4 bg-white">
        <div className="d-flex flex-wrap gap-2" role="tablist">
          {tabs.map((tab, idx) => {
            const isActive = tab.id === value;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleSelect(tab.id, idx)}
                className={`btn btn-sm rounded-pill px-4 font-heading fw-semibold d-inline-flex align-items-center gap-2 position-relative border-0 ${
                  isActive ? "text-white" : "btn-crave-secondary"
                }`}
                style={{
                  zIndex: 1,
                  transition: "color 0.2s ease",
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId={layoutId}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 300, damping: 30 }
                    }
                    className="position-absolute top-0 start-0 w-100 h-100 rounded-pill"
                    style={{
                      background: "linear-gradient(135deg, #FF5200 0%, #FF7A00 100%)",
                      zIndex: -1,
                    }}
                  />
                )}
                {tab.icon && <i className={`bi ${tab.icon}`}></i>}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Tab Panel */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={value || prevIndex}
          custom={direction}
          initial={
            prefersReducedMotion
              ? { opacity: 0, filter: "blur(4px)" }
              : { opacity: 0, x: direction * 14, filter: "blur(5px)" }
          }
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, filter: "blur(4px)" }
              : { opacity: 0, x: -direction * 14, filter: "blur(5px)" }
          }
          transition={{ duration: 0.22, ease: [0.25, 0.1, 0.35, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default AnimatedTabs;
