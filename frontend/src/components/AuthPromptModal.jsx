import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { LiquidButton } from "./LiquidButton";
import OAuthButtons from "./OAuthButtons";
import { SPRING_SNAPPY } from "./MotionPrimitives";

const AUTH_PROMPT_EVENT = "cravecart:auth-prompt";

/**
 * Trigger the big centered Login / Signup popup from anywhere in the app.
 */
export function promptAuth({
  title = "Sign in to continue",
  message = "Log in or create a free CraveCart account to add dishes, apply promo codes, and track your live delivery.",
} = {}) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_PROMPT_EVENT, { detail: { title, message } }));
  }
}

export default function AuthPromptModal() {
  const navigate = useNavigate();
  const [modalState, setModalState] = useState({
    open: false,
    title: "Sign in to continue",
    message: "",
  });

  useEffect(() => {
    const onPrompt = (e) => {
      setModalState({
        open: true,
        title: e.detail?.title || "Sign in to continue",
        message:
          e.detail?.message ||
          "Log in or create a free CraveCart account to unlock ordering, cart saving, and live tracking.",
      });
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setModalState((s) => ({ ...s, open: false }));
      }
    };
    window.addEventListener(AUTH_PROMPT_EVENT, onPrompt);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(AUTH_PROMPT_EVENT, onPrompt);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const close = () => setModalState((s) => ({ ...s, open: false }));

  const goTo = (path) => {
    close();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {modalState.open && (
        <motion.div
          key="auth-prompt-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={close}
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.56)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            zIndex: 2050,
          }}
        >
          <motion.div
            key="auth-prompt-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="authPromptTitle"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={SPRING_SNAPPY}
            className="bg-white shadow-xl text-center position-relative w-100 overflow-hidden"
            style={{
              maxWidth: "460px",
              borderRadius: "28px",
              border: "1px solid rgba(255, 82, 0, 0.18)",
            }}
          >
            {/* Warm Header Accent Band */}
            <div
              className="pt-4 pb-3 px-4 position-relative"
              style={{
                background: "linear-gradient(180deg, #FFF3EB 0%, #FFFFFF 100%)",
              }}
            >
              {/* Close Button */}
              <motion.button
                type="button"
                aria-label="Close popup"
                onClick={close}
                whileHover={{ scale: 1.08, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="btn btn-sm bg-white rounded-circle position-absolute top-0 end-0 m-3 d-flex align-items-center justify-content-center border shadow-xs"
                style={{ width: "36px", height: "36px" }}
              >
                <i className="bi bi-x-lg text-muted"></i>
              </motion.button>

              {/* Pulsing Halo + Brand Icon */}
              <div className="position-relative d-inline-block mb-2">
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.1, 0.35] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  className="position-absolute top-0 start-0 w-100 h-100 rounded-circle"
                  style={{ backgroundColor: "#FF5200" }}
                />
                <motion.div
                  initial={{ scale: 0.6, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.05 }}
                  className="position-relative rounded-circle d-flex align-items-center justify-content-center shadow-md"
                  style={{
                    width: "72px",
                    height: "72px",
                    background: "linear-gradient(135deg, #FF5200 0%, #FF7A00 100%)",
                    color: "#FFFFFF",
                  }}
                >
                  <i className="bi bi-bag-heart-fill fs-2"></i>
                </motion.div>
              </div>

              <div>
                <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-1 font-heading fw-bold">
                  CRAVECART ACCOUNT
                </span>
              </div>
            </div>

            <div className="px-4 pb-4 px-md-5 pb-md-5 pt-2">
              <h3 id="authPromptTitle" className="fw-bold font-heading text-dark mb-2">
                {modalState.title}
              </h3>
              <p className="text-muted small mb-4 px-2" style={{ lineHeight: 1.6 }}>
                {modalState.message}
              </p>

              {/* Prominent Action Buttons */}
              <div className="d-flex flex-column gap-2">
                <LiquidButton
                  hoverScale={1.02}
                  onClick={() => goTo("/user/login")}
                  className="rounded-pill py-3 w-100 shadow-sm"
                  style={{
                    "--liquid-button-background-color": "#FF5200",
                    "--liquid-button-color": "#E04800",
                    color: "#FFFFFF",
                    fontSize: "1rem",
                  }}
                >
                  <i className="bi bi-box-arrow-in-right me-2"></i> Log In to CraveCart
                </LiquidButton>

                <LiquidButton
                  hoverScale={1.02}
                  onClick={() => goTo("/user/signup")}
                  className="rounded-pill py-3 w-100 border"
                  style={{
                    "--liquid-button-background-color": "#FFF5EF",
                    "--liquid-button-color": "#FF5200",
                    borderColor: "rgba(255, 82, 0, 0.25)",
                    color: "#0F172A",
                    fontSize: "1rem",
                  }}
                >
                  <i className="bi bi-person-plus me-2"></i> Create Free Account
                </LiquidButton>

                <div className="d-flex align-items-center gap-2 my-2">
                  <hr className="flex-grow-1 border-secondary opacity-25 m-0" />
                  <span className="small text-muted">or</span>
                  <hr className="flex-grow-1 border-secondary opacity-25 m-0" />
                </div>

                <OAuthButtons dark={false} onSuccess={close} />
              </div>

              <button
                type="button"
                onClick={close}
                className="btn btn-link btn-sm text-muted text-decoration-none mt-3"
              >
                Maybe later, keep browsing
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
