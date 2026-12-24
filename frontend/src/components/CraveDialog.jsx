import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { LiquidButton } from "./LiquidButton";
import { SPRING_SNAPPY } from "./MotionPrimitives";

const DIALOG_EVENT = "cravecart:open-dialog";

export function craveConfirm({
  title = "Please Confirm",
  message = "Are you sure you want to proceed?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary", // "primary" | "danger" | "warning"
} = {}) {
  return new Promise((resolve) => {
    window.dispatchEvent(
      new CustomEvent(DIALOG_EVENT, {
        detail: {
          mode: "confirm",
          title,
          message,
          confirmLabel,
          cancelLabel,
          tone,
          resolve,
        },
      })
    );
  });
}

export function cravePrompt({
  title = "Enter Details",
  message = "",
  placeholder = "",
  defaultValue = "",
  inputType = "text",
  confirmLabel = "Submit",
  cancelLabel = "Cancel",
  tone = "primary",
} = {}) {
  return new Promise((resolve) => {
    window.dispatchEvent(
      new CustomEvent(DIALOG_EVENT, {
        detail: {
          mode: "prompt",
          title,
          message,
          placeholder,
          defaultValue: defaultValue !== undefined && defaultValue !== null ? String(defaultValue) : "",
          inputType,
          confirmLabel,
          cancelLabel,
          tone,
          resolve,
        },
      })
    );
  });
}

const TONE_META = {
  primary: {
    icon: "bi-sparkles",
    bg: "rgba(255, 82, 0, 0.12)",
    color: "#FF5200",
    btnBg: "#FF5200",
    btnHover: "#0F172A",
  },
  danger: {
    icon: "bi-exclamation-triangle-fill",
    bg: "rgba(239, 68, 68, 0.12)",
    color: "#EF4444",
    btnBg: "#EF4444",
    btnHover: "#991B1B",
  },
  warning: {
    icon: "bi-info-circle-fill",
    bg: "rgba(245, 158, 11, 0.14)",
    color: "#D97706",
    btnBg: "#FF5200",
    btnHover: "#0F172A",
  },
};

export default function CraveDialog() {
  const [dialog, setDialog] = useState(null);
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    const onOpen = (e) => {
      const detail = e.detail || {};
      setInputVal(detail.defaultValue || "");
      setDialog(detail);
    };
    window.addEventListener(DIALOG_EVENT, onOpen);
    return () => window.removeEventListener(DIALOG_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!dialog) return;
    if (dialog.mode === "prompt") {
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 60);
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        dialog.resolve(dialog.mode === "confirm" ? false : null);
        setDialog(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog]);

  const handleCancel = () => {
    if (!dialog) return;
    dialog.resolve(dialog.mode === "confirm" ? false : null);
    setDialog(null);
  };

  const handleConfirm = (e) => {
    e?.preventDefault();
    if (!dialog) return;
    if (dialog.mode === "prompt") {
      dialog.resolve(inputVal);
    } else {
      dialog.resolve(true);
    }
    setDialog(null);
  };

  const meta = TONE_META[dialog?.tone] || TONE_META.primary;

  return (
    <AnimatePresence>
      {dialog && (
        <motion.div
          key="crave-dialog-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleCancel}
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            zIndex: 2100,
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="crave-dialog-title"
        >
          <motion.form
            onSubmit={handleConfirm}
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={SPRING_SNAPPY}
            onClick={(e) => e.stopPropagation()}
            className="w-100 p-4 p-sm-4 shadow-xl"
            style={{
              maxWidth: "430px",
              borderRadius: "24px",
              backgroundColor: "rgba(255, 255, 255, 0.96)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1px solid rgba(255, 82, 0, 0.18)",
            }}
          >
            <div className="d-flex align-items-start gap-3 mb-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                  width: "44px",
                  height: "44px",
                  backgroundColor: meta.bg,
                  color: meta.color,
                }}
              >
                <i className={`bi ${meta.icon} fs-5`}></i>
              </div>
              <div className="min-w-0 flex-grow-1">
                <h5 id="crave-dialog-title" className="fw-bold font-heading text-dark mb-1">
                  {dialog.title}
                </h5>
                {dialog.message && (
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.5, whiteSpace: "pre-line" }}>
                    {dialog.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-sm btn-light rounded-circle border-0 text-muted flex-shrink-0"
                style={{ width: "30px", height: "30px" }}
                aria-label="Close"
              >
                <i className="bi bi-x-lg" style={{ fontSize: "12px" }}></i>
              </button>
            </div>

            {dialog.mode === "prompt" && (
              <div className="mb-3">
                <input
                  ref={inputRef}
                  type={dialog.inputType || "text"}
                  className="form-control px-4 py-2 rounded-pill shadow-none"
                  style={{
                    backgroundColor: "#F8FAFC",
                    border: "1px solid rgba(15, 23, 42, 0.14)",
                    color: "#0F172A",
                    fontSize: "0.94rem",
                  }}
                  placeholder={dialog.placeholder}
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                />
              </div>
            )}

            <div className="d-flex align-items-center justify-content-end gap-2 mt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-sm btn-light border rounded-pill px-4 py-2 fw-semibold text-secondary"
              >
                {dialog.cancelLabel || "Cancel"}
              </button>
              <LiquidButton
                type="submit"
                hoverScale={1.03}
                className="btn-sm rounded-pill px-4 py-2 fw-semibold"
                style={{
                  "--liquid-button-background-color": meta.btnBg,
                  "--liquid-button-color": meta.btnHover,
                  color: "#FFFFFF",
                }}
              >
                {dialog.confirmLabel || "Confirm"}
              </LiquidButton>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
