import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import TiltedCard, { TiltedCardLayer } from "./TiltedCard";

const DEFAULT_PANELS = [
  {
    id: "discover",
    label: "Discover",
    caption: "Explore chef-curated dishes from top local kitchens.",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "prepare",
    label: "Prepare",
    caption: "Freshly cooked and sealed with tamper-evident care.",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "track",
    label: "Track",
    caption: "Watch your delivery partner arrive in real-time GPS.",
    image:
      "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=900&auto=format&fit=crop&q=80",
  },
  {
    id: "savor",
    label: "Savor",
    caption: "Hot, delicious meals delivered in under 30 minutes.",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=900&auto=format&fit=crop&q=80",
  },
];

/**
 * 4-Panel Expanding Accordion Gallery for the Hero section:
 * - Hovering or clicking any strip smoothly expands it while collapsing siblings
 * - Auto-cycles every 4s when not hovered
 * - Fully responsive height & typography across mobile, tablet, and desktop
 */
export default function HeroExpandingGallery({
  panels = DEFAULT_PANELS,
  autoPlay = true,
  autoPlayInterval = 4200,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!autoPlay || isHovered || panels.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % panels.length);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, isHovered, panels.length]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="d-flex align-items-stretch w-100"
      style={{
        gap: "10px",
        height: "clamp(280px, 44vw, 430px)",
      }}
    >
      {panels.map((panel, idx) => {
        const isActive = idx === activeIndex;

        return (
          <motion.div
            key={panel.id}
            role="button"
            tabIndex={0}
            aria-expanded={isActive}
            aria-label={`${panel.label}: ${panel.caption}`}
            onMouseEnter={() => setActiveIndex(idx)}
            onClick={() => setActiveIndex(idx)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveIndex(idx);
              }
            }}
            animate={{
              flexGrow: isActive ? 3.8 : 0.75,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 28 }
            }
            className="position-relative"
            style={{
              flexBasis: 0,
              minWidth: "46px",
              height: "100%",
              cursor: "pointer",
            }}
          >
            <TiltedCard
              imageSrc={panel.image}
              altText={panel.label}
              captionText={panel.label}
              showTooltip={isActive}
              containerWidth="100%"
              containerHeight="100%"
              imageWidth="100%"
              imageHeight="100%"
              rotateAmplitude={10}
              scaleOnHover={1.03}
              glare={0.45}
              shadow={0.45}
              radius={20}
              intro={false}
              onClick={() => setActiveIndex(idx)}
            >
              {/* Bottom Gradient Scrim */}
              <div
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{
                  background: isActive
                    ? "linear-gradient(180deg, rgba(15,23,42,0.05) 35%, rgba(15,23,42,0.86) 100%)"
                    : "linear-gradient(180deg, rgba(15,23,42,0.18) 25%, rgba(15,23,42,0.78) 100%)",
                  pointerEvents: "none",
                }}
              />

              {/* Floating 3D Label & Caption */}
              <TiltedCardLayer depth={28}>
                <div
                  className="position-absolute bottom-0 start-0 end-0 p-2 p-sm-3 text-start"
                  style={{ zIndex: 2 }}
                >
                  <div
                    className="fw-bold font-heading text-white text-truncate"
                    style={{
                      fontSize: isActive ? "1.15rem" : "0.85rem",
                      textShadow: "0 2px 6px rgba(0,0,0,0.45)",
                      transition: "font-size 0.25s ease",
                    }}
                  >
                    {panel.label}
                  </div>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.p
                        key="caption"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.22 }}
                        className="small text-white mb-0 mt-1 opacity-90 d-none d-sm-block"
                        style={{
                          fontSize: "0.82rem",
                          lineHeight: 1.4,
                          maxWidth: "280px",
                          textShadow: "0 1px 4px rgba(0,0,0,0.45)",
                        }}
                      >
                        {panel.caption}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </TiltedCardLayer>
            </TiltedCard>
          </motion.div>
        );
      })}
    </div>
  );
}
