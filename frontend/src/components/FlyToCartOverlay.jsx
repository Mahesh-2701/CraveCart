import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

const FLY_EVENT = "cravecart:fly-to-cart";
export const CART_INCREMENT_EVENT = "cravecart:cart-increment";

/**
 * Trigger a product popup + fly-to-cart animation from any product card.
 */
export function triggerFlyToCart({ sourceEl, image, name }) {
  if (typeof window === "undefined") return;
  const rect = sourceEl ? sourceEl.getBoundingClientRect() : null;
  window.dispatchEvent(
    new CustomEvent(FLY_EVENT, {
      detail: {
        startX: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
        startY: rect ? rect.top + rect.height / 2 : window.innerHeight / 2,
        image,
        name,
      },
    })
  );
}

function findVisibleCartTarget() {
  const targets = Array.from(document.querySelectorAll('[data-cart-target="true"]'));
  for (const el of targets) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
  }
  return { x: window.innerWidth - 140, y: 36 };
}

export default function FlyToCartOverlay() {
  const [flyingItems, setFlyingItems] = useState([]);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onFly = (e) => {
      const { startX, startY, image, name } = e.detail || {};
      const target = findVisibleCartTarget();
      const id = `${Date.now()}_${Math.random()}`;

      if (prefersReducedMotion) {
        window.dispatchEvent(new CustomEvent(CART_INCREMENT_EVENT));
        return;
      }

      setFlyingItems((prev) => [
        ...prev,
        {
          id,
          startX: startX - 34,
          startY: startY - 34,
          endX: target.x - 34,
          endY: target.y - 34,
          image,
          name,
        },
      ]);

      // Increment cart badge right as the flying item lands
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent(CART_INCREMENT_EVENT));
      }, 580);

      setTimeout(() => {
        setFlyingItems((prev) => prev.filter((item) => item.id !== id));
      }, 720);
    };

    window.addEventListener(FLY_EVENT, onFly);
    return () => window.removeEventListener(FLY_EVENT, onFly);
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="position-fixed top-0 start-0 w-100 h-100"
      style={{ pointerEvents: "none", zIndex: 2100 }}
    >
      <AnimatePresence>
        {flyingItems.map((item) => (
          <motion.div
            key={item.id}
            initial={{
              x: item.startX,
              y: item.startY,
              scale: 0.5,
              opacity: 0.9,
            }}
            animate={{
              x: [item.startX, item.startX, item.endX],
              y: [item.startY, item.startY - 26, item.endY],
              scale: [0.5, 1.18, 0.28],
              opacity: [0.95, 1, 0.7],
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{
              duration: 0.65,
              times: [0, 0.28, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="position-absolute rounded-circle overflow-hidden shadow-lg"
            style={{
              width: "68px",
              height: "68px",
              border: "3px solid #FF5200",
              backgroundColor: "#FFFFFF",
            }}
          >
            <img
              src={item.image}
              alt={item.name || "Dish"}
              className="w-100 h-100 object-fit-cover"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
