/*
From Uiverse.io by Yaya12085 - https://uiverse.io/Yaya12085/silly-skunk-16
MIT License, Copyright (c) Yaya12085 (Yaya Mohamed)
*/

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import "./CookieConsent.css";

const COOKIE_NAME = "cravecart_cookie_consent";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

function readConsentCookie() {
  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${COOKIE_NAME}=`));
    if (match) {
      return JSON.parse(decodeURIComponent(match.split("=")[1]));
    }
    const stored = localStorage.getItem(COOKIE_NAME);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function writeConsentCookie(prefs) {
  const payload = {
    essential: true,
    preferences: Boolean(prefs.preferences),
    analytics: Boolean(prefs.analytics),
    consentedAt: new Date().toISOString(),
  };
  try {
    const encoded = encodeURIComponent(JSON.stringify(payload));
    document.cookie = `${COOKIE_NAME}=${encoded}; max-age=${ONE_YEAR_SECONDS}; path=/; SameSite=Lax`;
    localStorage.setItem(COOKIE_NAME, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
  return payload;
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [prefs, setPrefs] = useState({ preferences: true, analytics: true });

  useEffect(() => {
    const existing = readConsentCookie();
    if (!existing) {
      const timer = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    writeConsentCookie({ preferences: true, analytics: true });
    setVisible(false);
  };

  const handleSavePrefs = () => {
    writeConsentCookie(prefs);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label="Cookie Notice"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="crave-cookie-wrapper"
        >
          <div className="crave-cookie-card">
            <span className="crave-cookie-title font-heading">🍪 Cookie Notice</span>

            <p className="crave-cookie-description">
              We use cookies to remember your delivery area, keep your cart safe, and serve a smoother CraveCart experience.{" "}
              <button
                type="button"
                className="crave-cookie-policy-link"
                onClick={() => {
                  setShowPolicy((p) => !p);
                  setShowPrefs(false);
                }}
              >
                {showPolicy ? "Hide policy" : "Read cookies policies"}
              </button>
              .
            </p>

            <AnimatePresence initial={false}>
              {showPolicy && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="overflow-hidden"
                >
                  <div className="crave-cookie-prefs-panel small text-muted" style={{ fontSize: "0.78rem", lineHeight: 1.45 }}>
                    <strong className="text-dark d-block mb-1">CraveCart Cookie Policy</strong>
                    Essential cookies power login sessions and cart checkout. Optional preference and analytics cookies remember your neighborhood and help us improve dish recommendations.
                  </div>
                </motion.div>
              )}

              {showPrefs && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="overflow-hidden"
                >
                  <div className="crave-cookie-prefs-panel d-flex flex-column gap-2" style={{ fontSize: "0.8rem" }}>
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="fw-semibold text-dark">Essential (Cart &amp; Auth)</span>
                      <span className="badge rounded-pill bg-success bg-opacity-10 text-success">Always On</span>
                    </div>
                    <label className="d-flex align-items-center justify-content-between mb-0" style={{ cursor: "pointer" }}>
                      <span className="text-dark">Location &amp; Preferences</span>
                      <input
                        type="checkbox"
                        className="form-check-input m-0"
                        checked={prefs.preferences}
                        onChange={(e) => setPrefs((p) => ({ ...p, preferences: e.target.checked }))}
                      />
                    </label>
                    <label className="d-flex align-items-center justify-content-between mb-0" style={{ cursor: "pointer" }}>
                      <span className="text-dark">Analytics &amp; Personalization</span>
                      <input
                        type="checkbox"
                        className="form-check-input m-0"
                        checked={prefs.analytics}
                        onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
                      />
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="crave-cookie-actions">
              <button
                type="button"
                className="crave-cookie-pref"
                onClick={() => {
                  setShowPrefs((p) => !p);
                  setShowPolicy(false);
                }}
              >
                {showPrefs ? "Close preferences" : "Manage your preferences"}
              </button>

              {showPrefs ? (
                <button type="button" className="crave-cookie-accept" onClick={handleSavePrefs}>
                  Save
                </button>
              ) : (
                <button type="button" className="crave-cookie-accept" onClick={handleAcceptAll}>
                  Accept
                </button>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
