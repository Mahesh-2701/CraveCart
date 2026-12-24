import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { SPRING_SNAPPY } from "./MotionPrimitives";

/**
 * Full-bleed Showcase Carousel with floating bottom glassmorphism controls:
 * - Top-left title & pin-icon subtitle + top-right action pill
 * - Bottom-centered < [ === . . . ] > glassmorphism bar
 * - Pointer swipe/drag, keyboard ArrowLeft/ArrowRight, and auto-play
 */
export default function ShowcaseCarousel({
  items = [],
  autoPlay = true,
  autoPlayInterval = 4500,
  height = "280px",
  ctaLabel = "Explore",
  ariaLabel = "Featured Showcase Carousel",
  className = "",
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const isDraggingRef = useRef(false);

  const count = items.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  const goTo = useCallback(
    (nextIdx) => {
      if (count <= 1) return;
      const wrapped = ((nextIdx % count) + count) % count;
      setDirection(nextIdx > activeIndex ? 1 : -1);
      setActiveIndex(wrapped);
    },
    [count, activeIndex]
  );

  const next = useCallback(() => {
    if (count <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!autoPlay || isHovered || count <= 1) return;
    const timer = setInterval(next, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, isHovered, count, next]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  if (count === 0) return null;

  const current = items[activeIndex] || items[0];

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 70 : -70,
      opacity: 0,
      scale: 1.04,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
    },
    exit: (dir) => ({
      x: dir > 0 ? -70 : 70,
      opacity: 0,
      scale: 0.98,
      transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
    }),
  };

  const handleDragStart = () => {
    isDraggingRef.current = true;
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -40 || info.velocity.x < -280) {
      next();
    } else if (info.offset.x > 40 || info.velocity.x > 280) {
      prev();
    }
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 80);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`position-relative ${className}`}
      style={{
        width: "100%",
        height,
        borderRadius: "24px",
        overflow: "hidden",
        outline: "none",
        userSelect: "none",
        boxShadow: "0 18px 40px -12px rgba(15, 23, 42, 0.22)",
        backgroundColor: "#0F172A",
      }}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={current.id || activeIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ cursor: "grab" }}
          whileDrag={{ cursor: "grabbing" }}
        >
          <img
            src={current.image}
            alt={current.title}
            draggable={false}
            className="w-100 h-100 object-fit-cover"
          />

          <div
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{
              background:
                "linear-gradient(180deg, rgba(15,23,42,0.74) 0%, rgba(15,23,42,0.14) 45%, rgba(15,23,42,0.58) 100%)",
              pointerEvents: "none",
            }}
          />

          <div className="position-absolute top-0 start-0 end-0 p-4 d-flex justify-content-between align-items-start gap-2">
            <div>
              {current.badge && (
                <span className="badge rounded-pill bg-primary px-2 py-1 font-heading mb-2 d-inline-block">
                  {current.badge}
                </span>
              )}
              <h4 className="fw-bold font-heading text-white mb-1" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}>
                {current.title}
              </h4>
              <p className="small text-white mb-0 d-flex align-items-center gap-1 opacity-90" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.35)" }}>
                <i className="bi bi-geo-alt"></i>
                <span>{current.subtitle}</span>
              </p>
            </div>

            {current.to && (
              <Link
                to={current.to}
                draggable={false}
                onClick={(e) => {
                  if (isDraggingRef.current) e.preventDefault();
                }}
                className="btn btn-sm rounded-pill px-3 py-1 fw-semibold text-white border border-white border-opacity-25 flex-shrink-0"
                style={{
                  backgroundColor: "rgba(255, 82, 0, 0.9)",
                  backdropFilter: "blur(8px)",
                }}
              >
                {ctaLabel} <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom Floating Glassmorphism Controls */}
      {count > 1 && (
        <div
          className="position-absolute bottom-0 start-0 end-0 pb-3 d-flex justify-content-center align-items-center gap-2 z-2"
          style={{ pointerEvents: "none" }}
        >
          <div className="d-flex align-items-center gap-2" style={{ pointerEvents: "auto" }}>
            <motion.button
              type="button"
              aria-label="Previous slide"
              onClick={prev}
              whileHover={{ scale: 1.1, backgroundColor: "rgba(15, 23, 42, 0.68)" }}
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              className="btn p-0 border-0 rounded-circle d-flex align-items-center justify-content-center text-white"
              style={{
                width: "36px",
                height: "36px",
                backgroundColor: "rgba(15, 23, 42, 0.45)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              <i className="bi bi-chevron-left" style={{ fontSize: "14px" }}></i>
            </motion.button>

            <div
              className="d-flex align-items-center gap-2 px-3 rounded-pill"
              role="tablist"
              aria-label="Slide pagination"
              style={{
                height: "36px",
                backgroundColor: "rgba(15, 23, 42, 0.45)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              {items.map((_, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => goTo(idx)}
                    className="btn p-0 border-0"
                    style={{
                      width: isSelected ? "24px" : "7px",
                      height: "7px",
                      borderRadius: "999px",
                      backgroundColor: isSelected ? "#FFFFFF" : "rgba(255, 255, 255, 0.42)",
                      transition: "width 0.28s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease",
                    }}
                  />
                );
              })}
            </div>

            <motion.button
              type="button"
              aria-label="Next slide"
              onClick={next}
              whileHover={{ scale: 1.1, backgroundColor: "rgba(15, 23, 42, 0.68)" }}
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              className="btn p-0 border-0 rounded-circle d-flex align-items-center justify-content-center text-white"
              style={{
                width: "36px",
                height: "36px",
                backgroundColor: "rgba(15, 23, 42, 0.45)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              <i className="bi bi-chevron-right" style={{ fontSize: "14px" }}></i>
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}
