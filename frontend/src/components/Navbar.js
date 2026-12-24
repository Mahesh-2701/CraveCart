import React, { useState, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api, { getSocket } from "../config/api";
import CraveCartLogo from "./CraveCartLogo";
import { SPRING_SNAPPY } from "./MotionPrimitives";
import { AnimatedDropdown } from "./AnimatedDropdown";
import { LiquidButton } from "./LiquidButton";
import { BottomNavigation } from "./BottomNavigation";
import GooeyNav from "./GooeyNav";
import { cravePrompt } from "./CraveDialog";
import { CART_INCREMENT_EVENT } from "./FlyToCartOverlay";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isAuth, setIsAuth] = useState(
    Boolean(localStorage.getItem("token") && localStorage.getItem("role") === "user")
  );
  const userName = localStorage.getItem("name") || "Account";
  const [cartCount, setCartCount] = useState(0);
  const [userLocation, setUserLocation] = useState(
    localStorage.getItem("address") || "Indiranagar, Bangalore"
  );
  const [activeOrder, setActiveOrder] = useState(null);
  const [cartPulse, setCartPulse] = useState(false);

  const userId = localStorage.getItem("id");

  const gooeyNavItems = useMemo(() => {
    const base = [
      {
        label: "Home",
        href: "/",
        icon: <i className="bi bi-house-door" />,
      },
      {
        label: "Dishes",
        href: "/foods",
        icon: <i className="bi bi-egg-fried" />,
      },
      {
        label: "Restaurants",
        href: "/restaurants",
        icon: <i className="bi bi-shop" />,
      },
    ];
    if (isAuth) {
      base.push(
        {
          label: "Cart",
          href: "/user/cart",
          icon: <i className="bi bi-cart3" />,
          dataAttrs: { "data-cart-target": "true" },
          badge:
            cartCount > 0 ? (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={cartPulse ? { scale: [1, 1.35, 1], opacity: 1 } : { scale: 1, opacity: 1 }}
                transition={SPRING_SNAPPY}
                style={{
                  minWidth: "18px",
                  height: "18px",
                  padding: "0 5px",
                  borderRadius: "9999px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #FF5200 0%, #FF7A00 100%)",
                  color: "#FFFFFF",
                  fontSize: "10.5px",
                  fontWeight: 700,
                  lineHeight: 1,
                  fontVariantNumeric: "tabular-nums",
                  boxShadow: "0 2px 8px rgba(255, 82, 0, 0.35)",
                }}
              >
                {cartCount}
              </motion.span>
            ) : null,
        },
        {
          label: "Orders",
          href: "/user/orders",
          icon: <i className="bi bi-receipt" />,
        }
      );
    }
    return base;
  }, [isAuth, cartCount, cartPulse]);

  const navPaths = useMemo(
    () => (isAuth ? ["/", "/foods", "/restaurants", "/user/cart", "/user/orders"] : ["/", "/foods", "/restaurants"]),
    [isAuth]
  );

  useEffect(() => {
    setIsAuth(Boolean(localStorage.getItem("token") && localStorage.getItem("role") === "user"));
  }, [location.pathname]);

  useEffect(() => {
    const onCartIncrement = () => {
      setCartPulse(true);
      if (isAuth && userId) {
        api
          .get(`/user/cartdisplay/${userId}`)
          .then((res) => {
            if (Array.isArray(res.data)) {
              setCartCount(res.data.length);
            } else {
              setCartCount((c) => c + 1);
            }
          })
          .catch(() => setCartCount((c) => c + 1));
      } else {
        setCartCount((c) => c + 1);
      }
      setTimeout(() => setCartPulse(false), 450);
    };

    window.addEventListener(CART_INCREMENT_EVENT, onCartIncrement);
    return () => window.removeEventListener(CART_INCREMENT_EVENT, onCartIncrement);
  }, [isAuth, userId]);

  const handleLocationPrompt = async () => {
    const entered = await cravePrompt({
      title: "Delivery Neighborhood",
      message: "Enter your delivery address or neighborhood for local kitchens & delivery estimates.",
      placeholder: "e.g. Indiranagar, Bangalore",
      defaultValue: userLocation,
      confirmLabel: "Save Location",
    });
    if (entered && entered.trim()) {
      const cleanLoc = entered.trim();
      localStorage.setItem("address", cleanLoc);
      setUserLocation(cleanLoc);
    }
  };

  useEffect(() => {
    if (isAuth && userId) {
      api
        .get(`/user/cartdisplay/${userId}`)
        .then((res) => {
          if (Array.isArray(res.data)) {
            setCartCount(res.data.length);
          }
        })
        .catch(() => {});

      api
        .get(`/user/orders/${userId}`)
        .then((res) => {
          if (Array.isArray(res.data)) {
            const active = res.data.find((o) =>
              ["Placed", "Accepted", "Preparing", "Ready for Pickup", "Picked Up", "Out for Delivery"].includes(
                o.status
              )
            );
            setActiveOrder(active || null);
          }
        })
        .catch(() => {});

      const socket = getSocket();
      socket.emit("join", `user_${userId}`);

      socket.on("orderStatusChanged", (updated) => {
        if (
          ["Placed", "Accepted", "Preparing", "Ready for Pickup", "Picked Up", "Out for Delivery"].includes(
            updated.status
          )
        ) {
          setActiveOrder(updated);
        } else {
          setActiveOrder(null);
        }
      });

      return () => {
        socket.emit("leave", `user_${userId}`);
        socket.off("orderStatusChanged");
      };
    }
  }, [isAuth, userId]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("id");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    setIsAuth(false);
    navigate("/");
  };

  return (
    <>
      {/* Top Navbar (Matches page .container content width across all breakpoints) */}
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
          {/* Brand Logo */}
          <div className="d-flex align-items-center flex-shrink-0">
            <CraveCartLogo size="md" />
          </div>

          {/* Active Order Pill in Header (wide screens to keep 1024px uncluttered) */}
          {activeOrder && (
            <Link
              to={`/orders/track/${activeOrder._id}`}
              className="d-none d-xl-flex align-items-center gap-2 px-3 py-1 bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill text-decoration-none"
              style={{ fontSize: "0.8rem" }}
            >
              <span className="spinner-grow spinner-grow-sm text-primary" style={{ width: "8px", height: "8px" }} />
              <span className="fw-bold">Active Order: {activeOrder.status}</span>
              <i className="bi bi-arrow-right"></i>
            </Link>
          )}

          {/* Quick Location & Cart buttons for mobile header */}
          <div className="d-flex align-items-center d-lg-none gap-2">
            <motion.button
              type="button"
              onClick={handleLocationPrompt}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              title="Update delivery location"
              className="btn btn-sm border-0 d-none d-sm-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
              style={{
                backgroundColor: "rgba(255, 82, 0, 0.08)",
                color: "#334155",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              <motion.i
                className="bi bi-geo-alt-fill text-primary"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ fontSize: "12px" }}
              />
              <span className="text-truncate" style={{ maxWidth: "90px" }}>
                {userLocation.split(",")[0] || "Location"}
              </span>
            </motion.button>
            {isAuth && (
              <Link
                to="/user/cart"
                data-cart-target="true"
                className="text-dark p-1 d-inline-flex align-items-center justify-content-center text-decoration-none"
                aria-label="View Cart"
              >
                <i className="bi bi-cart3 fs-4 text-dark"></i>
              </Link>
            )}
            <button
              className="navbar-toggler border-0 shadow-none p-1 text-dark"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
              aria-controls="navbarNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <i className="bi bi-list fs-2 text-dark"></i>
            </button>
          </div>

          {/* Navbar Links */}
          <div className="collapse navbar-collapse" id="navbarNav">
            {/* Mobile Structured Drawer (<992px) */}
            <div className="d-lg-none pt-3 pb-1">
              <div className="d-flex d-md-none justify-content-between align-items-center mb-3 px-2 py-2 rounded-3" style={{ backgroundColor: "rgba(248, 250, 252, 0.9)", border: "1px solid rgba(255, 82, 0, 0.14)" }}>
                <span className="small text-muted fw-medium">Deliver to</span>
                <button
                  type="button"
                  onClick={handleLocationPrompt}
                  className="btn btn-sm p-0 border-0 d-inline-flex align-items-center gap-1 fw-bold text-dark"
                  style={{ fontSize: "0.84rem" }}
                >
                  <i className="bi bi-geo-alt-fill text-primary"></i>
                  <span className="text-truncate" style={{ maxWidth: "170px" }}>
                    {userLocation || "Select Area"}
                  </span>
                  <i className="bi bi-chevron-down text-muted" style={{ fontSize: "10px" }}></i>
                </button>
              </div>

              <div className="row g-2 mb-3">
                {gooeyNavItems.map((item) => {
                  const isItemActive = location.pathname === item.href;
                  return (
                    <div className="col-6" key={item.href}>
                      <Link
                        to={item.href}
                        className="d-flex align-items-center justify-content-between px-3 py-2 rounded-3 text-decoration-none fw-semibold small"
                        style={{
                          backgroundColor: isItemActive ? "rgba(255, 82, 0, 0.1)" : "rgba(248, 250, 252, 0.85)",
                          color: isItemActive ? "#FF5200" : "#334155",
                          border: isItemActive ? "1px solid rgba(255, 82, 0, 0.25)" : "1px solid rgba(15, 23, 42, 0.06)",
                        }}
                      >
                        <span className="d-inline-flex align-items-center gap-2">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                        {item.badge}
                      </Link>
                    </div>
                  );
                })}
              </div>

              <div className="mb-3">
                <div className="small text-muted fw-semibold mb-2 px-1">Partner Portals</div>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/restaurant/login" className="btn btn-sm btn-light border rounded-pill px-3 py-1 small fw-semibold text-dark">
                    <i className="bi bi-shop-window text-primary me-1"></i> Kitchen
                  </Link>
                  <Link to="/delivery/login" className="btn btn-sm btn-light border rounded-pill px-3 py-1 small fw-semibold text-dark">
                    <i className="bi bi-bicycle text-primary me-1"></i> Driver
                  </Link>
                  <Link to="/admin" className="btn btn-sm btn-light border rounded-pill px-3 py-1 small fw-semibold text-dark">
                    <i className="bi bi-shield-lock-fill text-primary me-1"></i> Admin
                  </Link>
                </div>
              </div>

              {isAuth && (
                <div
                  className="d-flex align-items-center justify-content-between p-2 rounded-3"
                  style={{ backgroundColor: "rgba(248, 250, 252, 0.9)", border: "1px solid rgba(15, 23, 42, 0.08)" }}
                >
                  <Link to="/user/update" className="d-flex align-items-center gap-2 text-decoration-none text-dark" style={{ minWidth: 0 }}>
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: "32px",
                        height: "32px",
                        background: "linear-gradient(135deg, #FF5200 0%, #FF8A00 100%)",
                        color: "#FFFFFF",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                      }}
                    >
                      {(userName || "U").charAt(0).toUpperCase()}
                    </span>
                    <div className="text-truncate">
                      <div className="fw-bold small text-dark text-truncate">{userName}</div>
                      <div className="text-muted" style={{ fontSize: "11px" }}>Manage profile</div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 fw-semibold flex-shrink-0"
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>

            {/* Desktop Nav Links (>=992px) */}
            <div className="navbar-nav mx-auto align-items-center gap-1 gap-xl-2 my-2 my-lg-0 d-none d-lg-flex flex-lg-nowrap">
              <GooeyNav
                items={gooeyNavItems}
                activeIndex={navPaths.indexOf(location.pathname)}
                theme="light"
                color="#FF5200"
                activeTextColor="#FF5200"
                colors={["#FF5200", "#FF7A33", "#FFB085"]}
                size="sm"
                frame={false}
                particleCount={15}
                spread={56}
                animationTime={600}
                timeVariance={300}
                gooeyness={0.5}
                wobble={0.5}
                hoverEffect={false}
                textActive
                className="flex-shrink-0"
                onChange={(_, item) => {
                  if (item?.href) navigate(item.href);
                }}
              />
              <div className="nav-item flex-shrink-0 d-flex align-items-center">
                <AnimatedDropdown
                  items={[
                    {
                      to: "/restaurant/login",
                      icon: "bi-shop-window",
                      label: "Restaurant Partner",
                      sub: "Manage menus & live orders",
                    },
                    {
                      to: "/delivery/login",
                      icon: "bi-bicycle",
                      label: "Delivery Partner",
                      sub: "Accept trips & deliver orders",
                    },
                    {
                      to: "/admin",
                      icon: "bi-shield-lock-fill",
                      label: "Platform Admin",
                      sub: "System operations & dispatch",
                    },
                  ]}
                  trigger={(isOpen) => (
                    <span className={`crave-nav-text-link ${isOpen ? "is-active" : ""}`}>
                      <span className="gooey-nav__icon">
                        <i className="bi bi-grid" />
                      </span>
                      <span>Partner Portals</span>
                      <motion.i
                        className="bi bi-chevron-down"
                        style={{ fontSize: "10px" }}
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      />
                    </span>
                  )}
                />
              </div>
            </div>

            {/* Right Side Location + User Profile & Actions */}
            <div className="d-flex flex-wrap flex-lg-nowrap justify-content-center align-items-center gap-2 gap-xl-3 pt-2 pt-lg-0 flex-shrink-0">
              <motion.button
                type="button"
                onClick={handleLocationPrompt}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                title={`Delivering to ${userLocation} — Click to change`}
                className="btn btn-sm border-0 d-none d-lg-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                style={{
                  backgroundColor: "rgba(255, 82, 0, 0.07)",
                  border: "1px solid rgba(255, 82, 0, 0.14)",
                  color: "#334155",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  lineHeight: 1.2,
                }}
              >
                <motion.i
                  className="bi bi-geo-alt-fill text-primary"
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  style={{ fontSize: "12.5px" }}
                />
                <span className="text-truncate" style={{ maxWidth: "100px" }}>
                  {userLocation.split(",")[0] || "Location"}
                </span>
              </motion.button>
              {!isAuth ? (
                <>
                  <LiquidButton
                    hoverScale={1.03}
                    onClick={() => navigate("/user/login")}
                    className="btn-sm rounded-pill px-4 py-2"
                    style={{
                      "--liquid-button-background-color": "#FFFFFF",
                      "--liquid-button-color": "#FF5200",
                      border: "1px solid rgba(255, 82, 0, 0.22)",
                      color: "#0F172A",
                    }}
                  >
                    Log In
                  </LiquidButton>
                  <LiquidButton
                    hoverScale={1.03}
                    onClick={() => navigate("/user/signup")}
                    className="btn-sm rounded-pill px-4 py-2 shadow-xs"
                    style={{
                      "--liquid-button-background-color": "#FF5200",
                      "--liquid-button-color": "#E04800",
                      color: "#FFFFFF",
                      border: "1px solid rgba(255, 82, 0, 0.35)",
                    }}
                  >
                    Sign Up
                  </LiquidButton>
                </>
              ) : (
                <>
                  <div className="dropdown d-none d-lg-block">
                    <button
                      className="btn p-0 border-0 rounded-circle d-inline-flex align-items-center justify-content-center shadow-xs"
                      type="button"
                      data-bs-toggle="dropdown"
                      aria-label={`Account menu for ${userName}`}
                      title={userName}
                      style={{
                        width: "38px",
                        height: "38px",
                        background: "linear-gradient(135deg, #FF5200 0%, #FF8A00 100%)",
                        color: "#FFFFFF",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        border: "2px solid rgba(255, 255, 255, 0.9)",
                      }}
                    >
                      {(userName || "U").charAt(0).toUpperCase()}
                    </button>
                    <ul
                      className="dropdown-menu dropdown-menu-end shadow-lg rounded-4 p-2 mt-2"
                      style={{
                        border: "1px solid rgba(255, 82, 0, 0.14)",
                        backgroundColor: "rgba(255, 255, 255, 0.96)",
                        backdropFilter: "blur(16px)",
                        minWidth: "200px",
                      }}
                    >
                      <li className="px-3 py-2 border-bottom mb-1">
                        <div className="fw-bold text-dark small text-truncate">{userName}</div>
                      </li>
                      <li>
                        <Link
                          className="dropdown-item rounded-3 py-2 d-flex align-items-center gap-2"
                          to="/user/update"
                        >
                          <i className="bi bi-gear text-muted"></i> Account Profile
                        </Link>
                      </li>
                      <li>
                        <Link
                          className="dropdown-item rounded-3 py-2 d-flex align-items-center gap-2"
                          to="/user/orders"
                        >
                          <i className="bi bi-bag-check text-muted"></i> Order History
                        </Link>
                      </li>
                      <li>
                        <hr className="dropdown-divider my-2" />
                      </li>
                      <li>
                        <button
                          className="dropdown-item rounded-3 py-2 d-flex align-items-center gap-2 text-danger fw-semibold"
                          onClick={handleLogout}
                        >
                          <i className="bi bi-box-arrow-right"></i> Log Out
                        </button>
                      </li>
                    </ul>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        </motion.nav>
      </div>

      {/* Animated Mobile Bottom Navigation Dock */}
      <BottomNavigation
        className="d-lg-none"
        scrollBehavior="minimize"
        activeValue={
          location.pathname === "/foods"
            ? "foods"
            : location.pathname === "/restaurants"
            ? "restaurants"
            : location.pathname === "/user/orders"
            ? "orders"
            : "home"
        }
        items={[
          { value: "home", href: "/", label: "Home", icon: "bi-house-door-fill" },
          { value: "foods", href: "/foods", label: "Dishes", icon: "bi-egg-fried" },
          { value: "restaurants", href: "/restaurants", label: "Kitchens", icon: "bi-shop" },
          ...(isAuth
            ? [{ value: "orders", href: "/user/orders", label: "Orders", icon: "bi-receipt" }]
            : []),
        ]}
        accessory={
          isAuth ? (
            <Link
              to="/user/cart"
              data-cart-target="true"
              aria-label="Cart"
              className="w-100 h-100 rounded-circle d-flex align-items-center justify-content-center text-primary position-relative text-decoration-none"
            >
              <i className="bi bi-cart3 fs-5"></i>
              {cartCount > 0 && (
                <span
                  className="position-absolute d-inline-flex align-items-center justify-content-center"
                  style={{
                    top: "0px",
                    right: "0px",
                    minWidth: "18px",
                    height: "18px",
                    padding: "0 5px",
                    borderRadius: "9999px",
                    background: "linear-gradient(135deg, #FF5200 0%, #FF7A00 100%)",
                    color: "#FFFFFF",
                    fontSize: "10px",
                    fontWeight: 700,
                    lineHeight: 1,
                    boxShadow: "0 2px 6px rgba(255, 82, 0, 0.35)",
                  }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          ) : (
            <Link
              to="/user/login"
              aria-label="Log In"
              className="w-100 h-100 rounded-circle d-flex align-items-center justify-content-center text-primary text-decoration-none"
            >
              <i className="bi bi-person-fill fs-5"></i>
            </Link>
          )
        }
      />
    </>
  );
};

export default Navbar;
