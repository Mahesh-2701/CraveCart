import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../config/api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CraveCartLogo from "./CraveCartLogo";
import OAuthButtons from "./OAuthButtons";
import { LiquidButton } from "./LiquidButton";
import { SPRING_SNAPPY } from "./MotionPrimitives";

export default function UserLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [login, setLogin] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  // Handle OAuth callback query params (?token=...&id=...&email=...&name=...&role=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");
    const oauthError = params.get("oauthError");

    if (oauthError) {
      toast.info(oauthError);
      return;
    }

    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("id", params.get("id") || "");
      localStorage.setItem("email", params.get("email") || "");
      localStorage.setItem("name", params.get("name") || "Foodie");
      localStorage.setItem("role", params.get("role") || "user");
      toast.success(`Signed in with ${params.get("provider") || "OAuth"}!`);
      setTimeout(() => navigate("/"), 700);
    }
  }, [location.search, navigate]);

  const update = (event) => {
    setLogin({ ...login, [event.target.name]: event.target.value });
  };

  const send = (event) => {
    event.preventDefault();
    setLoading(true);
    api
      .post("/user/login", login)
      .then((res) => {
        toast.success(res.data.message || "Welcome back to CraveCart!");
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("id", res.data.id);
        localStorage.setItem("email", res.data.email);
        localStorage.setItem("name", res.data.name || "Foodie");
        localStorage.setItem("role", res.data.role || "user");
        if (res.data.address) localStorage.setItem("address", res.data.address);

        setTimeout(() => {
          navigate("/");
        }, 900);
      })
      .catch((err) => {
        setLoading(false);
        toast.error(err.response?.data?.message || "Invalid credentials.");
      });
  };

  return (
    <div
      className="position-relative min-vh-100 d-flex align-items-center px-3 pb-5 bg-transparent"
      style={{ paddingTop: "96px", zIndex: 2 }}
    >
      <div className="container position-relative">
        <div className="row align-items-center g-4 g-lg-5">
          {/* Left Frosted Light Glass Sign-In Card */}
          <div className="col-12 col-lg-5">
            <motion.form
              onSubmit={send}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={SPRING_SNAPPY}
              className="p-3 p-sm-4 p-md-5 shadow-lg mx-auto"
              style={{
                maxWidth: "430px",
                borderRadius: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.88)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 82, 0, 0.16)",
              }}
            >
              <h2 className="fw-bold font-heading text-dark mb-1">Sign in</h2>
              <p className="small text-muted mb-4">
                New user?{" "}
                <Link to="/user/signup" className="text-primary fw-semibold text-decoration-underline">
                  Create an account
                </Link>
              </p>

              <div className="mb-3">
                <input
                  type="email"
                  name="email"
                  value={login.email}
                  onChange={update}
                  placeholder="Email address"
                  required
                  className="form-control rounded-pill px-4 py-2 text-dark shadow-none"
                  style={{
                    backgroundColor: "#F8FAFC",
                    border: "1px solid rgba(15, 23, 42, 0.12)",
                    height: "46px",
                  }}
                />
              </div>

              <div className="mb-3">
                <input
                  type="password"
                  name="password"
                  value={login.password}
                  onChange={update}
                  placeholder="Password"
                  required
                  className="form-control rounded-pill px-4 py-2 text-dark shadow-none"
                  style={{
                    backgroundColor: "#F8FAFC",
                    border: "1px solid rgba(15, 23, 42, 0.12)",
                    height: "46px",
                  }}
                />
              </div>

              <LiquidButton
                type="submit"
                disabled={loading}
                hoverScale={1.02}
                className="rounded-pill py-2 w-100 shadow-sm mb-3 fw-bold"
                style={{
                  height: "46px",
                  "--liquid-button-background-color": "#FF5200",
                  "--liquid-button-color": "#0F172A",
                  color: "#FFFFFF",
                }}
              >
                {loading ? "Signing in..." : "Continue"}
              </LiquidButton>

              <div className="d-flex align-items-center gap-3 my-3">
                <hr className="flex-grow-1 border-secondary opacity-25 m-0" />
                <span className="small text-muted">or</span>
                <hr className="flex-grow-1 border-secondary opacity-25 m-0" />
              </div>

              <OAuthButtons dark={false} />

              <div className="mt-4 pt-3 border-top text-center">
                <p className="small text-muted mb-2">More sign-in options</p>
                <div className="d-flex justify-content-center gap-3 small">
                  <Link to="/restaurant/login" className="text-secondary text-decoration-none fw-medium">
                    <i className="bi bi-shop me-1 text-warning"></i> Kitchen
                  </Link>
                  <Link to="/delivery/login" className="text-secondary text-decoration-none fw-medium">
                    <i className="bi bi-bicycle me-1 text-primary"></i> Driver
                  </Link>
                  <Link to="/admin" className="text-secondary text-decoration-none fw-medium">
                    <i className="bi bi-shield-lock me-1 text-danger"></i> Admin
                  </Link>
                </div>
              </div>
            </motion.form>
          </div>

          {/* Right Editorial Brand Block */}
          <motion.div
            className="col-12 col-lg-7 text-center text-lg-start ps-lg-5 d-none d-lg-block"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-3 d-inline-block">
              <CraveCartLogo variant="dark" size="lg" clickable={false} />
            </div>
            <h1 className="display-5 fw-bold font-heading text-dark mb-3" style={{ letterSpacing: "-0.025em" }}>
              Fresh dishes, live tracking, <br className="d-none d-md-inline" />
              <span className="text-primary">all in one place.</span>
            </h1>
            <p className="lead text-muted mx-auto mx-lg-0" style={{ maxWidth: "460px" }}>
              Discover top-rated local kitchens, apply instant promo codes, and watch your delivery arrive in real time.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
