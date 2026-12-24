import React, { useState } from "react";
import { motion } from "motion/react";
import api from "../config/api";
import { useNavigate, Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import CraveCartLogo from "../components/CraveCartLogo";
import Footer from "../components/Footer";
import { LiquidButton } from "../components/LiquidButton";
import { SPRING_SNAPPY } from "../components/MotionPrimitives";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [login, setLogin] = useState({
    email: "admin@cravecart.com",
    password: "AdminPassword@123",
  });
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    setLogin({ ...login, [event.target.name]: event.target.value });
  };

  const send = (event) => {
    event.preventDefault();
    setLoading(true);

    api
      .post("/admin/login", login)
      .then((res) => {
        toast.success(res.data.message || "Admin authorization granted");
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("id", res.data.id);
        localStorage.setItem("role", res.data.role);
        setTimeout(() => navigate("/admin/dashboard"), 1000);
      })
      .catch((err) => {
        setLoading(false);
        toast.error(err.response?.data?.message || "Invalid administrative credentials");
      });
  };

  const lightInputStyle = {
    backgroundColor: "#F8FAFC",
    border: "1px solid rgba(15, 23, 42, 0.12)",
    color: "#0F172A",
    fontSize: "0.95rem",
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-transparent position-relative">
      <div
        className="position-relative flex-grow-1 d-flex align-items-center px-3 py-5"
        style={{ minHeight: "100vh", zIndex: 2 }}
      >
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            {/* Left Light Glass Admin Card */}
            <div className="col-12 col-lg-5">
              <motion.form
                onSubmit={send}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={SPRING_SNAPPY}
                className="p-4 p-md-5 shadow-lg mx-auto"
                style={{
                  maxWidth: "430px",
                  borderRadius: "24px",
                  backgroundColor: "rgba(255, 255, 255, 0.88)",
                  backdropFilter: "blur(20px)",
                  WebkitBackdropFilter: "blur(20px)",
                  border: "1px solid rgba(255, 82, 0, 0.16)",
                }}
              >
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{
                      width: "36px",
                      height: "36px",
                      backgroundColor: "rgba(255, 82, 0, 0.12)",
                      color: "#FF5200",
                      border: "1px solid rgba(255, 82, 0, 0.24)",
                    }}
                  >
                    <i className="bi bi-shield-lock-fill"></i>
                  </span>
                  <span className="small fw-bold text-primary text-uppercase" style={{ letterSpacing: "0.06em" }}>
                    Operations Console
                  </span>
                </div>

                <h2 className="fw-bold font-heading text-dark mb-1">Platform Admin</h2>
                <p className="small text-muted mb-4">
                  Sign in to oversee platform dispatch, coupons, and partner onboarding.
                </p>

                <div className="mb-3">
                  <input
                    type="email"
                    className="form-control px-4 py-3 rounded-pill shadow-none"
                    style={lightInputStyle}
                    placeholder="Admin email address"
                    onChange={update}
                    name="email"
                    value={login.email}
                    required
                  />
                </div>

                <div className="mb-4">
                  <input
                    type="password"
                    className="form-control px-4 py-3 rounded-pill shadow-none"
                    style={lightInputStyle}
                    placeholder="Access key / password"
                    onChange={update}
                    name="password"
                    value={login.password}
                    required
                  />
                </div>

                <LiquidButton
                  type="submit"
                  hoverScale={1.02}
                  disabled={loading}
                  className="w-100 rounded-pill py-3 fw-bold shadow-sm"
                  style={{
                    "--liquid-button-background-color": "#FF5200",
                    "--liquid-button-color": "#0F172A",
                    color: "#FFFFFF",
                    fontSize: "0.96rem",
                  }}
                >
                  {loading ? (
                    <span>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Verifying...
                    </span>
                  ) : (
                    "Sign In to Operations Console"
                  )}
                </LiquidButton>

                <div className="text-center mt-4 pt-3 border-top">
                  <Link to="/" className="text-muted small text-decoration-none fw-medium">
                    <i className="bi bi-arrow-left me-1"></i> Return to CraveCart Home
                  </Link>
                </div>
              </motion.form>
            </div>

            {/* Right Editorial Brand Column */}
            <div className="col-12 col-lg-7 text-dark text-center text-lg-start ps-lg-5 d-none d-lg-block">
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="mb-3">
                  <CraveCartLogo variant="dark" size="lg" clickable={false} />
                </div>
                <h1
                  className="fw-bold font-heading text-dark mb-3"
                  style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", letterSpacing: "-0.03em", lineHeight: 1.12 }}
                >
                  Platform <span className="text-primary">Command Center.</span>
                </h1>
                <p className="lead text-muted mb-4" style={{ maxWidth: "460px" }}>
                  Monitor live city-wide order throughput, manage restaurant approvals, and oversee autonomous rider dispatch.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
</div>
  );
}
