import React from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main
      className="min-vh-100 d-flex flex-column align-items-center justify-content-center text-center px-4 position-relative overflow-hidden"
      style={{
        backgroundColor: "#08080a",
        zIndex: 2,
      }}
    >
      {/* Subtle ambient radial glow behind 404 */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: "520px",
          height: "320px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.045) 0%, rgba(8,8,10,0) 70%)",
          pointerEvents: "none",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="position-relative d-flex flex-column align-items-center"
        style={{ maxWidth: "540px", zIndex: 1 }}
      >
        <motion.h1
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="m-0 user-select-none"
          style={{
            fontSize: "clamp(112px, 24vw, 232px)",
            fontWeight: 800,
            lineHeight: 0.92,
            letterSpacing: "-0.045em",
            background: "linear-gradient(180deg, #525258 0%, #a8a8b0 48%, #ffffff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          404
        </motion.h1>

        <h2
          className="fw-bold text-white mt-3 mb-2"
          style={{
            fontSize: "clamp(1.25rem, 2.5vw, 1.65rem)",
            letterSpacing: "-0.02em",
          }}
        >
          The page you requested cannot be found.
        </h2>

        <p
          className="mb-4"
          style={{
            color: "#8b8b94",
            fontSize: "0.95rem",
            lineHeight: 1.55,
            maxWidth: "370px",
          }}
        >
          The link may be broken, or the page could have been taken down or renamed.
        </p>

        <motion.button
          type="button"
          onClick={() => navigate("/")}
          whileHover={{ scale: 1.04, y: -1 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 500, damping: 28 }}
          className="btn border-0 fw-semibold"
          style={{
            backgroundColor: "#ffffff",
            color: "#09090b",
            borderRadius: "999px",
            padding: "11px 28px",
            fontSize: "0.9rem",
            boxShadow: "0 10px 30px rgba(255, 255, 255, 0.12)",
          }}
        >
          Go back home
        </motion.button>
      </motion.div>
    </main>
  );
}
