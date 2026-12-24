import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "motion/react";
import { SPRING_SNAPPY } from "./MotionPrimitives";

/**
 * Accessible, interactive Carousel built with motion/react:
 * - Pointer drag with velocity snapping (prevents accidental link clicks during drag)
 * - Keyboard ArrowLeft / ArrowRight navigation
 * - Prev/Next arrow controls & animated pagination dots
 * - Optional coverflow scale/opacity focus & autoPlay (pauses on hover)
 */
export default function MotionCarousel({
  items = [],
  renderItem,
  gap = 18,
  autoPlay = false,
  autoPlayInterval = 4500,
  coverflow = false,
  showArrows = true,
  showDots = true,
  ariaLabel = "Carousel",
  className = "",
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef(null);
  const isDraggingRef = useRef(false);

  const count = items.length;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    updateWidth();

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(updateWidth);
      ro.observe(el);
    }
    window.addEventListener("resize", updateWidth);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", updateWidth);
    };
  }, []);

  // Responsive cards per view
  const cardsPerView =
    containerWidth >= 1100 ? (coverflow ? 3 : 4) : containerWidth >= 768 ? (coverflow ? 2 : 3) : 1.25;

  const maxIndex = coverflow
    ? Math.max(0, count - 1)
    : Math.max(0, count - Math.floor(cardsPerView));

  const goTo = useCallback(
    (index) => {
      if (count === 0) return;
      if (index < 0) {
        setActiveIndex(maxIndex);
      } else if (index > maxIndex) {
        setActiveIndex(0);
      } else {
        setActiveIndex(index);
      }
    },
    [count, maxIndex]
  );

  // Keep activeIndex in bounds when viewport resizes
  useEffect(() => {
    if (activeIndex > maxIndex) {
      setActiveIndex(maxIndex);
    }
  }, [activeIndex, maxIndex]);

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  // Auto-play with pause on hover
  useEffect(() => {
    if (!autoPlay || isHovered || count <= 1 || maxIndex === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((i) => (i >= maxIndex ? 0 : i + 1));
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, isHovered, count, maxIndex]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const itemWidth =
    containerWidth > 0
      ? Math.max(210, (containerWidth - gap * (cardsPerView - 1)) / cardsPerView)
      : 260;

  const stepSize = itemWidth + gap;
  const centerOffset = coverflow && containerWidth > 0 ? (containerWidth - itemWidth) / 2 : 0;
  const targetX = centerOffset - activeIndex * stepSize;

  const handleDragStart = () => {
    isDraggingRef.current = true;
  };

  const handleDragEnd = (_, info) => {
    const threshold = 40;
    if (info.offset.x < -threshold || info.velocity.x < -280) {
      next();
    } else if (info.offset.x > threshold || info.velocity.x > 280) {
      prev();
    }
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 80);
  };

  const handleClickCapture = (e) => {
    if (isDraggingRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  if (count === 0) return null;

  const dotCount = maxIndex + 1;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`position-relative ${className}`}
      style={{ outline: "none", userSelect: "none" }}
    >
      {/* Viewport */}
      <div className="overflow-hidden py-4 px-1" style={{ cursor: "grab" }}>
        <motion.div
          className="d-flex align-items-stretch"
          style={{ gap: `${gap}px` }}
          animate={{ x: targetX }}
          transition={SPRING_SNAPPY}
          drag="x"
          dragConstraints={{ left: targetX - 100, right: targetX + 100 }}
          dragElastic={0.15}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onClickCapture={handleClickCapture}
          whileDrag={{ cursor: "grabbing" }}
        >
          {items.map((item, idx) => {
            const distance = Math.abs(idx - activeIndex);
            const isActive = idx === activeIndex;

            return (
              <motion.div
                key={item.id || idx}
                style={{
                  minWidth: `${itemWidth}px`,
                  maxWidth: `${itemWidth}px`,
                  flexShrink: 0,
                }}
                animate={
                  coverflow
                    ? {
                        scale: isActive ? 1.03 : Math.max(0.88, 1 - distance * 0.07),
                        opacity: isActive ? 1 : Math.max(0.65, 1 - distance * 0.18),
                        y: isActive ? -6 : 4,
                      }
                    : { scale: 1, opacity: 1 }
                }
                transition={SPRING_SNAPPY}
              >
                {renderItem(item, idx, isActive)}
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Controls & Pagination */}
      {(showArrows || showDots) && dotCount > 1 && (
        <div className="d-flex align-items-center justify-content-between mt-1 px-1">
          {/* Pagination Dots */}
          {showDots ? (
            <div className="d-flex align-items-center gap-2" role="tablist" aria-label="Carousel slides">
              {Array.from({ length: dotCount }).map((_, idx) => {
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
                      width: isSelected ? "28px" : "10px",
                      height: "10px",
                      borderRadius: "999px",
                      backgroundColor: isSelected ? "#FF5200" : "#CBD5E1",
                      transition: "width 0.25s ease, background-color 0.25s ease",
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {/* Arrow Buttons */}
          {showArrows && (
            <div className="d-flex align-items-center gap-2">
              <motion.button
                type="button"
                aria-label="Previous slide"
                onClick={prev}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                className="btn btn-sm bg-white border shadow-xs rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "38px", height: "38px" }}
              >
                <i className="bi bi-chevron-left text-dark"></i>
              </motion.button>
              <motion.button
                type="button"
                aria-label="Next slide"
                onClick={next}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                className="btn btn-sm btn-crave-primary shadow-xs rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "38px", height: "38px" }}
              >
                <i className="bi bi-chevron-right text-white"></i>
              </motion.button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
