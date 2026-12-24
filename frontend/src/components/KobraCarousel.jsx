import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { SPRING_SNAPPY } from "./MotionPrimitives";

/**
 * Fanned Card Deck Carousel built with motion/react:
 * - Symmetrical arc/fan of vertical photo cards with 3D-like depth, rotation & scale
 * - Clicking any side card brings it to the center
 * - Pointer swipe/drag, keyboard ArrowLeft/ArrowRight, and auto-play (pauses on hover)
 * - Centered Title, Location/Kitchen subtitle, < > arrow buttons, and Explore CTA pill
 */
export default function KobraCarousel({
  items = [],
  autoPlay = true,
  autoPlayInterval = 4500,
  ctaLabel = "Explore",
  ariaLabel = "Featured Dishes Fan Carousel",
  className = "",
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  const isDraggingRef = useRef(false);

  const count = items.length;

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const next = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count <= 1) return;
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

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 992;

  const cardWidth = isMobile ? 175 : isTablet ? 230 : 280;
  const cardHeight = isMobile ? 230 : isTablet ? 300 : 365;
  const stepX = isMobile ? 76 : isTablet ? 132 : 190;

  // Compute circular signed offset in range [-floor(count/2), +floor(count/2)]
  const getSignedOffset = (idx) => {
    let diff = idx - activeIndex;
    const half = count / 2;
    if (diff > half) diff -= count;
    if (diff < -half) diff += count;
    return diff;
  };

  const handleDragStart = () => {
    isDraggingRef.current = true;
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -36 || info.velocity.x < -250) {
      next();
    } else if (info.offset.x > 36 || info.velocity.x > 250) {
      prev();
    }
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 80);
  };

  const current = items[activeIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`position-relative text-center ${className}`}
      style={{ outline: "none", userSelect: "none" }}
    >
      {/* Fanned Vertical Card Deck */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        className="position-relative mx-auto d-flex align-items-center justify-content-center"
        style={{
          height: `${cardHeight + 90}px`,
          maxWidth: "1140px",
          width: "100%",
          cursor: "grab",
        }}
        whileDrag={{ cursor: "grabbing" }}
      >
        {items.map((item, idx) => {
          const offset = getSignedOffset(idx);
          const absOffset = Math.abs(offset);
          const isCenter = offset === 0;

          // Hide cards beyond +/-2 if list is larger
          const isVisible = absOffset <= 2;

          const x = offset * stepX;
          const y = absOffset === 0 ? 0 : absOffset === 1 ? 24 : 64;
          const rotate = offset * 10;
          const scale = absOffset === 0 ? 1 : absOffset === 1 ? 0.88 : 0.76;
          const opacity = !isVisible ? 0 : absOffset === 0 ? 1 : absOffset === 1 ? 0.88 : 0.58;
          const zIndex = 10 - absOffset;

          return (
            <motion.div
              key={item.id || idx}
              onClick={() => {
                if (isDraggingRef.current) return;
                if (!isCenter) setActiveIndex(idx);
              }}
              animate={{
                x,
                y,
                rotate,
                scale,
                opacity,
                zIndex,
              }}
              whileHover={isCenter ? { scale: 1.03, y: -4 } : { scale: scale + 0.03 }}
              transition={SPRING_SNAPPY}
              style={{
                position: "absolute",
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                borderRadius: "20px",
                overflow: "hidden",
                cursor: isCenter ? "grab" : "pointer",
                pointerEvents: isVisible ? "auto" : "none",
                boxShadow: isCenter
                  ? "0 24px 48px -8px rgba(0, 0, 0, 0.55)"
                  : "0 12px 24px -6px rgba(0, 0, 0, 0.35)",
                border: isCenter ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <img
                src={item.image}
                alt={item.title}
                draggable={false}
                className="w-100 h-100 object-fit-cover"
              />
              {/* Subtle dark vignette on side cards */}
              {!isCenter && (
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{
                    backgroundColor: absOffset === 1 ? "rgba(15, 23, 42, 0.2)" : "rgba(15, 23, 42, 0.42)",
                    pointerEvents: "none",
                  }}
                />
              )}
            </motion.div>
          );
        })}
      </motion.div>

      {/* Bottom Controls + Title + Subtitle + Explore Button */}
      <div className="d-flex align-items-center justify-content-center gap-4 gap-md-5 mt-2 px-2">
        <motion.button
          type="button"
          aria-label="Previous slide"
          onClick={prev}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.9 }}
          transition={SPRING_SNAPPY}
          className="btn p-0 bg-white border shadow-sm rounded-circle d-flex align-items-center justify-content-center text-dark flex-shrink-0"
          style={{
            width: "42px",
            height: "42px",
          }}
        >
          <i className="bi bi-chevron-left"></i>
        </motion.button>

        <div style={{ minWidth: isMobile ? "190px" : "290px" }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || activeIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <h4 className="fw-bold font-heading text-dark mb-1">{current.title}</h4>
              <p className="small text-muted mb-0 d-flex align-items-center justify-content-center gap-1">
                <i className="bi bi-geo-alt text-primary"></i>
                <span>{current.subtitle}</span>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          aria-label="Next slide"
          onClick={next}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.9 }}
          transition={SPRING_SNAPPY}
          className="btn p-0 bg-white border shadow-sm rounded-circle d-flex align-items-center justify-content-center text-dark flex-shrink-0"
          style={{
            width: "42px",
            height: "42px",
          }}
        >
          <i className="bi bi-chevron-right"></i>
        </motion.button>
      </div>

      {/* Centered Explore CTA Pill */}
      {current.to && (
        <div className="mt-3">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            className="d-inline-block"
          >
            <Link
              to={current.to}
              className="btn btn-crave-primary rounded-pill px-4 py-2 fw-semibold font-heading shadow-sm"
            >
              {ctaLabel} <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </motion.div>
        </div>
      )}
    </div>
  );
}
