import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { LiquidButton } from "./LiquidButton";
import { SPRING_SNAPPY } from "./MotionPrimitives";

const PARTNER_TABS = [
  {
    id: "restaurants",
    icon: "bi-shop-window",
    label: "Partner with CraveCart",
    sub: "Kitchen Display System & instant dispatch",
    ctaLabel: "Merchant Portal",
    ctaTo: "/restaurant/view",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&auto=format&fit=crop&q=80",
    dashboardTitle: "Kitchen Operations",
    events: [
      { title: "New order #CC-4092 received", time: "Just now", badge: "Live", badgeClass: "bg-white text-dark" },
      { title: "Hyderabadi Biryani — Preparing", time: "4 min ago", badge: "Cooking", badgeClass: "bg-warning text-dark" },
      { title: "Rider dispatched for pickup", time: "12 min ago", badge: "Ready", badgeClass: "bg-success text-white" },
    ],
  },
  {
    id: "riders",
    icon: "bi-bicycle",
    label: "Ride & Earn with CraveCart",
    sub: "Flexible shifts, GPS routing & instant payouts",
    ctaLabel: "Join Driver Fleet",
    ctaTo: "/delivery",
    image:
      "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=900&auto=format&fit=crop&q=80",
    dashboardTitle: "Rider Telemetry",
    events: [
      { title: "Incoming trip offer — Indiranagar", time: "Just now", badge: "₹85 Est.", badgeClass: "bg-white text-dark" },
      { title: "OTP handover verified", time: "9 min ago", badge: "Delivered", badgeClass: "bg-success text-white" },
      { title: "Instant payout settled to UPI", time: "25 min ago", badge: "Settled", badgeClass: "bg-primary text-white" },
    ],
  },
  {
    id: "insights",
    icon: "bi-graph-up-arrow",
    label: "Surface Live Insights",
    sub: "Real-time demand heatmaps & SLA tracking",
    ctaLabel: "Explore Platform",
    ctaTo: "/restaurants",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&auto=format&fit=crop&q=80",
    dashboardTitle: "Dispatch Intelligence",
    events: [
      { title: "Peak dinner surge in Koramangala", time: "2 min ago", badge: "High Demand", badgeClass: "bg-white text-dark" },
      { title: "Avg. delivery SLA: 26 mins", time: "15 min ago", badge: "On Time", badgeClass: "bg-success text-white" },
      { title: "99.4% kitchen acceptance rate", time: "1 hour ago", badge: "Healthy", badgeClass: "bg-info text-dark" },
    ],
  },
];

export default function PartnerShowcaseSection() {
  const [activeId, setActiveId] = useState(PARTNER_TABS[0].id);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const activeTab = PARTNER_TABS.find((t) => t.id === activeId) || PARTNER_TABS[0];

  return (
    <section
      className="container d-flex flex-column justify-content-center py-5"
      style={{ minHeight: "100vh" }}
    >
      <div className="row align-items-center g-4 g-lg-5 py-3">
        {/* Left Column: Headline, Description, Interactive Tabs & CTA */}
        <div className="col-12 col-lg-5">
          <span
            className="text-primary fw-bold text-uppercase small d-inline-block mb-2"
            style={{ letterSpacing: "1.2px" }}
          >
            For Kitchens &amp; Riders
          </span>
          <h2
            className="fw-bold font-heading text-dark mb-3"
            style={{
              fontSize: "clamp(1.9rem, 3.6vw, 2.75rem)",
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
            }}
          >
            Built to power every kitchen &amp; delivery
          </h2>
          <p className="text-muted mb-4" style={{ fontSize: "0.98rem", lineHeight: 1.6, maxWidth: "430px" }}>
            Let CraveCart automate live order routing, kitchen prep queues, and instant rider payouts from one unified dashboard.
          </p>

          {/* Interactive Tab Selector Rows */}
          <div className="d-flex flex-column gap-2 mb-4">
            {PARTNER_TABS.map((tab) => {
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveId(tab.id)}
                  className="btn text-start position-relative border-0 rounded-3 px-3 py-3 d-flex align-items-center gap-3"
                  style={{
                    backgroundColor: "transparent",
                    color: isActive ? "#0F172A" : "#64748B",
                    zIndex: 1,
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="partnerShowcaseTabPill"
                      transition={prefersReducedMotion ? { duration: 0.15 } : SPRING_SNAPPY}
                      className="position-absolute top-0 start-0 w-100 h-100 rounded-3"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.9)",
                        border: "1px solid rgba(255, 82, 0, 0.22)",
                        boxShadow: "0 10px 26px -10px rgba(15, 23, 42, 0.14)",
                        zIndex: -1,
                      }}
                    />
                  )}
                  <i
                    className={`bi ${tab.icon} fs-5 flex-shrink-0`}
                    style={{ color: isActive ? "#FF5200" : "#94A3B8" }}
                  ></i>
                  <div className="min-w-0">
                    <div className="fw-bold font-heading" style={{ fontSize: "0.96rem" }}>
                      {tab.label}
                    </div>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="text-muted small text-truncate"
                        style={{ fontSize: "0.8rem" }}
                      >
                        {tab.sub}
                      </motion.div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <LiquidButton
            hoverScale={1.03}
            onClick={() => navigate(activeTab.ctaTo)}
            className="rounded-pill px-4 py-2 shadow-sm"
            style={{
              "--liquid-button-background-color": "#FF5200",
              "--liquid-button-color": "#0F172A",
              color: "#FFFFFF",
            }}
          >
            {activeTab.ctaLabel} <i className="bi bi-arrow-right ms-1"></i>
          </LiquidButton>
        </div>

        {/* Right Column: Photo Backdrop + Floating Dark Frosted Dashboard Card */}
        <div className="col-12 col-lg-7">
          <div
            className="position-relative overflow-hidden shadow-lg d-flex align-items-center justify-content-center p-3 p-sm-4 p-md-5"
            style={{
              minHeight: "clamp(360px, 52vh, 470px)",
              borderRadius: "24px",
              backgroundColor: "#0F172A",
            }}
          >
            {/* Cross-fading Background Photo */}
            <AnimatePresence mode="wait">
              <motion.img
                key={activeTab.image}
                src={activeTab.image}
                alt={activeTab.label}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 0.72, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
                style={{ filter: "contrast(1.06) brightness(0.85)" }}
              />
            </AnimatePresence>

            <div
              aria-hidden="true"
              className="position-absolute top-0 start-0 w-100 h-100"
              style={{
                background:
                  "linear-gradient(180deg, rgba(15, 23, 42, 0.25) 0%, rgba(15, 23, 42, 0.65) 100%)",
                pointerEvents: "none",
              }}
            />

            {/* Floating Dark Dashboard Card */}
            <motion.div
              layout
              className="position-relative z-1 w-100 p-3 p-sm-4 text-white"
              style={{
                maxWidth: "460px",
                borderRadius: "18px",
                backgroundColor: "rgba(18, 18, 22, 0.88)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                boxShadow: "0 24px 48px -12px rgba(0, 0, 0, 0.55)",
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h6 className="fw-bold font-heading text-white mb-0" style={{ fontSize: "0.98rem" }}>
                  {activeTab.dashboardTitle}
                </h6>
                <span className="spinner-grow spinner-grow-sm text-primary" style={{ width: "8px", height: "8px" }} />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab.id}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="d-flex flex-column gap-2"
                >
                  {activeTab.events.map((ev, i) => (
                    <motion.div
                      key={ev.title}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, delay: i * 0.06 }}
                      className="d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded-3"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.06)",
                        border: "1px solid rgba(255, 255, 255, 0.07)",
                      }}
                    >
                      <div className="min-w-0">
                        <div className="fw-semibold text-white text-truncate" style={{ fontSize: "0.84rem" }}>
                          {ev.title}
                        </div>
                        <div style={{ fontSize: "0.73rem", color: "rgba(255, 255, 255, 0.56)" }}>
                          {ev.time}
                        </div>
                      </div>
                      <span
                        className={`badge rounded-pill px-2 py-1 flex-shrink-0 ${ev.badgeClass}`}
                        style={{ fontSize: "0.7rem", fontWeight: 600 }}
                      >
                        {ev.badge}
                      </span>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
