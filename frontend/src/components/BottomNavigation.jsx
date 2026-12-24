import React, { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";

/**
 * Floating Bottom Navigation Dock:
 * - Sliding highlight indicator (stiffness: 300, damping: 30)
 * - Scroll behavior: "minimize" (shrinks to icons on scroll down, expands on scroll up/top/tap)
 * - Press scale: 0.97
 */
export function BottomNavigation({
  items = [],
  activeValue,
  scrollBehavior = "minimize",
  accessory = null,
  className = "",
}) {
  const [minimized, setMinimized] = useState(false);
  const lastScrollY = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (scrollBehavior === "none") return;

    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY <= 12) {
        setMinimized(false);
      } else if (currentY - lastScrollY.current > 6) {
        setMinimized(true);
      } else if (lastScrollY.current - currentY > 6) {
        setMinimized(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollBehavior]);

  const dockSpring = { type: "spring", stiffness: 300, damping: 35, restDelta: 0.01 };
  const highlightSpring = { type: "spring", stiffness: 300, damping: 30 };

  return (
    <motion.nav
      aria-label="Quick Navigation"
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={dockSpring}
      onClick={() => {
        if (minimized) setMinimized(false);
      }}
      className={`position-fixed start-50 translate-middle-x d-flex align-items-center justify-content-center gap-2 ${className}`}
      style={{ bottom: "14px", zIndex: 1040, maxWidth: "calc(100vw - 20px)" }}
    >
      <motion.ul
        layout
        transition={dockSpring}
        className="list-unstyled m-0 d-flex align-items-center rounded-pill shadow-lg p-1 border"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderColor: "rgba(255, 82, 0, 0.14)",
        }}
      >
        {items.map((item) => {
          const isActive = activeValue === item.value;
          return (
            <li key={item.value} className="position-relative">
              <Link
                to={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`text-decoration-none d-flex flex-column align-items-center justify-content-center position-relative rounded-pill ${
                  isActive ? "text-primary" : "text-secondary"
                }`}
                style={{
                  width: minimized ? "44px" : "clamp(58px, 16.5vw, 76px)",
                  height: minimized ? "44px" : "56px",
                  transition: prefersReducedMotion ? "none" : "width 0.28s ease, height 0.28s ease",
                  zIndex: 1,
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottomNavHighlight"
                    transition={prefersReducedMotion ? { duration: 0 } : highlightSpring}
                    className="position-absolute inset-0 w-100 h-100 rounded-pill"
                    style={{
                      backgroundColor: "rgba(255, 82, 0, 0.12)",
                      zIndex: -1,
                    }}
                  />
                )}
                <motion.span whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }} style={{ lineHeight: 1 }}>
                  <i className={`bi ${item.icon}`} style={{ fontSize: "1.15rem" }}></i>
                </motion.span>
                {!minimized && (
                  <motion.span
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="fw-semibold font-heading"
                    style={{ fontSize: "10.5px", lineHeight: 1.15, marginTop: "3px" }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </Link>
            </li>
          );
        })}
      </motion.ul>

      {accessory && (
        <motion.div
          layout
          transition={dockSpring}
          className="rounded-circle shadow-lg border d-flex align-items-center justify-content-center flex-shrink-0 position-relative"
          style={{
            width: minimized ? "44px" : "clamp(48px, 13vw, 56px)",
            height: minimized ? "44px" : "clamp(48px, 13vw, 56px)",
            backgroundColor: "rgba(255, 255, 255, 0.94)",
            backdropFilter: "blur(16px)",
            borderColor: "rgba(255, 82, 0, 0.14)",
            transition: prefersReducedMotion ? "none" : "width 0.28s ease, height 0.28s ease",
          }}
        >
          {accessory}
        </motion.div>
      )}
    </motion.nav>
  );
}

export default BottomNavigation;
