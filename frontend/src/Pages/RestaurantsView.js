import React, { useState } from "react";
import { motion } from "motion/react";
import RestaurantNavbar from "../components/RestaurantNavbar";
import Footer from "../components/Footer";
import RestaurantLogin from "../components/RestaurantLogin";
import RestaurantSignin from "../components/RestaurantSignin";
import CraveCartLogo from "../components/CraveCartLogo";

export default function RestaurantsView() {
  const [activeTab, setActiveTab] = useState("login");

  return (
    <div className="min-vh-100 d-flex flex-column bg-transparent position-relative">
      <RestaurantNavbar />

      {/* Split-Screen Portal Matching CraveCart Light & Warm Topography Theme */}
      <div
        className="position-relative flex-grow-1 d-flex align-items-center px-3 pb-5"
        style={{ paddingTop: "100px", minHeight: "100vh", zIndex: 2 }}
      >
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            {/* Left Column: Frosted Light Glass Auth / Onboarding Card */}
            <div className="col-12 col-lg-6">
              {activeTab === "login" ? (
                <RestaurantLogin onSwitchToSignup={() => setActiveTab("signup")} />
              ) : (
                <RestaurantSignin
                  onSuccess={() => setActiveTab("login")}
                  onSwitchToLogin={() => setActiveTab("login")}
                />
              )}
            </div>

            {/* Right Column: Editorial Brand & Kitchen Benefits */}
            <div className="col-12 col-lg-6 text-dark text-center text-lg-start ps-lg-4 d-none d-lg-block">
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="mb-3">
                  <CraveCartLogo variant="dark" size="lg" clickable={false} />
                </div>
                <span
                  className="badge rounded-pill px-3 py-2 mb-3 fw-semibold"
                  style={{
                    backgroundColor: "rgba(255, 82, 0, 0.1)",
                    color: "#FF5200",
                    border: "1px solid rgba(255, 82, 0, 0.22)",
                  }}
                >
                  CRAVECART MERCHANT NETWORK
                </span>
                <h1
                  className="fw-bold font-heading text-dark mb-3"
                  style={{
                    fontSize: "clamp(2.2rem, 3.8vw, 3.1rem)",
                    letterSpacing: "-0.03em",
                    lineHeight: 1.12,
                  }}
                >
                  Grow Your Kitchen with <span className="text-primary">CraveCart.</span>
                </h1>
                <p className="lead text-muted mb-4" style={{ maxWidth: "460px" }}>
                  Reach thousands of local food lovers, manage incoming orders on our Kitchen Display System, and trigger instant rider dispatch.
                </p>

                <div className="d-flex flex-wrap gap-2">
                  {["Live KDS Pipeline", "Menu & Stock Control", "Automated Rider Dispatch"].map((chip) => (
                    <span
                      key={chip}
                      className="badge rounded-pill px-3 py-2 fw-semibold text-dark"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.8)",
                        border: "1px solid rgba(255, 82, 0, 0.2)",
                      }}
                    >
                      ✓ {chip}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
