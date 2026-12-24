import React, { createContext, useContext, useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion, AnimatePresence } from "motion/react";

const CursorContext = createContext(null);

export function useCursor() {
  return useContext(CursorContext);
}

export function CursorProvider({ global = false, children }) {
  const containerRef = useRef(null);
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const [active, setActive] = useState(false);

  return (
    <CursorContext.Provider value={{ cursorX, cursorY, active, setActive, global, containerRef }}>
      {children}
    </CursorContext.Provider>
  );
}

export function CursorContainer({ children, className = "", style = {}, ...props }) {
  const ctx = useCursor();
  const prefersReducedMotion = useReducedMotion();

  const isTouchDevice =
    typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  const handlePointerMove = (e) => {
    if (!ctx || isTouchDevice || e.pointerType === "touch") return;
    if (ctx.global) {
      ctx.cursorX.set(e.clientX);
      ctx.cursorY.set(e.clientY);
    } else if (ctx.containerRef.current) {
      const rect = ctx.containerRef.current.getBoundingClientRect();
      ctx.cursorX.set(e.clientX - rect.left);
      ctx.cursorY.set(e.clientY - rect.top);
    }
    if (!ctx.active) ctx.setActive(true);
  };

  const handlePointerLeave = () => {
    if (ctx) ctx.setActive(false);
  };

  return (
    <div
      ref={ctx?.containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`position-relative ${className}`}
      style={{
        cursor: ctx?.active && !isTouchDevice && !prefersReducedMotion ? "none" : undefined,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export function Cursor({ children, className = "", style = {} }) {
  const ctx = useCursor();
  const prefersReducedMotion = useReducedMotion();
  if (!ctx) return null;

  return (
    <AnimatePresence>
      {ctx.active && (
        <motion.div
          aria-hidden="true"
          className={className}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0 }}
          transition={{ type: "spring", stiffness: 550, damping: 30, opacity: { duration: 0.25 } }}
          style={{
            position: ctx.global ? "fixed" : "absolute",
            top: 0,
            left: 0,
            x: ctx.cursorX,
            y: ctx.cursorY,
            pointerEvents: "none",
            zIndex: 1200,
            transformOrigin: "top left",
            ...style,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CursorFollow({
  children,
  sideOffset = 14,
  alignOffset = 14,
  transition = { stiffness: 500, damping: 50, bounce: 0 },
  className = "",
  style = {},
}) {
  const ctx = useCursor();
  const prefersReducedMotion = useReducedMotion();
  const springX = useSpring(ctx?.cursorX || 0, transition);
  const springY = useSpring(ctx?.cursorY || 0, transition);

  useEffect(() => {
    if (!ctx) return;
    const unsubX = ctx.cursorX.on("change", (v) => springX.set(v + alignOffset));
    const unsubY = ctx.cursorY.on("change", (v) => springY.set(v + sideOffset));
    return () => {
      unsubX();
      unsubY();
    };
  }, [ctx, springX, springY, alignOffset, sideOffset]);

  if (!ctx) return null;

  return (
    <AnimatePresence>
      {ctx.active && (
        <motion.div
          aria-hidden="true"
          className={className}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0 }}
          transition={{ type: "spring", stiffness: 550, damping: 30, opacity: { duration: 0.25 } }}
          style={{
            position: ctx.global ? "fixed" : "absolute",
            top: 0,
            left: 0,
            x: prefersReducedMotion ? ctx.cursorX : springX,
            y: prefersReducedMotion ? ctx.cursorY : springY,
            pointerEvents: "none",
            zIndex: 1199,
            ...style,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
