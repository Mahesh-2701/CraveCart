import React, { useState } from "react";
import { motion } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CraveCartLogo from "./CraveCartLogo";
import { SPRING_SNAPPY } from "./MotionPrimitives";
import { LiquidButton } from "./LiquidButton";
import { BottomNavigation } from "./BottomNavigation";

const RestaurantNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuth, setIsAuth] = useState(
    Boolean(localStorage.getItem("token") && localStorage.getItem("role") === "restaurant")
  );

  return (
    <>
      <div
        className="fixed-top container"
        style={{
          position: "fixed",
          top: "12px",
          left: 0,
          right: 0,
          zIndex: 1030,
          pointerEvents: "none",
        }}
      >
        <motion.nav
          initial={{ y: -18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="navbar navbar-expand-lg w-100 px-3 px-lg-4 py-2"
          style={{
            minHeight: "62px",
            borderRadius: "16px",
            backgroundColor: "rgba(255, 255, 255, 0.72)",
            backdropFilter: "blur(18px) saturate(1.4)",
            WebkitBackdropFilter: "blur(18px) saturate(1.4)",
            border: "1px solid rgba(255, 82, 0, 0.16)",
            boxShadow: "0 12px 32px -8px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
            transform: "translateZ(0)",
            willChange: "transform",
            pointerEvents: "auto",
          }}
        >
          <div className="container-fluid px-0 d-flex justify-content-between align-items-center gap-2">
          {/* Brand Logo with Kitchen Portal Badge */}
          <div className="d-flex align-items-center gap-3">
            <CraveCartLogo size="md" clickable to="/restaurant/admin" />
            <span
              className="badge rounded-pill py-1 px-3 d-none d-sm-inline-flex align-items-center gap-1 font-heading fw-semibold"
              style={{
                backgroundColor: "rgba(255, 82, 0, 0.1)",
                color: "#FF5200",
                border: "1px solid rgba(255, 82, 0, 0.2)",
              }}
            >
              <i className="bi bi-shop-window"></i> Kitchen Center
            </span>
          </div>

          {/* Toggler for mobile */}
          <button
            className="navbar-toggler border-0 shadow-none p-1 text-dark"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#restaurantNav"
            aria-controls="restaurantNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <i className="bi bi-list fs-2 text-dark"></i>
          </button>

          {/* Navbar Links */}
          <div className="collapse navbar-collapse" id="restaurantNav">
            <ul className="navbar-nav mx-auto align-items-center gap-2 my-2 my-lg-0">
              {isAuth ? (
                <>
                  {[
                    { to: "/restaurant/admin", label: "Menu Manager", icon: "bi-menu-button-wide" },
                    { to: "/restaurant/admin/order", label: "Kitchen Orders", icon: "bi-fire" },
                  ].map((item) => {
                    const isActive = location.pathname === item.to;
                    return (
                      <li className="nav-item" key={item.to}>
                        <Link
                          to={item.to}
                          className="nav-link px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none"
                          style={{
                            color: isActive ? "#FF5200" : "#475569",
                            fontWeight: 600,
                            fontSize: "0.94rem",
                            transition: "color 0.2s ease",
                          }}
                        >
                          <motion.span
                            animate={{ scale: isActive ? 1.1 : 1 }}
                            whileHover={{ scale: isActive ? 1.1 : 1.04, y: -1 }}
                            whileTap={{ scale: 0.96 }}
                            transition={SPRING_SNAPPY}
                            className="d-inline-flex align-items-center gap-2"
                          >
                            <i className={`bi ${item.icon}`}></i>
                            <span>{item.label}</span>
                          </motion.span>
                        </Link>
                      </li>
                    );
                  })}
                </>
              ) : (
                <li className="nav-item">
                  <Link
                    to="/"
                    className="nav-link px-3 py-2 d-inline-flex align-items-center gap-2 text-decoration-none"
                    style={{ color: "#475569", fontWeight: 600, fontSize: "0.94rem" }}
                  >
                    <i className="bi bi-house-door"></i>
                    <span>Customer Home</span>
                  </Link>
                </li>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2 pt-2 pt-lg-0">
              {!isAuth ? (
                <>
                  <LiquidButton
                    hoverScale={1.03}
                    onClick={() => navigate("/")}
                    className="btn-sm rounded-pill px-3 py-2"
                    style={{
                      "--liquid-button-background-color": "#FFFFFF",
                      "--liquid-button-color": "#FF5200",
                      border: "1px solid rgba(255, 82, 0, 0.22)",
                      color: "#0F172A",
                    }}
                  >
                    Explore Food
                  </LiquidButton>
                  <LiquidButton
                    hoverScale={1.03}
                    onClick={() => navigate("/restaurant/view")}
                    className="btn-sm rounded-pill px-4 py-2 shadow-xs"
                    style={{
                      "--liquid-button-background-color": "#FF5200",
                      "--liquid-button-color": "#E04800",
                      color: "#FFFFFF",
                      border: "1px solid rgba(255, 82, 0, 0.35)",
                    }}
                  >
                    Merchant Log In
                  </LiquidButton>
                </>
              ) : (
                <LiquidButton
                  hoverScale={1.03}
                  onClick={() => {
                    setIsAuth(false);
                    navigate("/restaurant/logout");
                  }}
                  className="btn-sm rounded-pill px-4 py-2 crave-liquid-danger"
                  style={{
                    "--liquid-button-background-color": "#FFFFFF",
                    "--liquid-button-color": "#EF4444",
                    border: "1px solid rgba(239, 68, 68, 0.35)",
                  }}
                >
                  <i className="bi bi-box-arrow-right me-1"></i> Sign Out
                </LiquidButton>
              )}
            </div>
          </div>
        </div>
        </motion.nav>
      </div>

      {isAuth && (
        <BottomNavigation
          className="d-lg-none"
          scrollBehavior="minimize"
          activeValue={location.pathname === "/restaurant/admin/order" ? "orders" : "menu"}
          items={[
            { value: "menu", href: "/restaurant/admin", label: "Menu", icon: "bi-menu-button-wide" },
            { value: "orders", href: "/restaurant/admin/order", label: "Orders", icon: "bi-fire" },
            { value: "home", href: "/", label: "Site", icon: "bi-house-door-fill" },
          ]}
        />
      )}
    </>
  );
};

export default RestaurantNavbar;
