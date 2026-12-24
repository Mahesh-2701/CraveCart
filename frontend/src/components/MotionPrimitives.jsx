import React from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "motion/react";

export const SPRING_SNAPPY = { type: "spring", stiffness: 380, damping: 28 };
export const SPRING_GENTLE = { type: "spring", stiffness: 240, damping: 26 };

/**
 * Scroll-linked progress bar with an animated Delivery Rider on a bike
 * riding along the leading edge as the user scrolls.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  const riderLeft = useTransform(
    smoothProgress,
    (v) => `calc(${(v * 100).toFixed(2)}% - ${(v * 26).toFixed(1)}px)`
  );
  const wheelRotate = useTransform(smoothProgress, (v) => v * 1440);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "24px",
        zIndex: 2000,
        pointerEvents: "none",
      }}
    >
      {/* Glowing Progress Track */}
      <motion.div
        style={{
          scaleX: smoothProgress,
          transformOrigin: "0% 50%",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "3px",
          background: "linear-gradient(90deg, #FF5200 0%, #FF8A00 100%)",
          boxShadow: "0 0 8px rgba(255, 82, 0, 0.5)",
        }}
      />

      {/* Small & Cute Delivery Scooter Rider */}
      <motion.div
        style={{
          position: "absolute",
          top: "3px",
          left: riderLeft,
          width: "26px",
          height: "20px",
          filter: "drop-shadow(0 2px 4px rgba(255, 82, 0, 0.3))",
        }}
        animate={prefersReducedMotion ? undefined : { y: [0, -1.2, 0] }}
        transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 32 24" width="26" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Tiny puff */}
          <circle cx="2" cy="17.5" r="1.1" fill="#FF8A00" opacity="0.55" />
          <circle cx="4.8" cy="18.2" r="0.8" fill="#FF5200" opacity="0.45" />
          {/* Cute Delivery Box */}
          <rect x="6" y="8" width="6.5" height="5.5" rx="2" fill="#FF5200" stroke="#FFFFFF" strokeWidth="0.9" />
          {/* Cute Scooter Body */}
          <path d="M8 15.5C8 13.8 9.3 13 11 13H19.5C21.2 13 22.8 14.2 23.2 16L24 17.5H7.5L8 15.5Z" fill="#FF5200" />
          {/* Handlebar & Headlight */}
          <path d="M20.5 13L19.2 8.5H21.5" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="22.8" cy="12" r="1.3" fill="#FBBF24" />
          {/* Cute Rider with Round Helmet */}
          <circle cx="16" cy="6.2" r="3" fill="#0F172A" />
          <path d="M16 3.8C17.6 3.8 18.8 4.8 18.8 6.2H14.5C14.5 4.8 15.1 3.8 16 3.8Z" fill="#FF5200" />
          <path d="M15.5 9.2L17.5 11.8L19.8 11.2" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Back Wheel */}
          <motion.g style={{ originX: "9.5px", originY: "18.5px", rotate: prefersReducedMotion ? 0 : wheelRotate }}>
            <circle cx="9.5" cy="18.5" r="3.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
            <circle cx="9.5" cy="18.5" r="1" fill="#FF5200" />
          </motion.g>
          {/* Front Wheel */}
          <motion.g style={{ originX: "22.5px", originY: "18.5px", rotate: prefersReducedMotion ? 0 : wheelRotate }}>
            <circle cx="22.5" cy="18.5" r="3.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
            <circle cx="22.5" cy="18.5" r="1" fill="#FF5200" />
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Smooth page entrance wrapper.
 */
export function PageTransition({ children, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-triggered reveal for below-the-fold sections.
 */
export function ScrollReveal({ children, className = "", delay = 0, y = 24 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered container & item for grids and lists.
 */
export function StaggerContainer({ children, className = "", stagger = 0.05 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 16, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
