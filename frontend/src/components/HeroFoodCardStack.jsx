import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";
import TiltedCard, { TiltedCardLayer } from "./TiltedCard";

const DEFAULT_FOOD_CARDS = [
  {
    id: "biryani",
    title: "Hyderabadi Dum Biryani",
    subtitle: "Paradise Biryani & Kebabs • 28 mins",
    tag: "Bestseller • ₹299",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=900&auto=format&fit=crop&q=80",
    to: "/foods?category=Biryani",
  },
  {
    id: "pizza",
    title: "Wood-Fired Margherita",
    subtitle: "Artisan Crust Kitchen • 25 mins",
    tag: "Chef's Pick • ₹349",
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900&auto=format&fit=crop&q=80",
    to: "/foods?category=Pizza",
  },
  {
    id: "burger",
    title: "Double Smash Burger",
    subtitle: "Craft Grill House • 22 mins",
    tag: "Trending • ₹249",
    rating: "4.7",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&auto=format&fit=crop&q=80",
    to: "/foods?category=Burger",
  },
  {
    id: "dosa",
    title: "Ghee Roast Masala Dosa",
    subtitle: "Saravana Bhavan • 20 mins",
    tag: "South Indian • ₹179",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=900&auto=format&fit=crop&q=80",
    to: "/foods?search=dosa",
  },
  {
    id: "dessert",
    title: "Belgian Chocolate Truffle",
    subtitle: "Sweet Bakehouse • 18 mins",
    tag: "Dessert • ₹199",
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=900&auto=format&fit=crop&q=80",
    to: "/foods?category=Desserts",
  },
];

const STACK_OFFSETS = [
  { rotate: 0, x: 0, y: 0, scale: 1, opacity: 1 },
  { rotate: 5.5, x: 16, y: 10, scale: 0.95, opacity: 0.94 },
  { rotate: -5, x: -14, y: 18, scale: 0.9, opacity: 0.85 },
  { rotate: 3.5, x: 10, y: 26, scale: 0.85, opacity: 0.72 },
];

/**
 * Split-hero draggable stack of food photograph cards with 3D TiltedCard effect.
 * Dragging the top card away sends it to the back of the stack.
 */
export default function HeroFoodCardStack({ cards = DEFAULT_FOOD_CARDS }) {
  const [stack, setStack] = useState(cards);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const sendToBack = (id) => {
    setStack((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx === -1) return prev;
      const copy = [...prev];
      const [removed] = copy.splice(idx, 1);
      copy.push(removed);
      return copy;
    });
  };

  const bringToFront = (id) => {
    setStack((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx <= 0) return prev;
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      copy.unshift(picked);
      return copy;
    });
  };

  const visibleCards = stack.slice(0, 4);

  return (
    <div className="d-flex flex-column align-items-center justify-content-center w-100 py-2">
      <div
        className="position-relative d-flex align-items-center justify-content-center"
        style={{
          width: "min(100%, 370px)",
          height: "clamp(340px, 46vw, 430px)",
        }}
      >
        {[...visibleCards].reverse().map((card) => {
          const stackPos = visibleCards.findIndex((c) => c.id === card.id);
          const isTop = stackPos === 0;
          const preset = STACK_OFFSETS[stackPos] || STACK_OFFSETS[STACK_OFFSETS.length - 1];

          return (
            <motion.div
              key={card.id}
              style={{
                position: "absolute",
                inset: 0,
                zIndex: visibleCards.length - stackPos,
                cursor: isTop ? "grab" : "pointer",
                touchAction: "none",
              }}
              animate={{
                rotate: preset.rotate,
                x: preset.x,
                y: preset.y,
                scale: preset.scale,
                opacity: preset.opacity,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 24 }
              }
              drag={isTop && !prefersReducedMotion}
              dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
              dragElastic={0.68}
              whileDrag={{ cursor: "grabbing", scale: 1.03 }}
              onDragEnd={(_, info) => {
                const dist = Math.hypot(info.offset.x, info.offset.y);
                const vel = Math.hypot(info.velocity.x, info.velocity.y);
                if (dist > 85 || vel > 450) {
                  sendToBack(card.id);
                }
              }}
              onClick={() => {
                if (!isTop) bringToFront(card.id);
              }}
            >
              <TiltedCard
                imageSrc={card.image}
                altText={card.title}
                captionText={isTop ? "Drag card away" : card.title}
                showTooltip={isTop}
                containerWidth="100%"
                containerHeight="100%"
                imageWidth="100%"
                imageHeight="100%"
                rotateAmplitude={isTop ? 12 : 0}
                scaleOnHover={isTop ? 1.03 : 1}
                glare={isTop ? 0.5 : 0.15}
                shadow={isTop ? 0.55 : 0.25}
                radius={24}
                intro={false}
              >
                {/* Bottom Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(15,23,42,0.08) 32%, rgba(15,23,42,0.88) 100%)",
                    pointerEvents: "none",
                  }}
                />

                {/* Top Floating Chips */}
                <TiltedCardLayer depth={22}>
                  <div className="d-flex justify-content-between align-items-center p-3">
                    <span
                      className="badge rounded-pill px-3 py-2 text-white fw-semibold"
                      style={{
                        backgroundColor: "rgba(15, 23, 42, 0.55)",
                        backdropFilter: "blur(8px)",
                        fontSize: "0.75rem",
                      }}
                    >
                      {card.tag}
                    </span>
                    <span
                      className="badge rounded-pill px-2 py-1 text-dark fw-bold d-inline-flex align-items-center gap-1"
                      style={{ backgroundColor: "rgba(255, 255, 255, 0.92)", fontSize: "0.75rem" }}
                    >
                      <i className="bi bi-star-fill text-warning"></i> {card.rating}
                    </span>
                  </div>
                </TiltedCardLayer>

                {/* Bottom Floating Dish Title & CTA */}
                <TiltedCardLayer depth={32}>
                  <div className="position-absolute bottom-0 start-0 end-0 p-3 p-sm-4 text-start">
                    <h4
                      className="fw-bold font-heading text-white mb-1"
                      style={{ fontSize: "1.28rem", textShadow: "0 2px 8px rgba(0,0,0,0.45)" }}
                    >
                      {card.title}
                    </h4>
                    <div className="d-flex align-items-center justify-content-between gap-2">
                      <span
                        className="small text-white opacity-90 text-truncate"
                        style={{ textShadow: "0 1px 4px rgba(0,0,0,0.45)" }}
                      >
                        {card.subtitle}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(card.to);
                        }}
                        className="btn btn-sm rounded-pill px-3 py-1 fw-semibold text-white flex-shrink-0"
                        style={{
                          backgroundColor: "#FF5200",
                          border: "none",
                          fontSize: "0.78rem",
                        }}
                      >
                        Order
                      </button>
                    </div>
                  </div>
                </TiltedCardLayer>
              </TiltedCard>
            </motion.div>
          );
        })}
      </div>

      {/* Subtle Stack Controls */}
      <div className="d-flex align-items-center gap-3 mt-4">
        <div className="d-flex align-items-center gap-1">
          {cards.map((c) => {
            const active = stack[0]?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-label={`Show ${c.title}`}
                onClick={() => bringToFront(c.id)}
                className="border-0 p-0 rounded-pill"
                style={{
                  width: active ? "22px" : "8px",
                  height: "8px",
                  backgroundColor: active ? "#FF5200" : "rgba(15, 23, 42, 0.22)",
                  transition: "all 0.25s ease",
                  cursor: "pointer",
                }}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => sendToBack(stack[0]?.id)}
          className="btn btn-sm rounded-pill px-3 py-1 fw-semibold text-dark"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.72)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255, 82, 0, 0.2)",
            fontSize: "0.76rem",
          }}
        >
          Drag or Next Dish →
        </button>
      </div>
    </div>
  );
}
